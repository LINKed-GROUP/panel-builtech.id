package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

func registerPackages(r fiber.Router, db *sqlx.DB) {
	// ---------------- dm_package ----------------
	r.Get("/packages", func(c *fiber.Ctx) error {
		rows := []models.Package{}
		if err := db.Select(&rows, "SELECT * FROM dm_package ORDER BY id ASC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})

	r.Get("/packages/:id", func(c *fiber.Ctx) error {
		var p models.Package
		if err := db.Get(&p, "SELECT * FROM dm_package WHERE id=?", c.Params("id")); err != nil {
			return response.NotFound(c, "Paket tidak ditemukan.")
		}
		return response.OK(c, "OK", p)
	})

	r.Post("/packages", func(c *fiber.Ctx) error {
		var body struct {
			Name       string  `json:"name"`
			MaxAP      float64 `json:"max_ap"`
			MaxAuditor float64 `json:"max_auditor"`
			MaxStorage float64 `json:"max_storage"`
			Price      float64 `json:"price"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Name) == "" {
			return response.BadRequest(c, "Nama paket wajib diisi.")
		}
		res, err := db.Exec("INSERT INTO dm_package (name, max_ap, max_auditor, max_storage, price, status, created_at) VALUES (?,?,?,?,?,1,NOW())",
			body.Name, body.MaxAP, body.MaxAuditor, body.MaxStorage, body.Price)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "package.create", "dm_package", strconvI(id), nil, body)
		return response.Created(c, "Paket dibuat.", fiber.Map{"id": id})
	})

	r.Put("/packages/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Name       string  `json:"name"`
			MaxAP      float64 `json:"max_ap"`
			MaxAuditor float64 `json:"max_auditor"`
			MaxStorage float64 `json:"max_storage"`
			Price      float64 `json:"price"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Package
		if err := db.Get(&before, "SELECT * FROM dm_package WHERE id=?", id); err != nil {
			return response.NotFound(c, "Paket tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_package SET name=?, max_ap=?, max_auditor=?, max_storage=?, price=?, updated_at=NOW() WHERE id=?",
			body.Name, body.MaxAP, body.MaxAuditor, body.MaxStorage, body.Price, id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "package.update", "dm_package", id, before, body)
		return response.OK(c, "Paket diperbarui.", nil)
	})

	// ---------------- dm_packageAdditional ----------------
	r.Get("/packages-additional", func(c *fiber.Ctx) error {
		rows := []models.PackageAdditional{}
		if err := db.Select(&rows, "SELECT * FROM dm_packageAdditional ORDER BY id ASC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})

	r.Get("/packages-additional/:id", func(c *fiber.Ctx) error {
		var p models.PackageAdditional
		if err := db.Get(&p, "SELECT * FROM dm_packageAdditional WHERE id=?", c.Params("id")); err != nil {
			return response.NotFound(c, "Add-on tidak ditemukan.")
		}
		return response.OK(c, "OK", p)
	})

	r.Post("/packages-additional", func(c *fiber.Ctx) error {
		var body struct {
			Name     string  `json:"name"`
			Duration string  `json:"duration"`
			Price    float64 `json:"price"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Name) == "" {
			return response.BadRequest(c, "Nama add-on wajib diisi.")
		}
		res, err := db.Exec("INSERT INTO dm_packageAdditional (name, duration, price, status, created_at) VALUES (?,?,?,1,NOW())",
			body.Name, body.Duration, body.Price)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "package_additional.create", "dm_packageAdditional", strconvI(id), nil, body)
		return response.Created(c, "Add-on dibuat.", fiber.Map{"id": id})
	})

	r.Put("/packages-additional/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Name     string  `json:"name"`
			Duration string  `json:"duration"`
			Price    float64 `json:"price"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.PackageAdditional
		if err := db.Get(&before, "SELECT * FROM dm_packageAdditional WHERE id=?", id); err != nil {
			return response.NotFound(c, "Add-on tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE dm_packageAdditional SET name=?, duration=?, price=?, updated_at=NOW() WHERE id=?",
			body.Name, body.Duration, body.Price, id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "package_additional.update", "dm_packageAdditional", id, before, body)
		return response.OK(c, "Add-on diperbarui.", nil)
	})
}
