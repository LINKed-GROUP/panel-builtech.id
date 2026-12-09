package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/models"
	"backend/internal/response"
)

func registerQuestionnaires(r fiber.Router, db *sqlx.DB) {
	// LIST - mirrors getAllKuisioner()
	r.Get("/questionnaires", func(c *fiber.Ctx) error {
		rows := queryRows(db, `SELECT a.*, b.title AS title_event, b.tgl
			FROM form_kuisioner a LEFT JOIN event b ON a.id_event=b.id
			ORDER BY b.tgl DESC`)
		return response.OK(c, "OK", rows)
	})

	// DETAIL - full nested form (sections -> questions -> options)
	r.Get("/questionnaires/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var form models.FormKuisioner
		if err := db.Get(&form, "SELECT * FROM form_kuisioner WHERE id=?", id); err != nil {
			return response.NotFound(c, "Kuesioner tidak ditemukan.")
		}
		sections := []models.FormSection{}
		_ = db.Select(&sections, "SELECT * FROM form_sections WHERE id_form=? ORDER BY order_num ASC", id)
		type SectionWithChildren struct {
			models.FormSection
			Questions []QuestionWithOptions `json:"questions"`
		}
		out := []SectionWithChildren{}
		for _, s := range sections {
			questions := []models.FormQuestion{}
			_ = db.Select(&questions, "SELECT * FROM form_questions WHERE id_section=? ORDER BY order_num ASC", s.ID)
			qOut := []QuestionWithOptions{}
			for _, q := range questions {
				options := []models.FormOption{}
				_ = db.Select(&options, "SELECT * FROM form_options WHERE id_question=? ORDER BY order_num ASC", q.ID)
				qOut = append(qOut, QuestionWithOptions{FormQuestion: q, Options: options})
			}
			out = append(out, SectionWithChildren{FormSection: s, Questions: qOut})
		}
		var responses int
		_ = db.Get(&responses, "SELECT COUNT(*) FROM form_responses WHERE id_form=?", id)
		return response.OK(c, "OK", fiber.Map{"form": form, "sections": out, "response_count": responses})
	})

	// CREATE - mirrors crud_kuisioner add
	r.Post("/questionnaires", func(c *fiber.Ctx) error {
		var body struct {
			Title    string `json:"title"`
			IDEvent  string `json:"id_event"`
			Sections []struct {
				Name        string `json:"name"`
				Description string `json:"description"`
				Questions   []struct {
					QuestionText string `json:"question_text"`
					QuestionType string `json:"question_type"`
					MaxRating    float64 `json:"max_rating"`
					Options      []string `json:"options"`
				} `json:"questions"`
			} `json:"sections"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if strings.TrimSpace(body.Title) == "" {
			return response.BadRequest(c, "Judul kuesioner wajib diisi.")
		}
		if body.IDEvent == "" {
			return response.BadRequest(c, "Event belum dipilih.")
		}
		tx, err := db.Beginx()
		if err != nil {
			return response.ServerError(c, err)
		}
		defer tx.Rollback()
		res, err := tx.Exec("INSERT INTO form_kuisioner (title, id_event, status, created_at) VALUES (?,?,'0',NOW())", body.Title, body.IDEvent)
		if err != nil {
			return response.ServerError(c, err)
		}
		formID, _ := res.LastInsertId()
		for si, sec := range body.Sections {
			sres, err := tx.Exec("INSERT INTO form_sections (id_form, name, description, order_num, status, created_at) VALUES (?,?,?,?,'0',NOW())",
				formID, sec.Name, sec.Description, si+1)
			if err != nil {
				return response.ServerError(c, err)
			}
			secID, _ := sres.LastInsertId()
			for qi, q := range sec.Questions {
				qres, err := tx.Exec("INSERT INTO form_questions (id_section, question_text, question_type, order_num, max_rating, status, created_at) VALUES (?,?,?,?,?,'0',NOW())",
					secID, q.QuestionText, q.QuestionType, qi+1, q.MaxRating)
				if err != nil {
					return response.ServerError(c, err)
				}
				qID, _ := qres.LastInsertId()
				for oi, opt := range q.Options {
					if _, err := tx.Exec("INSERT INTO form_options (id_question, option_text, order_num, status, created_at) VALUES (?,?,?,'0',NOW())",
						qID, opt, oi+1); err != nil {
						return response.ServerError(c, err)
					}
				}
			}
		}
		if err := tx.Commit(); err != nil {
			return response.ServerError(c, err)
		}
		audit(db, c, "questionnaire.create", "form_kuisioner", strconvI(formID), nil, fiber.Map{"title": body.Title})
		return response.Created(c, "Kuesioner dibuat.", fiber.Map{"id": formID})
	})

	// CHANGE STATUS - mirrors changeStatus (publish / unpublish) - audited
	r.Post("/questionnaires/:id/status", func(c *fiber.Ctx) error {
		id := c.Params("id")
		var body struct {
			Status string `json:"status"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		if body.Status != "0" && body.Status != "1" {
			return response.BadRequest(c, "Status harus 0 atau 1.")
		}
		var before models.FormKuisioner
		if err := db.Get(&before, "SELECT * FROM form_kuisioner WHERE id=?", id); err != nil {
			return response.NotFound(c, "Kuesioner tidak ditemukan.")
		}
		if _, err := db.Exec(`UPDATE form_kuisioner fk
			LEFT JOIN form_sections fs ON fk.id=fs.id_form
			LEFT JOIN form_questions fq ON fs.id=fq.id_section
			SET fk.status=?, fk.updated_at=NOW(), fs.status=?, fs.updated_at=NOW(), fq.status=?, fq.updated_at=NOW()
			WHERE fk.id=?`, body.Status, body.Status, body.Status, id); err != nil {
			return response.ServerError(c, err)
		}
		msg := "Kuesioner dipublikasikan."
		if body.Status == "0" {
			msg = "Kuesioner tidak dipublikasikan."
		}
		audit(db, c, "questionnaire.status", "form_kuisioner", id, before, fiber.Map{"status": body.Status})
		return response.OK(c, msg, nil)
	})

	// RESPONSES list - mirrors form_response.php
	r.Get("/questionnaires/:id/responses", func(c *fiber.Ctx) error {
		id := c.Params("id")
		rows := queryRows(db, "SELECT * FROM form_responses WHERE id_form=? ORDER BY id DESC", id)
		return response.OK(c, "OK", rows)
	})

	r.Get("/responses/:responseId", func(c *fiber.Ctx) error {
		rid := c.Params("responseId")
		var resp models.FormResponse
		if err := db.Get(&resp, "SELECT * FROM form_responses WHERE id=?", rid); err != nil {
			return response.NotFound(c, "Respons tidak ditemukan.")
		}
		answers := queryRows(db, `SELECT a.*, q.question_text, q.question_type, o.option_text
			FROM form_response_answers a
			LEFT JOIN form_questions q ON a.id_question=q.id
			LEFT JOIN form_options o ON a.id_option=o.id
			WHERE a.id_response=?`, rid)
		return response.OK(c, "OK", fiber.Map{"response": resp, "answers": answers})
	})
}

type QuestionWithOptions struct {
	models.FormQuestion
	Options []models.FormOption `json:"options"`
}
