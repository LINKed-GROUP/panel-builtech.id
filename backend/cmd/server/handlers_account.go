package main

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func registerAccount(r fiber.Router, db *sqlx.DB, jwtm *auth.Manager) {
	// Profile of the signed-in operator - mirrors account_setting.php
	r.Get("/account", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		return response.OK(c, "OK", publicUser(u))
	})

	r.Put("/account", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		var body struct {
			Name     *string `json:"name"`
			Email    *string `json:"email"`
			Position *string `json:"position"`
			Image    *string `json:"image"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.User
		_ = db.Get(&before, "SELECT * FROM users WHERE id=?", u.ID)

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
		if body.Image != nil {
			sets = append(sets, "image=?")
			args = append(args, *body.Image)
		}
		if len(sets) == 0 {
			return response.BadRequest(c, "Tidak ada data yang diubah.")
		}
		sets = append(sets, "updated_at=NOW()")
		args = append(args, u.ID)
		q := "UPDATE users SET "
		for i, s := range sets {
			if i > 0 {
				q += ", "
			}
			q += s
		}
		q += " WHERE id=?"
		if _, err := db.Exec(q, args...); err != nil {
			return response.ServerError(c, err)
		}
		var after models.User
		_ = db.Get(&after, "SELECT * FROM users WHERE id=?", u.ID)
		audit(db, c, "account.update", "users", strconvI(int64(u.ID)), before, after)
		return response.OK(c, "Profil diperbarui.", publicUser(&after))
	})

	// Change own password - verifies the old digest (MD5 or sha256) first.
	r.Post("/account/change-password", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		var body struct {
			OldPassword string `json:"old_password"`
			NewPassword string `json:"new_password"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if len(body.NewPassword) < 6 {
			return response.BadRequest(c, "Password baru minimal 6 karakter.")
		}
		stored := ""
		if u.Password != nil {
			stored = *u.Password
		}
		ok, _ := auth.VerifyPassword(stored, body.OldPassword)
		if !ok {
			return response.BadRequest(c, "Password lama tidak sesuai.")
		}
		if _, err := db.Exec("UPDATE users SET password=?, updated_at=NOW() WHERE id=?", auth.SHA256Hex(body.NewPassword), u.ID); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "account.change_password", "users", strconvI(int64(u.ID)), nil, fiber.Map{"password_changed": true})
		return response.OK(c, "Password berhasil diganti. Silakan masuk kembali.", nil)
	})
}
