package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

func registerCertificates(r fiber.Router, db *sqlx.DB) {
	// LIST - mirrors getAllCertificate() (status != '2')
	r.Get("/certificates", func(c *fiber.Ctx) error {
		rows := []models.Certificate{}
		if err := db.Select(&rows, "SELECT * FROM dm_Certificate WHERE status != '2' ORDER BY id DESC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})

	r.Get("/certificates/:id", func(c *fiber.Ctx) error {
		var cert models.Certificate
		if err := db.Get(&cert, "SELECT * FROM dm_Certificate WHERE id=?", c.Params("id")); err != nil {
			return response.NotFound(c, "Sertifikat tidak ditemukan.")
		}
		return response.OK(c, "OK", cert)
	})

	r.Post("/certificates", func(c *fiber.Ctx) error {
		var body struct {
			Name string `json:"name"`
			File string `json:"file"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Name) == "" {
			return response.BadRequest(c, "Nama sertifikat wajib diisi.")
		}
		res, err := db.Exec("INSERT INTO dm_Certificate (name, file, status, created_at) VALUES (?,?,'0',NOW())", body.Name, body.File)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "certificate.create", "dm_Certificate", strconvI(id), nil, body)
		return response.Created(c, "Sertifikat dibuat.", fiber.Map{"id": id})
	})

	r.Put("/certificates/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Name string `json:"name"`
			File string `json:"file"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Certificate
		if err := db.Get(&before, "SELECT * FROM dm_Certificate WHERE id=?", id); err != nil {
			return response.NotFound(c, "Sertifikat tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_Certificate SET name=?, file=?, updated_at=NOW() WHERE id=?", body.Name, body.File, id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "certificate.update", "dm_Certificate", id, before, body)
		return response.OK(c, "Sertifikat diperbarui.", nil)
	})

	// Soft delete (status='2') - mirrors legacy delete branch.
	r.Delete("/certificates/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var before models.Certificate
		if err := db.Get(&before, "SELECT * FROM dm_Certificate WHERE id=?", id); err != nil {
			return response.NotFound(c, "Sertifikat tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_Certificate SET status='2' WHERE id=?", id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "certificate.delete", "dm_Certificate", id, before, nil)
		return response.OK(c, "Sertifikat dihapus.", nil)
	})
}
