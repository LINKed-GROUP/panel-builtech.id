package main

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/response"
)

func registerDashboard(r fiber.Router, db *sqlx.DB) {
	r.Get("/dashboard", func(c *fiber.Ctx) error {
		// Legacy dashboard.php used only status='1' companies.
		var totalCompany int
		_ = db.Get(&totalCompany, "SELECT COUNT(id) FROM dm_Company WHERE status='1'")

		// Legacy get_CountUser(): status!='3' AND AdminIT IS NULL.
		var totalUser int
		_ = db.Get(&totalUser, "SELECT COUNT(id) FROM users WHERE status!='3' AND AdminIT IS NULL")

		// Legacy hardcoded this to 4; now real.
		var totalEvent int
		_ = db.Get(&totalEvent, "SELECT COUNT(id) FROM event")

		var totalTicketOpen int
		_ = db.Get(&totalTicketOpen, "SELECT COUNT(id) FROM ticket WHERE status='0'")

		var totalCompanyAll int
		_ = db.Get(&totalCompanyAll, "SELECT COUNT(id) FROM dm_Company")

		var pendingPayment float64
		_ = db.Get(&pendingPayment, "SELECT COALESCE(SUM(nominal),0) FROM payment WHERE status='0'")

		return response.OK(c, "OK", fiber.Map{
			"total_company":       totalCompany,
			"total_company_all":   totalCompanyAll,
			"total_user":          totalUser,
			"total_event":         totalEvent,
			"total_ticket_open":   totalTicketOpen,
			"pending_payment":     pendingPayment,
		})
	})

	// Global search across the admin console's primary entities.
	r.Get("/search", func(c *fiber.Ctx) error {
		q := c.Query("q")
		if len(q) < 2 {
			return response.OK(c, "OK", fiber.Map{"companies": []any{}, "users": []any{}, "tickets": []any{}})
		}
		like := "%" + q + "%"

		companies := []map[string]any{}
		rows, _ := db.Queryx("SELECT id, company_name, db_name, status FROM dm_Company WHERE company_name LIKE ? ORDER BY company_name LIMIT 5", like)
		if rows != nil {
			defer rows.Close()
			for rows.Next() {
				m := map[string]any{}
				_ = rows.MapScan(m)
				companies = append(companies, normalizeMap(m))
			}
		}

		users := []map[string]any{}
		urows, _ := db.Queryx("SELECT id, username, name, level FROM users WHERE username LIKE ? OR name LIKE ? ORDER BY name LIMIT 5", like, like)
		if urows != nil {
			defer urows.Close()
			for urows.Next() {
				m := map[string]any{}
				_ = urows.MapScan(m)
				users = append(users, normalizeMap(m))
			}
		}

		tickets := []map[string]any{}
		trows, _ := db.Queryx("SELECT id, ticket_number, title, status FROM ticket WHERE ticket_number LIKE ? OR title LIKE ? ORDER BY id DESC LIMIT 5", like, like)
		if trows != nil {
			defer trows.Close()
			for trows.Next() {
				m := map[string]any{}
				_ = trows.MapScan(m)
				tickets = append(tickets, normalizeMap(m))
			}
		}

		return response.OK(c, "OK", fiber.Map{"companies": companies, "users": users, "tickets": tickets})
	})
}
