package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func registerAnnouncements(r fiber.Router, db *sqlx.DB) {
	// LIST - mirrors getAllAnnoucement()
	r.Get("/announcements", func(c *fiber.Ctx) error {
		rows := []models.Announcement{}
		if err := db.Select(&rows, `SELECT a.*, b.name FROM anouncement a
			LEFT JOIN users b ON a.id_user=b.id ORDER BY a.created_at DESC`); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})

	r.Post("/announcements", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		var body struct {
			Title   string `json:"title"`
			Type    string `json:"type"`
			Content string `json:"content"`
			IDKap   *int   `json:"id_kap"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Title) == "" || strings.TrimSpace(body.Content) == "" {
			return response.BadRequest(c, "Judul dan konten pengumuman wajib diisi.")
		}
		if body.Type != "private" && body.Type != "public" {
			return response.BadRequest(c, "Tipe pengumuman harus 'public' atau 'private'.")
		}
		res, err := db.Exec("INSERT INTO anouncement (id_kap, id_user, title, type, content, created_at) VALUES (?,?,?,?,?,NOW())",
			body.IDKap, u.ID, body.Title, body.Type, body.Content)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		audit(db, c, "announcement.create", "anouncement", strconvI(id), nil, fiber.Map{"title": body.Title, "type": body.Type})
		return response.Created(c, "Pengumuman dibuat.", fiber.Map{"id": id})
	})

	r.Delete("/announcements/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var before models.Announcement
		if err := db.Get(&before, "SELECT * FROM anouncement WHERE id=?", id); err != nil {
			return response.NotFound(c, "Pengumuman tidak ditemukan.")
		}
		if _, err := db.Exec("DELETE FROM anouncement WHERE id=?", id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "announcement.delete", "anouncement", id, before, nil)
		return response.OK(c, "Pengumuman dihapus.", nil)
	})
}
