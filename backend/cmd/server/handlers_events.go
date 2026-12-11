package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func registerEvents(r fiber.Router, db *sqlx.DB) {
	// LIST - mirrors getAllEvent()
	r.Get("/events", func(c *fiber.Ctx) error {
		rows := []models.Event{}
		if err := db.Select(&rows, "SELECT * FROM event ORDER BY tgl DESC"); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "OK", rows)
	})

	// DETAIL - mirrors getEventHead + getEventBody + getEventSpeaker + getEventPeserta
	r.Get("/events/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var ev models.Event
		if err := db.Get(&ev, "SELECT * FROM event WHERE id=?", id); err != nil {
			return response.NotFound(c, "Event tidak ditemukan.")
		}
		details := []models.EventDetail{}
		_ = db.Select(&details, "SELECT * FROM event_detail WHERE id_event=?", id)
		speakers := []models.EventSpeaker{}
		_ = db.Select(&speakers, "SELECT * FROM event_speaker WHERE id_event=?", id)
		participants := []models.EventRegistrasi{}
		_ = db.Select(&participants, "SELECT * FROM event_registrasi WHERE id_event=? AND status='1'", id)
		return response.OK(c, "OK", fiber.Map{
			"event": ev, "details": details, "speakers": speakers, "participants": participants,
		})
	})

	r.Post("/events", func(c *fiber.Ctx) error {
		var body struct {
			Title          string  `json:"title"`
			Type           string  `json:"type"`
			TypeEvent      string  `json:"type_event"`
			Tgl            string  `json:"tgl"`
			Location       string  `json:"location"`
			Desc           string  `json:"desc"`
			ZoomLink       string  `json:"zoom_link"`
			Certificate    string  `json:"certificate"`
			DescCertificate string `json:"desc_certificate"`
			Speakers       []string `json:"speakers"`
			Descriptions   []string `json:"descriptions"`
			Nominals       []float64 `json:"nominals"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Title) == "" {
			return response.BadRequest(c, "Judul event wajib diisi.")
		}
		tx, err := db.Beginx()
		if err != nil {
			return response.ServerError(c, err)
		}
		defer tx.Rollback()
		res, err := tx.Exec("INSERT INTO event (id_user, title, type_event, type, tgl, certificate, location, desc_certificate, zoom_link, url, file, thumbnail, `desc`, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'0',NOW())",
			middleware.CurrentUser(c).ID, body.Title, body.TypeEvent, body.Type, body.Tgl, body.Certificate, body.Location, body.DescCertificate, body.ZoomLink,
			"", "", "", body.Desc)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		for _, s := range body.Speakers {
			if strings.TrimSpace(s) == "" {
				continue
			}
			if _, err := tx.Exec("INSERT INTO event_speaker (id_event, pemateri, status, created_at) VALUES (?,?,'0',NOW())", id, s); err != nil {
				return response.ServerError(c, err)
			}
		}
		for i, d := range body.Descriptions {
			nominal := 0.0
			if i < len(body.Nominals) {
				nominal = body.Nominals[i]
			}
			if strings.TrimSpace(d) == "" {
				continue
			}
			if _, err := tx.Exec("INSERT INTO event_detail (id_event, description, price, status, created_at) VALUES (?,?,?,'0',NOW())", id, d, nominal); err != nil {
				return response.ServerError(c, err)
			}
		}
		if err := tx.Commit(); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "event.create", "event", strconvI(id), nil, fiber.Map{"title": body.Title})
		return response.Created(c, "Event dibuat.", fiber.Map{"id": id})
	})

	r.Put("/events/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Title     *string `json:"title"`
			Location  *string `json:"location"`
			Desc      *string `json:"desc"`
			ZoomLink  *string `json:"zoom_link"`
			Type      *string `json:"type"`
			Tgl       *string `json:"tgl"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Event
		if err := db.Get(&before, "SELECT * FROM event WHERE id=?", id); err != nil {
			return response.NotFound(c, "Event tidak ditemukan.")
		}
		sets := []string{}
		args := []any{}
		if body.Title != nil {
			sets = append(sets, "title=?")
			args = append(args, *body.Title)
		}
		if body.Location != nil {
			sets = append(sets, "location=?")
			args = append(args, *body.Location)
		}
		if body.Desc != nil {
			sets = append(sets, "`desc`=?")
			args = append(args, *body.Desc)
		}
		if body.ZoomLink != nil {
			sets = append(sets, "zoom_link=?")
			args = append(args, *body.ZoomLink)
		}
		if body.Type != nil {
			sets = append(sets, "type=?")
			args = append(args, *body.Type)
		}
		if body.Tgl != nil {
			sets = append(sets, "tgl=?")
			args = append(args, *body.Tgl)
		}
		if len(sets) == 0 {
			return response.BadRequest(c, "Tidak ada data yang diubah.")
		}
		sets = append(sets, "updated_at=NOW()")
		args = append(args, id)
		if _, err := db.Exec("UPDATE event SET "+strings.Join(sets, ", ")+" WHERE id=?", args...); err != nil {
			return response.ServerError(c, err)
		}
		var after models.Event
		_ = db.Get(&after, "SELECT * FROM event WHERE id=?", id)
		audit(db, c, "event.update", "event", id, before, after)
		return response.OK(c, "Event diperbarui.", after)
	})

	// Publish (status change) - sensitive -> audited
	r.Post("/events/:id/publish", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Status string `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Event
		if err := db.Get(&before, "SELECT * FROM event WHERE id=?", id); err != nil {
			return response.NotFound(c, "Event tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE event SET status=?, updated_at=NOW() WHERE id=?", body.Status, id); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "event.publish", "event", id, before, fiber.Map{"status": body.Status})
		return response.OK(c, "Status event diperbarui.", nil)
	})

	// DELETE - mirrors crud_event delete (blocked if registrants exist)
	r.Delete("/events/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var regs int
		_ = db.Get(&regs, "SELECT COUNT(*) FROM event_registrasi WHERE id_event=?", id)
		if regs > 0 {
			return response.Conflict(c, "Event ini sudah memiliki peserta terdaftar dan tidak dapat dihapus.")
		}
		var before models.Event
		_ = db.Get(&before, "SELECT * FROM event WHERE id=?", id)
		tx, err := db.Beginx()
		if err != nil {
			return response.ServerError(c, err)
		}
		defer tx.Rollback()
		if _, err := tx.Exec(`DELETE a, b, d FROM event AS a
			LEFT JOIN event_detail AS b ON a.id=b.id_event
			LEFT JOIN event_speaker AS d ON a.id=d.id_event WHERE a.id=?`, id); err != nil {
			return response.ServerError(c, err)
		}
		if err := tx.Commit(); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "event.delete", "event", id, before, nil)
		return response.OK(c, "Event dihapus.", nil)
	})
}
