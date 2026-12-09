package main

import (
	"fmt"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func registerTickets(r fiber.Router, db *sqlx.DB, jwtm *auth.Manager) {
	// LIST - mirrors getAllTicket()/getAllTicketStaff()
	r.Get("/tickets", func(c *fiber.Ctx) error {
		page, perPage := paginate(c)
		u := middleware.CurrentUser(c)
		status := c.Query("status")
		search := strings.TrimSpace(c.Query("search"))
		mine := c.Query("mine") == "1"

		where := []string{"1=1"}
		args := []any{}
		if mine && u != nil {
			where = append(where, "(a.id_pic=? OR a.id_user=?)")
			args = append(args, u.ID, u.ID)
		}
		if status != "" {
			where = append(where, "a.status=?")
			args = append(args, status)
		}
		if search != "" {
			where = append(where, "(a.ticket_number LIKE ? OR a.title LIKE ?)")
			args = append(args, "%"+search+"%", "%"+search+"%")
		}
		cond := " WHERE " + strings.Join(where, " AND ")

		base := ` FROM ticket a
			LEFT JOIN users b ON a.id_user=b.id
			LEFT JOIN dm_Company c ON b.id_company=c.id`

		var total int
		_ = db.Get(&total, "SELECT COUNT(*) "+base+cond, args...)

		rows := []models.Ticket{}
		q := "SELECT a.*, b.name AS name_user, c.company_name AS name_company " + base + cond +
			" ORDER BY a.created_at DESC LIMIT ? OFFSET ?"
		args = append(args, perPage, (page-1)*perPage)
		if err := db.Select(&rows, q, args...); err != nil {
			return response.ServerError(c, err)
		}
		return response.OKPage(c, "OK", rows, meta(page, perPage, total))
	})

	// DETAIL - mirrors getTicket($x) + attachments + log + comments
	r.Get("/tickets/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var t models.Ticket
		if err := db.Get(&t, `SELECT a.*, b.name AS name_user, c.name AS name_pic
			FROM ticket a LEFT JOIN users b ON a.id_user=b.id
			LEFT JOIN users c ON a.id_pic=c.id WHERE a.id=?`, id); err != nil {
			return response.NotFound(c, "Tiket tidak ditemukan.")
		}
		files := []models.TicketFile{}
		_ = db.Select(&files, "SELECT * FROM ticket_file WHERE id_report=? ORDER BY id ASC", id)
		logs := []models.TicketLog{}
		_ = db.Select(&logs, "SELECT * FROM ticket_log WHERE id_ticket=? ORDER BY id ASC", id)
		comments := []models.TicketComment{}
		_ = db.Select(&comments, `SELECT a.*, b.name AS nameUser, b.image AS pp, b.id_kap
			FROM ticket_comments a LEFT JOIN users b ON a.id_user=b.id
			WHERE a.id_ticket=? ORDER BY a.created_at ASC`, id)
		return response.OK(c, "OK", fiber.Map{"ticket": t, "files": files, "logs": logs, "comments": comments})
	})

	// CREATE ticket - mirrors crud_ticket.php status=add (ticket number generator preserved)
	r.Post("/tickets", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		var body struct {
			Type   string `json:"type"`
			Title  string `json:"title"`
			Detail string `json:"detail"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Title) == "" || strings.TrimSpace(body.Detail) == "" {
			return response.BadRequest(c, "Judul dan detail tiket wajib diisi.")
		}
		typeMap := map[string]string{"1": "BR", "2": "DA", "99": "OT"}
		prefix, ok := typeMap[body.Type]
		if !ok {
			return response.BadRequest(c, "Tipe tiket tidak valid.")
		}

		tanggal := time.Now().Format("20060102")
		tx, err := db.Beginx()
		if err != nil {
			return response.ServerError(c, err)
		}
		defer tx.Rollback()

		var lastNumber *string
		_ = tx.Get(&lastNumber, `SELECT ticket_number FROM ticket
			WHERE type=? AND ticket_number LIKE ? ORDER BY id DESC LIMIT 1`, body.Type, prefix+"%")
		next := 1
		if lastNumber != nil && len(*lastNumber) >= 8 {
			last := (*lastNumber)[len(*lastNumber)-8:]
			var n int
			_, _ = fmt.Sscanf(last, "%d", &n)
			next = n + 1
		}
		ticketNumber := fmt.Sprintf("%s%s%08d", prefix, tanggal, next)

		uName := ""
		if u.Name != nil {
			uName = *u.Name
		}
		res, err := tx.Exec(`INSERT INTO ticket (id_kap, id_user, type, ticket_number, title, detail, status, created_at)
			VALUES (?,?,?,?,?,?,'0',NOW())`, u.IDCompany, u.ID, body.Type, ticketNumber, body.Title, body.Detail)
		if err != nil {
			return response.ServerError(c, err)
		}
		id, _ := res.LastInsertId()
		if _, err := tx.Exec(`INSERT INTO ticket_log (id_ticket, id_user, type, note, created_at)
			VALUES (?,?,'Open',?,NOW())`, id, u.ID, "Ticket created by "+uName); err != nil {
			return response.ServerError(c, err)
		}
		if err := tx.Commit(); err != nil {
			return response.ServerError(c, err)
		}
		return response.Created(c, "Tiket dibuat.", fiber.Map{"id": id, "ticket_number": ticketNumber})
	})

	// ADD COMMENT - mirrors crud_ticket.php status=add_comment
	r.Post("/tickets/:id/comments", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		id := c.Params("id")
		var body struct {
			Message string `json:"message"`
		}
		if err := c.BodyParser(&body); err != nil || strings.TrimSpace(body.Message) == "" {
			return response.BadRequest(c, "Isi komentar tidak boleh kosong.")
		}
		var exists int
		_ = db.Get(&exists, "SELECT COUNT(*) FROM ticket WHERE id=?", id)
		if exists == 0 {
			return response.NotFound(c, "Tiket tidak ditemukan.")
		}
		res, err := db.Exec(`INSERT INTO ticket_comments (id_ticket, id_user, comment, status, created_at)
			VALUES (?,?,?,'0',NOW())`, id, u.ID, body.Message)
		if err != nil {
			return response.ServerError(c, err)
		}
		commentID, _ := res.LastInsertId()
		return response.Created(c, "Komentar ditambahkan.", fiber.Map{"id": commentID})
	})

	// GET COMMENTS - mirrors get_chat
	r.Get("/tickets/:id/comments", func(c *fiber.Ctx) error {
		rows := queryRows(db, `SELECT a.*, b.name AS nameUser, b.image AS pp, b.id_kap
			FROM ticket_comments a LEFT JOIN users b ON a.id_user=b.id
			WHERE a.id_ticket=? ORDER BY a.created_at ASC`, c.Params("id"))
		return response.OK(c, "OK", rows)
	})

	// ASSIGN / CHANGE STATUS - mirrors add_pic (sensitive -> audited)
	r.Post("/tickets/:id/assign", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		id := c.Params("id")
		var body struct {
			Pic      int    `json:"pic"`
			Status   string `json:"status"`
			Priority string `json:"priority"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		var before models.Ticket
		if err := db.Get(&before, "SELECT * FROM ticket WHERE id=?", id); err != nil {
			return response.NotFound(c, "Tiket tidak ditemukan.")
		}
		var picUser models.User
		if err := db.Get(&picUser, "SELECT * FROM users WHERE id=?", body.Pic); err != nil {
			return response.BadRequest(c, "PIC tidak ditemukan.")
		}
		statusType := map[string]string{"0": "Open", "1": "Progress", "2": "Close"}[body.Status]
		if statusType == "" {
			return response.BadRequest(c, "Status tiket tidak valid.")
		}
		picName := ""
		if picUser.Name != nil {
			picName = *picUser.Name
		}
		tx, err := db.Beginx()
		if err != nil {
			return response.ServerError(c, err)
		}
		defer tx.Rollback()
		if _, err := tx.Exec("UPDATE ticket SET id_pic=?, priority=?, status=? WHERE id=?",
			body.Pic, body.Priority, body.Status, id); err != nil {
			return response.ServerError(c, err)
		}
		if _, err := tx.Exec(`INSERT INTO ticket_log (id_ticket, id_user, type, note, created_at)
			VALUES (?,?,?,?,NOW())`, id, u.ID, statusType, "Ticket "+strings.ToLower(statusType)+" by "+picName); err != nil {
			return response.ServerError(c, err)
		}
		if err := tx.Commit(); err != nil {
			return response.ServerError(c, err)
		}
		var after models.Ticket
		_ = db.Get(&after, "SELECT * FROM ticket WHERE id=?", id)
		audit(db, c, "ticket.assign", "ticket", id, before, after)
		return response.OK(c, "Tiket diperbarui.", after)
	})

	// MARK READ - mirrors read
	r.Post("/tickets/:id/read", func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		id := c.Params("id")
		var exists int
		_ = db.Get(&exists, "SELECT COUNT(*) FROM ticket_read WHERE id_ticket=? AND id_user=?", id, u.ID)
		if exists > 0 {
			return response.OK(c, "Tiket sudah ditandai dibaca.", nil)
		}
		if _, err := db.Exec("INSERT INTO ticket_read (id_ticket, id_user, status, created_at) VALUES (?,?,'0',NOW())", id, u.ID); err != nil {
			return response.ServerError(c, err)
		}
		return response.OK(c, "Tiket ditandai dibaca.", nil)
	})
}
