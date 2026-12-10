package main

import (
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/response"
)

// Dashboard overview aggregation. Read-only over the legacy schema:
//   dm_Company        id, company_name, package, status, created_at
//   dm_package        id, name, max_ap, max_auditor, max_storage, price
//   dm_CompanyDetail  id_company, id_additional, qty (extra add-on quota)
//   users             id, level, id_company, status, AdminIT
//   payment           status ('0' waiting, '1' paid), nominal, date_buy
//   ticket            status ('0' open, '1' on process, else closed), priority (1 critical .. 4 low)
//   anouncement       title, type, content, created_at
//   event             title, tgl, tgl_mulai, tgl_tutup, location
//   session           presence rows written by the tenant apps
func registerDashboardOverview(r fiber.Router, db *sqlx.DB) {
	r.Get("/dashboard/overview", func(c *fiber.Ctx) error {
		rangeParam := c.Query("range", "30d")
		from := rangeStart(rangeParam)

		// ---- KPI: tenants ----
		var activeTenants, expiringTenants, newTenants int
		_ = db.Get(&activeTenants, "SELECT COUNT(*) FROM dm_Company WHERE status='1'")
		_ = db.Get(&expiringTenants, `SELECT COUNT(*) FROM payment WHERE status='1'
			AND exp_subs IS NOT NULL AND exp_subs <> '0000-00-00'
			AND exp_subs BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 14 DAY)`)
		_ = db.Get(&newTenants, "SELECT COUNT(*) FROM dm_Company WHERE created_at >= ?", from)

		// ---- KPI: panel users and internal staff ----
		var panelUsers, panelStaff int
		_ = db.Get(&panelUsers, "SELECT COUNT(*) FROM users WHERE AdminIT IS NULL AND status<>'3'")
		_ = db.Get(&panelStaff, "SELECT COUNT(*) FROM users WHERE AdminIT=1 OR level IN ('it_head','superadmin','finance','support')")

		// ---- KPI: payments (nominal is varchar in the legacy schema) ----
		var pendingPayments int
		var verifiedRevenue float64
		_ = db.Get(&pendingPayments, "SELECT COUNT(*) FROM payment WHERE status IN ('0','2')")
		_ = db.Get(&verifiedRevenue, `SELECT COALESCE(SUM(CAST(REPLACE(nominal,',','.') AS DECIMAL(18,2))),0)
			FROM payment WHERE status='1' AND date_buy >= ?`, from)

		// ---- KPI: tickets ----
		var openTickets, urgentTickets int
		var avgResponseHours *float64
		_ = db.Get(&openTickets, "SELECT COUNT(*) FROM ticket WHERE status IN ('0','1')")
		_ = db.Get(&urgentTickets, "SELECT COUNT(*) FROM ticket WHERE status IN ('0','1') AND priority IN ('1','2')")
		_ = db.Get(&avgResponseHours, `SELECT AVG(TIMESTAMPDIFF(MINUTE, t.created_at, l.first_reply)/60)
			FROM ticket t JOIN (SELECT id_ticket, MIN(created_at) first_reply FROM ticket_log GROUP BY id_ticket) l
				ON l.id_ticket = CAST(t.id AS CHAR) WHERE t.created_at >= ?`, from)

		// ---- KPI: client system health (presence from `session`) ----
		var onlineNodes, sessionUsers int
		_ = db.Get(&onlineNodes, `SELECT COUNT(DISTINCT id_user) FROM session WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 MINUTE)`)
		_ = db.Get(&sessionUsers, `SELECT COUNT(DISTINCT id_user) FROM session WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)`)
		var totalTenants int
		_ = db.Get(&totalTenants, "SELECT COUNT(*) FROM dm_Company")
		offlineNodes := totalTenants - onlineNodes
		if offlineNodes < 0 {
			offlineNodes = 0
		}

		var upcomingEvents int
		_ = db.Get(&upcomingEvents, "SELECT COUNT(*) FROM event WHERE COALESCE(tgl, tgl_mulai) >= CURDATE()")

		// ---- Package distribution (tenant count per tier) ----
		packageRows := queryRows(db, `SELECT COALESCE(p.name, CONCAT('Package #', c.package)) AS name, COUNT(*) AS tenants,
				COALESCE(MAX(p.max_auditor),0) AS max_auditor, COALESCE(MAX(p.max_ap),0) AS max_ap
			FROM dm_Company c LEFT JOIN dm_package p ON c.package = p.id
			GROUP BY c.package, p.name ORDER BY tenants DESC`)
		packageDistribution := []fiber.Map{}
		for _, row := range packageRows {
			count := toInt(row["tenants"])
			packageDistribution = append(packageDistribution, fiber.Map{
				"name":        row["name"],
				"tenants":     count,
				"percent":     percentOf(count, totalTenants),
				"max_auditor": row["max_auditor"],
				"max_ap":      row["max_ap"],
			})
		}

		// ---- 6-month trend: tenant registrations + verified revenue ----
		type bucket struct {
			registrations int
			revenue       float64
		}
		months := []string{}
		data := map[string]*bucket{}
		now := time.Now()
		labels := []string{"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"}
		for i := 5; i >= 0; i-- {
			key := now.AddDate(0, -i, 0).Format("2006-01")
			months = append(months, key)
			data[key] = &bucket{}
		}
		for _, row := range queryRows(db, `SELECT DATE_FORMAT(created_at,'%Y-%m') ym, COUNT(*) n FROM dm_Company
				WHERE created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH),'%Y-%m-01') GROUP BY ym`) {
			if b, ok := data[strVal2(row["ym"])]; ok {
				b.registrations = toInt(row["n"])
			}
		}
		for _, row := range queryRows(db, `SELECT DATE_FORMAT(date_buy,'%Y-%m') ym,
				SUM(CAST(REPLACE(nominal,',','.') AS DECIMAL(18,2))) total
			FROM payment WHERE status='1' AND date_buy >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH),'%Y-%m-01')
			GROUP BY ym`) {
			if b, ok := data[strVal2(row["ym"])]; ok {
				b.revenue = toFloat(row["total"])
			}
		}
		monthlyTrends := []fiber.Map{}
		for _, key := range months {
			parsed, _ := time.Parse("2006-01", key)
			monthlyTrends = append(monthlyTrends, fiber.Map{
				"month":         key,
				"label":         labels[int(parsed.Month())-1] + " " + parsed.Format("06"),
				"registrations": data[key].registrations,
				"revenue":       data[key].revenue,
			})
		}

		// ---- Recent tenants with quota usage ----
		recentTenants := []fiber.Map{}
		for _, row := range queryRows(db, `SELECT c.id, c.company_name, c.status, c.created_at,
				COALESCE(p.name,'-') AS package_name, COALESCE(p.max_auditor,0) AS max_users, COALESCE(p.max_ap,0) AS max_projects,
				(SELECT COUNT(*) FROM users u WHERE u.id_company=c.id) AS used_users,
				(SELECT COALESCE(SUM(qty),0) FROM dm_CompanyDetail d WHERE d.id_company=c.id) AS addon_quota,
				(SELECT MAX(exp_subs) FROM payment pay WHERE pay.status='1' AND pay.id_user IN (SELECT id FROM users u2 WHERE u2.id_company=c.id)) AS expires_at
			FROM dm_Company c LEFT JOIN dm_package p ON c.package=p.id ORDER BY c.created_at DESC, c.id DESC LIMIT 5`) {
			usedProjects := toInt(row["addon_quota"])
			recentTenants = append(recentTenants, fiber.Map{
				"id": row["id"], "company_name": strings.TrimSpace(strVal2(row["company_name"])),
				"package_name": row["package_name"], "status": row["status"], "created_at": row["created_at"],
				"max_users": row["max_users"], "used_users": row["used_users"],
				"max_projects": row["max_projects"], "used_projects": usedProjects,
				"expires_at": row["expires_at"],
			})
		}

		// ---- Action queue: pending payments + open tickets ----
		actionQueue := []fiber.Map{}
		for _, row := range queryRows(db, `SELECT p.id, p.id_user, p.nominal, p.method, p.bank, p.created_at, u.name AS user_name, k.company_name
			FROM payment p LEFT JOIN users u ON p.id_user=u.id LEFT JOIN dm_Company k ON u.id_company=k.id
			WHERE p.status IN ('0','2') ORDER BY p.created_at DESC LIMIT 5`) {
			actionQueue = append(actionQueue, fiber.Map{
				"kind": "payment", "id": row["id"], "title": row["company_name"],
				"subtitle": row["user_name"], "amount": row["nominal"], "method": row["method"],
				"bank": row["bank"], "created_at": row["created_at"],
			})
		}
		for _, row := range queryRows(db, `SELECT t.id, t.ticket_number, t.title, t.priority, t.created_at, k.company_name
			FROM ticket t LEFT JOIN dm_Company k ON t.id_kap=k.id WHERE t.status IN ('0','1')
			ORDER BY CAST(t.priority AS UNSIGNED), t.created_at ASC LIMIT 5`) {
			actionQueue = append(actionQueue, fiber.Map{
				"kind": "ticket", "id": row["id"], "title": row["title"], "ticket_number": row["ticket_number"],
				"subtitle": row["company_name"], "priority": row["priority"], "created_at": row["created_at"],
			})
		}

		// ---- Announcements + upcoming events ----
		latestAnnouncements := []fiber.Map{}
		for _, row := range queryRows(db, `SELECT a.id, a.title, a.type, a.content, a.created_at, u.name
			FROM anouncement a LEFT JOIN users u ON a.id_user=u.id ORDER BY a.created_at DESC LIMIT 5`) {
			latestAnnouncements = append(latestAnnouncements, fiber.Map{
				"id": row["id"], "title": row["title"], "type": row["type"], "content": row["content"],
				"created_at": row["created_at"], "author": row["name"],
			})
		}
		upcoming := []fiber.Map{}
		for _, row := range queryRows(db, `SELECT id, title, type_event, tgl, tgl_mulai, tgl_tutup, location
			FROM event WHERE COALESCE(tgl, tgl_mulai) >= CURDATE() ORDER BY COALESCE(tgl, tgl_mulai) ASC LIMIT 5`) {
			upcoming = append(upcoming, fiber.Map{
				"id": row["id"], "title": row["title"], "type_event": row["type_event"],
				"date": row["tgl"], "start": row["tgl_mulai"], "end": row["tgl_tutup"], "location": row["location"],
			})
		}

		return response.OK(c, "OK", fiber.Map{
			"range": rangeParam,
			"kpi": fiber.Map{
				"active_tenants":   activeTenants,
				"total_tenants":    totalTenants,
				"expiring_tenants": expiringTenants,
				"new_tenants":      newTenants,
				"panel_users":      panelUsers,
				"panel_staff":      panelStaff,
				"pending_payments": pendingPayments,
				"verified_revenue": verifiedRevenue,
				"open_tickets":     openTickets,
				"urgent_tickets":   urgentTickets,
				"avg_response_h":   avgResponseHours,
				"online_nodes":     onlineNodes,
				"offline_nodes":    offlineNodes,
				"session_users":    sessionUsers,
				"upcoming_events":  upcomingEvents,
			},
			"package_distribution": packageDistribution,
			"monthly_trends":       monthlyTrends,
			"recent_tenants":       recentTenants,
			"action_queue":         actionQueue,
			"latest_announcements": latestAnnouncements,
			"upcoming_events":      upcoming,
		})
	})
}

// rangeStart maps ?range=today|7d|30d (anything else) to a SQL datetime bound.
func rangeStart(param string) string {
	switch param {
	case "today":
		return time.Now().Format("2006-01-02") + " 00:00:00"
	case "7d":
		return time.Now().AddDate(0, 0, -7).Format("2006-01-02 15:04:05")
	default:
		return time.Now().AddDate(0, 0, -30).Format("2006-01-02 15:04:05")
	}
}

func percentOf(n, total int) float64 {
	if total == 0 {
		return 0
	}
	return float64(n) * 100 / float64(total)
}

func toInt(v any) int {
	n, _ := strconv.Atoi(strings.TrimSpace(strVal2(v)))
	return n
}
