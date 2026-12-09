package main

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

func registerWebsite(r fiber.Router, db *sqlx.DB) {
	// Banners
	r.Get("/website/banners", func(c *fiber.Ctx) error {
		rows := []models.WebsiteBanner{}
		if err := db.Select(&rows, "SELECT * FROM website_banner ORDER BY created_at DESC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})
	r.Post("/website/banners", func(c *fiber.Ctx) error {
		var body struct {
			Title     string `json:"title"`
			StartDate string `json:"start_date"`
			EndDate   string `json:"end_date"`
			URL       string `json:"url"`
			File      string `json:"file"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		res, err := db.Exec("INSERT INTO website_banner (title, start_date, end_date, url, file, status, created_at) VALUES (?,?,?,?,?,'0',NOW())",
			body.Title, body.StartDate, body.EndDate, body.URL, body.File)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "banner.create", "website_banner", strconvI(id), nil, body)
		return response.Created(c, "Banner dibuat.", fiber.Map{"id": id})
	})
	r.Delete("/website/banners/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var before models.WebsiteBanner
		if err := db.Get(&before, "SELECT * FROM website_banner WHERE id=?", id); err != nil {
			return response.NotFound(c, "Banner tidak ditemukan.")
		}
		if _, err := db.Exec("DELETE FROM website_banner WHERE id=?", id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "banner.delete", "website_banner", id, before, nil)
		return response.OK(c, "Banner dihapus.", nil)
	})

	// Clients
	r.Get("/website/clients", func(c *fiber.Ctx) error {
		rows := []models.WebsiteClient{}
		if err := db.Select(&rows, "SELECT * FROM website_clients ORDER BY id DESC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})
	r.Post("/website/clients", func(c *fiber.Ctx) error {
		var body struct {
			Description string `json:"description"`
			URL         string `json:"url"`
			File        string `json:"file"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		res, err := db.Exec("INSERT INTO website_clients (description, url, file, created_at) VALUES (?,?,?,NOW())",
			body.Description, body.URL, body.File)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "website_client.create", "website_clients", strconvI(id), nil, body)
		return response.Created(c, "Klien dibuat.", fiber.Map{"id": id})
	})
	r.Delete("/website/clients/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var before models.WebsiteClient
		if err := db.Get(&before, "SELECT * FROM website_clients WHERE id=?", id); err != nil {
			return response.NotFound(c, "Klien tidak ditemukan.")
		}
		if _, err := db.Exec("DELETE FROM website_clients WHERE id=?", id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "website_client.delete", "website_clients", id, before, nil)
		return response.OK(c, "Klien dihapus.", nil)
	})

	// Gallery
	r.Get("/website/gallery", func(c *fiber.Ctx) error {
		rows := []models.WebsiteGallery{}
		if err := db.Select(&rows, "SELECT * FROM website_gallery ORDER BY id DESC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})
	r.Post("/website/gallery", func(c *fiber.Ctx) error {
		var body struct {
			Description string `json:"description"`
			URL         string `json:"url"`
			File        string `json:"file"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		res, err := db.Exec("INSERT INTO website_gallery (description, url, file, created_at) VALUES (?,?,?,NOW())",
			body.Description, body.URL, body.File)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "website_gallery.create", "website_gallery", strconvI(id), nil, body)
		return response.Created(c, "Galeri dibuat.", fiber.Map{"id": id})
	})
	r.Delete("/website/gallery/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var before models.WebsiteGallery
		if err := db.Get(&before, "SELECT * FROM website_gallery WHERE id=?", id); err != nil {
			return response.NotFound(c, "Galeri tidak ditemukan.")
		}
		if _, err := db.Exec("DELETE FROM website_gallery WHERE id=?", id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "website_gallery.delete", "website_gallery", id, before, nil)
		return response.OK(c, "Galeri dihapus.", nil)
	})
}
