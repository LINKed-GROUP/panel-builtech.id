package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

func registerPayments(r fiber.Router, db *sqlx.DB) {
	// LIST - mirrors getAllPayment()
	r.Get("/payments", func(c *fiber.Ctx) error {
		page, perPage := paginate(c)
		status := c.Query("status")
		search := strings.TrimSpace(c.Query("search"))

		where := []string{"1=1"}
		args := []any{}
		if status != "" {
			where = append(where, "status=?")
			args = append(args, status)
		}
		if search != "" {
			where = append(where, "(email LIKE ? OR noref LIKE ?)")
			args = append(args, "%"+search+"%", "%"+search+"%")
		}
		cond := " WHERE " + strings.Join(where, " AND ")

		var total int
		_ = db.Get(&total, "SELECT COUNT(*) FROM payment"+cond, args...)

		rows := []models.Payment{}
		q := "SELECT * FROM payment" + cond + " ORDER BY date_buy DESC LIMIT ? OFFSET ?"
		args = append(args, perPage, (page-1)*perPage)
		if err := db.Select(&rows, q, args...); err != nil {
			return response.ServerError(c, err)
		}
		return response.OKPage(c, "OK", rows, meta(page, perPage, total))
	})

	r.Get("/payments/:id", func(c *fiber.Ctx) error {
		var p models.Payment
		if err := db.Get(&p, "SELECT * FROM payment WHERE id=?", c.Params("id")); err != nil {
			return response.NotFound(c, "Pembayaran tidak ditemukan.")
		}
		return response.OK(c, "OK", p)
	})

	// UPDATE payment status (verify / reject) - sensitive -> audited
	r.Post("/payments/:id/status", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Status string `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		switch body.Status {
		case "0", "1", "-2":
		default:
			return response.BadRequest(c, "Status pembayaran tidak valid (0/1/-2).")
		}
		var before models.Payment
		if err := db.Get(&before, "SELECT * FROM payment WHERE id=?", id); err != nil {
			return response.NotFound(c, "Pembayaran tidak ditemukan.")
		}
		if _, err := db.Exec("UPDATE payment SET status=?, updated_at=NOW() WHERE id=?", body.Status, id); err != nil {
			return response.ServerError(c, err)
		}
		var after models.Payment
		_ = db.Get(&after, "SELECT * FROM payment WHERE id=?", id)
		action := "payment.verify"
		switch body.Status {
		case "0":
			action = "payment.pending"
		case "-2":
			action = "payment.reject"
		}
		audit(db, c, action, "payment", id, before, after)
		return response.OK(c, "Status pembayaran diperbarui.", after)
	})

	// Aggregate statistics - mirrors fetch.php statistikAll
	r.Get("/payments-stats", func(c *fiber.Ctx) error {
		series := queryRows(db, `SELECT DATE(date_buy) AS tanggal, SUM(nominal) AS totalNominal, COUNT(*) AS totalCount
			FROM payment WHERE status='1' GROUP BY DATE(date_buy) ORDER BY DATE(date_buy)`)
		var paid, waiting, expired float64
		_ = db.Get(&paid, "SELECT COALESCE(SUM(nominal),0) FROM payment WHERE status='1'")
		_ = db.Get(&waiting, "SELECT COALESCE(SUM(nominal),0) FROM payment WHERE status='0'")
		_ = db.Get(&expired, "SELECT COALESCE(SUM(nominal),0) FROM payment WHERE status='-2'")
		return response.OK(c, "OK", fiber.Map{
			"series": series, "paid": paid, "waiting": waiting, "expired": expired,
		})
	})
}
