package main

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/response"
)

// registerPublic exposes the read-only endpoints the public SPA needs:
// active packages, published events, active banners, clients and gallery.
func registerPublic(g fiber.Router, db *sqlx.DB) {
	g.Get("/packages", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT id, name, max_ap, max_auditor, max_storage, price FROM dm_package WHERE status=1 ORDER BY id ASC")
		return response.OK(c, "OK", rows)
	})

	g.Get("/events", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT id, title, type, type_event, tgl, location, `desc`, thumbnail, status FROM event WHERE status='1' ORDER BY tgl DESC")
		return response.OK(c, "OK", rows)
	})

	g.Get("/events/:id", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT id, title, type, type_event, tgl, location, `desc`, thumbnail, zoom_link, certificate FROM event WHERE id=? AND status='1'", c.Params("id"))
		if len(rows) == 0 {
			return response.NotFound(c, "Event tidak ditemukan.")
		}
		details := queryRows(db, "SELECT id, description, price FROM event_detail WHERE id_event=? AND status='1'", c.Params("id"))
		return response.OK(c, "OK", fiber.Map{"event": rows[0], "details": details})
	})

	g.Get("/banners", func(c *fiber.Ctx) error {
		rows := queryRows(db, `SELECT id, title, start_date, end_date, url, file FROM website_banner
			WHERE status='1' OR status IS NULL ORDER BY created_at DESC`)
		return response.OK(c, "OK", rows)
	})

	g.Get("/clients", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT id, url, file, description FROM website_clients ORDER BY id DESC")
		return response.OK(c, "OK", rows)
	})

	g.Get("/gallery", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT id, url, file, description FROM website_gallery ORDER BY id DESC")
		return response.OK(c, "OK", rows)
	})

	g.Get("/app-info", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT app_version, copyright, domain, release_date, status FROM app_info LIMIT 1")
		if len(rows) == 0 {
			return response.OK(c, "OK", fiber.Map{})
		}
		return response.OK(c, "OK", rows[0])
	})
}
