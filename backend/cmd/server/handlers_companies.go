package main

import (
	"regexp"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/config"
	"backend/internal/db"
	"backend/internal/models"
	"backend/internal/response"
)

var databaseNamePattern = regexp.MustCompile(`^[A-Za-z0-9_]{1,64}$`)

// seedTenantDatabase replays the legacy template schema into a freshly created
// tenant database, exactly like crud_kap.php did with template_db.sql.
func seedTenantDatabase(pool *db.Pool, dbName string) error {
	tenant, err := pool.Get(dbName)
	if err != nil {
		return err
	}
	for _, q := range strings.Split(config.TemplateDB(), ";") {
		q = strings.TrimSpace(q)
		if q == "" || strings.HasPrefix(q, "--") || strings.HasPrefix(q, "/*") {
			continue
		}
		if _, err := tenant.Exec(q); err != nil {
			return err
		}
	}
	return nil
}

// toFloat accepts the JSON number or numeric string the legacy qty[] inputs sent.
func toFloat(v any) float64 {
	switch t := v.(type) {
	case float64:
		return t
	case string:
		f, _ := strconv.ParseFloat(strings.TrimSpace(strings.ReplaceAll(t, ",", ".")), 64)
		return f
	}
	return 0
}

const companySelect = `SELECT a.*, b.name AS packageName, b.max_ap, b.max_auditor, b.max_storage,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=1) AS addAuditor,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=2) AS addStorage,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=3) AS addSubtantive,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=4) AS addSupport
	FROM dm_Company a LEFT JOIN dm_package b ON a.package=b.id`

func registerCompanies(r fiber.Router, db *sqlx.DB, cfg *config.Config, pool *db.Pool) {
	// CREATE - mirrors add_kaplist.php + crud_kap.php?status=add.
	// Provisions a tenant database from the embedded legacy template, then
	// writes dm_Company, its add-on details and the direksi account.
	r.Post("/companies", func(c *fiber.Ctx) error {
		var body struct {
			CompanyName  string `json:"company_name"`
			Package      string `json:"package"`
			Database     string `json:"database"`
			DireksiName  string `json:"direksi_name"`
			RealUsername string `json:"real_username"`
			RealPassword string `json:"real_password"`
			Additional   []int  `json:"additional"`
			Qty          []any  `json:"qty"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		body.CompanyName = strings.TrimSpace(body.CompanyName)
		body.Database = strings.TrimSpace(body.Database)
		body.RealUsername = strings.TrimSpace(body.RealUsername)
		if body.CompanyName == "" || body.Package == "" || body.Database == "" ||
			body.DireksiName == "" || body.RealUsername == "" || body.RealPassword == "" {
			return response.BadRequest(c, "Semua kolom wajib diisi.")
		}
		if !databaseNamePattern.MatchString(body.Database) {
			return response.BadRequest(c, "Nama database hanya boleh huruf, angka, dan underscore.")
		}

		var dupUser int
		_ = db.Get(&dupUser, "SELECT COUNT(*) FROM users WHERE username=?", body.RealUsername)
		if dupUser > 0 {
			return response.Conflict(c, "Username '"+body.RealUsername+"' sudah digunakan.")
		}
		var dupDB int
		_ = db.Get(&dupDB, "SELECT COUNT(*) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=?", body.Database)
		if dupDB > 0 {
			return response.Conflict(c, "Database '"+body.Database+"' sudah ada.")
		}

		// Server-level handle (no default DB) to CREATE DATABASE, as in legacy.
		if _, err := db.Exec("CREATE DATABASE `" + body.Database + "`"); err != nil {
			return response.ServerError(c, err)
		}
		if err := seedTenantDatabase(pool, body.Database); err != nil {
			_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
			pool.Forget(body.Database)
			return response.ServerError(c, err)
		}

		tx, err := db.Beginx()
		if err != nil {
			_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
			pool.Forget(body.Database)
			return response.ServerError(c, err)
		}
		defer tx.Rollback()

		res, err := tx.Exec("INSERT INTO dm_Company (company_name, package, db_name, status, created_at) VALUES (?,?,?,1,NOW())",
			body.CompanyName, body.Package, body.Database)
		if err != nil {
			_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
			pool.Forget(body.Database)
			return response.ServerError(c, err)
		}
		companyID, _ := res.LastInsertId()

		for i, addID := range body.Additional {
			if addID == 0 {
				continue
			}
			qty := 0.0
			if i < len(body.Qty) {
				qty = toFloat(body.Qty[i])
			}
			if _, err := tx.Exec("INSERT INTO dm_CompanyDetail (id_company, id_additional, qty, status, created_at) VALUES (?,?,?,1,NOW())",
				companyID, addID, qty); err != nil {
				_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
				pool.Forget(body.Database)
				return response.ServerError(c, err)
			}
		}

		if _, err := tx.Exec("INSERT INTO users (username, password, name, position, level, direktur, id_company, status, created_at) VALUES (?,?,?,?,?,?,?,1,NOW())",
			body.RealUsername, auth.SHA256Hex(body.RealPassword), body.DireksiName, "Direksi", "direksi", 1, companyID); err != nil {
			_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
			pool.Forget(body.Database)
			return response.ServerError(c, err)
		}

		if err := tx.Commit(); err != nil {
			_, _ = db.Exec("DROP DATABASE IF EXISTS `" + body.Database + "`")
			pool.Forget(body.Database)
			return response.ServerError(c, err)
		}
		audit(db, c, "company.create", "dm_Company", strconvI(companyID), nil, fiber.Map{
			"company_name": body.CompanyName, "package": body.Package, "database": body.Database, "username": body.RealUsername,
		})
		return response.Created(c, "Perusahaan berhasil ditambahkan.", fiber.Map{"id": companyID})
	})

	// LIST - mirrors get_AllCompany()
	r.Get("/companies", func(c *fiber.Ctx) error {
		page, perPage := paginate(c)
		search := strings.TrimSpace(c.Query("search"))
		status := c.Query("status")

		where := []string{"1=1"}
		args := []any{}
		if search != "" {
			where = append(where, "a.company_name LIKE ?")
			args = append(args, "%"+search+"%")
		}
		if status != "" {
			where = append(where, "a.status = ?")
			args = append(args, status)
		}
		cond := " WHERE " + strings.Join(where, " AND ")

		var total int
		_ = db.Get(&total, "SELECT COUNT(*) FROM dm_Company a"+cond, args...)

		q := companySelect + cond + " ORDER BY a.company_name ASC LIMIT ? OFFSET ?"
		args = append(args, perPage, (page-1)*perPage)
		rows := []models.Company{}
		if err := db.Select(&rows, q, args...); err != nil {
			return response.ServerError(c, err)
		}
		return response.OKPage(c, "OK", rows, meta(page, perPage, total))
	})

	// DETAIL - mirrors get_Company($x) + getCompanyBody($x)
	r.Get("/companies/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var comp models.Company
		if err := db.Get(&comp, companySelect+" WHERE a.id=? ORDER BY a.company_name ASC", id); err != nil {
			return response.NotFound(c, "Perusahaan tidak ditemukan.")
		}
		details := queryRows(db, `SELECT a.*, b.name, b.duration, b.price
			FROM dm_CompanyDetail a LEFT JOIN dm_packageAdditional b ON a.id_additional = b.id
			WHERE a.id_company=?`, id)
		return response.OK(c, "OK", fiber.Map{"company": comp, "details": details})
	})

	// UPDATE company (name / package / domain / ip / status)
	r.Put("/companies/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			CompanyName *string `json:"company_name"`
			Package     *string `json:"package"`
			DomainName  *string `json:"domain_name"`
			IPPublic    *string `json:"ip_public"`
			Status      *int    `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Company
		_ = db.Get(&before, "SELECT * FROM dm_Company WHERE id=?", id)

		sets := []string{}
		args := []any{}
		if body.CompanyName != nil {
			sets = append(sets, "company_name=?")
			args = append(args, *body.CompanyName)
		}
		if body.Package != nil {
			sets = append(sets, "package=?")
			args = append(args, *body.Package)
		}
		if body.DomainName != nil {
			sets = append(sets, "domain_name=?")
			args = append(args, *body.DomainName)
		}
		if body.IPPublic != nil {
			sets = append(sets, "ip_public=?")
			args = append(args, *body.IPPublic)
		}
		if body.Status != nil {
			sets = append(sets, "status=?")
			args = append(args, *body.Status)
		}
		if len(sets) == 0 {
			return response.BadRequest(c, "Tidak ada data yang diubah.")
		}
		sets = append(sets, "updated_at=NOW()")
		args = append(args, id)
		if _, err := db.Exec("UPDATE dm_Company SET "+strings.Join(sets, ", ")+" WHERE id=?", args...); err != nil {
			return response.ServerError(c, err)
		}
		var after models.Company
		_ = db.Get(&after, "SELECT * FROM dm_Company WHERE id=?", id)
		audit(db, c, "company.update", "dm_Company", id, before, after)
		return response.OK(c, "Data perusahaan diperbarui.", after)
	})

	// Suspend / activate tenant (sensitive -> audited)
	r.Post("/companies/:id/status", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Status int `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if body.Status != 0 && body.Status != 1 {
			return response.BadRequest(c, "Status harus 0 (nonaktif) atau 1 (aktif).")
		}
		var before models.Company
		if err := db.Get(&before, "SELECT * FROM dm_Company WHERE id=?", id); err != nil {
			return response.NotFound(c, "Perusahaan tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_Company SET status=?, updated_at=NOW() WHERE id=?", body.Status, id); err != nil {
			return response.ServerError(c, err)
		}
		var after models.Company
		_ = db.Get(&after, "SELECT * FROM dm_Company WHERE id=?", id)
		action := "company.activate"
		if body.Status == 0 {
			action = "company.suspend"
		}
		audit(db, c, action, "dm_Company", id, before, after)
		return response.OK(c, "Status perusahaan diperbarui.", after)
	})

	// ADD quota detail (sensitive -> audited)
	r.Post("/companies/:id/details", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			IDAdditional int     `json:"id_additional"`
			Qty          float64 `json:"qty"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if body.IDAdditional <= 0 || body.Qty < 0 {
			return response.BadRequest(c, "Add-on dan jumlah kuota wajib valid.")
		}
		res, err := db.Exec("INSERT INTO dm_CompanyDetail (id_company, id_additional, qty, status, created_at) VALUES (?,?,?,1,NOW())",
			id, body.IDAdditional, body.Qty)
		if err != nil {
			return response.ServerError(c, err)
		}
		newID, _ := res.LastInsertId()
		audit(db, c, "quota.add", "dm_CompanyDetail", strconvI(newID), nil, body)
		return response.Created(c, "Kuota tambahan ditambahkan.", fiber.Map{"id": newID})
	})

	// UPDATE quota detail
	r.Put("/companies/:id/details/:detailId", func(c *fiber.Ctx) error {
		detailID := c.Params("detailId")
		var body struct {
			Qty float64 `json:"qty"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.CompanyDetail
		if err := db.Get(&before, "SELECT * FROM dm_CompanyDetail WHERE id=?", detailID); err != nil {
			return response.NotFound(c, "Detail kuota tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_CompanyDetail SET qty=?, updated_at=NOW() WHERE id=?", body.Qty, detailID); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "quota.update", "dm_CompanyDetail", detailID, before, body)
		return response.OK(c, "Kuota diperbarui.", nil)
	})

	// DELETE quota detail (sensitive -> audited)
	r.Delete("/companies/:id/details/:detailId", func(c *fiber.Ctx) error {
		detailID := c.Params("detailId")
		var before models.CompanyDetail
		if err := db.Get(&before, "SELECT * FROM dm_CompanyDetail WHERE id=?", detailID); err != nil {
			return response.NotFound(c, "Detail kuota tidak ditemukan.")
		}
		if _, err := db.Exec("DELETE FROM dm_CompanyDetail WHERE id=?", detailID); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "quota.delete", "dm_CompanyDetail", detailID, before, nil)
		return response.OK(c, "Kuota dihapus.", nil)
	})
}

func strconvI(i int64) string {
	return strconv.FormatInt(i, 10)
}
