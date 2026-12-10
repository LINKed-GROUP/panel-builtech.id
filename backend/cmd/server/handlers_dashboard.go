package main

import (
	"strings"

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

	// ---- Client monitoring: who is active, where they are ----
	// Source: the legacy `session` table (id_user, longtitude, altitude, ip,
	// created_at) joined to users and dm_Company. It is written by the tenant
	// apps, not by this panel, so it is read-only here.
	r.Get("/monitoring/sessions", func(c *fiber.Ctx) error {
		clientID := strings.TrimSpace(c.Query("client"))
		period := c.Query("range", "all")

		where := []string{"1=1"}
		args := []any{}
		switch period {
		case "day":
			where = append(where, "s.created_at >= CURDATE()")
		case "week":
			where = append(where, "s.created_at >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)")
		case "month":
			where = append(where, "s.created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')")
		case "year":
			where = append(where, "s.created_at >= MAKEDATE(YEAR(CURDATE()), 1)")
		}
		if clientID != "" {
			where = append(where, "u.id_company = ?")
			args = append(args, clientID)
		}
		cond := " WHERE " + strings.Join(where, " AND ")

		var total int
		_ = db.Get(&total, "SELECT COUNT(*) FROM session s LEFT JOIN users u ON s.id_user=u.id"+cond, args...)

		rows := queryRows(db, `SELECT s.id, s.id_user, s.longtitude, s.altitude, s.ip, s.created_at,
			u.username, u.name AS user_name, u.level, k.company_name
			FROM session s
			LEFT JOIN users u ON s.id_user=u.id
			LEFT JOIN dm_Company k ON u.id_company=k.id`+cond+`
			ORDER BY s.created_at DESC, s.id DESC LIMIT 500`, args...)

		activeUsers := []fiber.Map{}
		markers := []fiber.Map{}
		seenUser := map[string]bool{}
		for _, row := range rows {
			lat, lng, ok := sessionCoords(row["longtitude"], row["altitude"])
			if ok {
				markers = append(markers, fiber.Map{
					"id": row["id"], "user": row["user_name"], "username": row["username"],
					"company": row["company_name"], "ip": row["ip"], "lat": lat, "lng": lng,
					"created_at": row["created_at"],
				})
			}
			key := strVal2(row["id_user"])
			if key == "" || seenUser[key] {
				continue
			}
			seenUser[key] = true
			activeUsers = append(activeUsers, fiber.Map{
				"id_user": row["id_user"], "username": row["username"], "name": row["user_name"],
				"level": row["level"], "company": row["company_name"], "ip": row["ip"],
				"last_seen": row["created_at"], "lat": lat, "lng": lng,
			})
		}

		return response.OK(c, "OK", fiber.Map{
			"active_users":   activeUsers,
			"markers":        markers,
			"total_sessions": total,
			"period":         period,
		})
	})
}
