package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/models"
	"backend/internal/response"
)

func registerUsers(r fiber.Router, db *sqlx.DB) {
	// LIST users (AdminIT excluded from the tenant-user list, as in legacy).
	r.Get("/users", func(c *fiber.Ctx) error {
		page, perPage := paginate(c)
		search := strings.TrimSpace(c.Query("search"))
		level := c.Query("level")
		includeAdmin := c.Query("include_admin") == "1"

		where := []string{"1=1"}
		args := []any{}
		if !includeAdmin {
			where = append(where, "AdminIT IS NULL")
		}
		if search != "" {
			where = append(where, "(username LIKE ? OR name LIKE ? OR email LIKE ?)")
			args = append(args, "%"+search+"%", "%"+search+"%", "%"+search+"%")
		}
		if level != "" {
			where = append(where, "level = ?")
			args = append(args, level)
		}
		cond := " WHERE " + strings.Join(where, " AND ")

		var total int
		_ = db.Get(&total, "SELECT COUNT(*) FROM users"+cond, args...)

		rows := []models.User{}
		q := "SELECT * FROM users" + cond + " ORDER BY name ASC LIMIT ? OFFSET ?"
		args = append(args, perPage, (page-1)*perPage)
		if err := db.Select(&rows, q, args...); err != nil {
			return response.ServerError(c, err)
		}
		out := make([]fiber.Map, 0, len(rows))
		for i := range rows {
			out = append(out, publicUser(&rows[i]))
		}
		return response.OKPage(c, "OK", out, meta(page, perPage, total))
	})

	r.Get("/users/:id", func(c *fiber.Ctx) error {
		var u models.User
		if err := db.Get(&u, "SELECT * FROM users WHERE id=?", c.Params("id")); err != nil {
			return response.NotFound(c, "Pengguna tidak ditemukan.")
		}
		return response.OK(c, "OK", publicUser(&u))
	})

	// Internal admin accounts (level it_head/superadmin/finance/support and AdminIT=1)
	r.Get("/admin-accounts", func(c *fiber.Ctx) error {
		rows := []models.User{}
		if err := db.Select(&rows, `SELECT * FROM users
			WHERE AdminIT=1 OR level IN ('it_head','it_staff','superadmin','finance','support')
			ORDER BY id ASC`); err != nil {
			return response.ServerError(c, err)
		}
		out := make([]fiber.Map, 0, len(rows))
		for i := range rows {
			out = append(out, publicUser(&rows[i]))
		}
		return response.OK(c, "OK", out)
	})

	// CREATE internal admin (sensitive -> audited)
	r.Post("/admin-accounts", func(c *fiber.Ctx) error {
		var body struct {
			Username string `json:"username"`
			Email    string `json:"email"`
			Name     string `json:"name"`
			Password string `json:"password"`
			Level    string `json:"level"`
			Position string `json:"position"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Username) == "" || body.Password == "" {
			return response.BadRequest(c, "Username dan password wajib diisi.")
		}
		switch body.Level {
		case "it_head", "it_staff", "superadmin", "finance", "support":
		default:
			return response.BadRequest(c, "Level admin tidak valid.")
		}
		var exists int
		_ = db.Get(&exists, "SELECT COUNT(*) FROM users WHERE username=?", body.Username)
		if exists > 0 {
			return response.Conflict(c, "Username sudah digunakan.")
		}
		res, err := db.Exec(`INSERT INTO users (username, email, password, name, position, level, status, AdminIT, created_at)
			VALUES (?,?,?,?,?,?,1,1,NOW())`,
			body.Username, body.Email, auth.SHA256Hex(body.Password), body.Name, body.Position, body.Level)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "admin.create", "users", strconvI(id), nil, fiber.Map{"username": body.Username, "level": body.Level})
		return response.Created(c, "Akun admin dibuat.", fiber.Map{"id": id})
	})

	// UPDATE internal admin (status / level / position / name / email)
	r.Put("/admin-accounts/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Name     *string `json:"name"`
			Email    *string `json:"email"`
			Position *string `json:"position"`
			Level    *string `json:"level"`
			Status   *int    `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.User
		if err := db.Get(&before, "SELECT * FROM users WHERE id=?", id); err != nil {
			return response.NotFound(c, "Pengguna tidak ditemukan.")
		}
		sets := []string{}
		args := []any{}
		if body.Name != nil {
			sets = append(sets, "name=?")
			args = append(args, *body.Name)
		}
		if body.Email != nil {
			sets = append(sets, "email=?")
			args = append(args, *body.Email)
		}
		if body.Position != nil {
			sets = append(sets, "position=?")
			args = append(args, *body.Position)
		}
		if body.Level != nil {
			sets = append(sets, "level=?")
			args = append(args, *body.Level)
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
		if _, err := db.Exec("UPDATE users SET "+strings.Join(sets, ", ")+" WHERE id=?", args...); err != nil {
			return response.ServerError(c, err)
		}
		var after models.User
		_ = db.Get(&after, "SELECT * FROM users WHERE id=?", id)
		audit(db, c, "admin.update", "users", id, before, after)
		return response.OK(c, "Akun admin diperbarui.", publicUser(&after))
	})

	// RESET password of an admin/user (sensitive -> audited; never logs the secret)
	r.Post("/users/:id/reset-password", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Password string `json:"password"`
		}
		if err := c.BodyParser(&body); err != nil || len(body.Password) < 6 {
			return response.BadRequest(c, "Password baru minimal 6 karakter.")
		}
		var before models.User
		if err := db.Get(&before, "SELECT * FROM users WHERE id=?", id); err != nil {
			return response.NotFound(c, "Pengguna tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE users SET password=?, updated_at=NOW() WHERE id=?", auth.SHA256Hex(body.Password), id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "user.reset_password", "users", id, nil, fiber.Map{"password_changed": true})
		return response.OK(c, "Password berhasil direset.", nil)
	})
}
