package main

import (
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

const companySelect = `SELECT a.*, b.name AS packageName, b.max_ap, b.max_auditor, b.max_storage,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=1) AS addAuditor,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=2) AS addStorage,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=3) AS addSubtantive,
	(SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=4) AS addSupport
	FROM dm_Company a LEFT JOIN dm_package b ON a.package=b.id`

func registerCompanies(r fiber.Router, db *sqlx.DB) {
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
