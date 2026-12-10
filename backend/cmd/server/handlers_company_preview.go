package main

import (
	"math"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/db"
	"backend/internal/models"
	"backend/internal/response"
)

// num converts the many string/number shapes the legacy schema stores
// (project_value and nominal are varchars, SUM() comes back as []byte or
// float64) into one float64.
func num(v any) float64 {
	switch t := v.(type) {
	case nil:
		return 0
	case float64:
		return t
	case float32:
		return float64(t)
	case int64:
		return float64(t)
	case int:
		return float64(t)
	case uint64:
		return float64(t)
	case []byte:
		return num(string(t))
	case string:
		f, _ := strconv.ParseFloat(strings.TrimSpace(strings.ReplaceAll(t, ",", ".")), 64)
		return f
	}
	return 0
}

func intOf(v any) int { return int(math.Round(num(v))) }

// numF reads a nullable numeric column (sqlx scans it into *float64).
func numF(p *float64) float64 {
	if p == nil {
		return 0
	}
	return *p
}

// strOf is the text form of a DB value: NULL -> "", []byte/string trimmed,
// anything else formatted.
func strOf(v any) string {
	switch t := v.(type) {
	case nil:
		return ""
	case []byte:
		return strings.TrimSpace(string(t))
	case string:
		return strings.TrimSpace(t)
	case time.Time:
		return t.Format("2006-01-02 15:04:05")
	}
	return strings.TrimSpace(strconv.FormatFloat(num(v), 'f', -1, 64))
}

func dateOf(v any) string {
	if s := strOf(v); len(s) >= 10 {
		return s[:10]
	} else {
		return s
	}
}

func round1(f float64) float64 { return math.Round(f*10) / 10 }

func round2(f float64) float64 { return math.Round(f*100) / 100 }

// levelLabel maps the panel `users.level` enum to the wording the tenant
// console uses. It is a label of the real value, never a different one.
func levelLabel(level string) string {
	switch strings.ToLower(strings.TrimSpace(level)) {
	case "direksi":
		return "Director"
	case "pm", "manager":
		return "Project Manager"
	case "finance":
		return "Finance"
	case "warehouse":
		return "Logistics"
	case "it_head":
		return "IT Admin"
	}
	return "Staff"
}

func levelOrder() []string {
	return []string{"Director", "Project Manager", "Finance", "Logistics", "Staff", "IT Admin"}
}

func paymentStatus(status string) (label, tone string) {
	switch strings.TrimSpace(status) {
	case "0":
		return "Waiting for Payment", "warn"
	case "1":
		return "Paid", "ok"
	}
	return "Expired", "bad"
}

// companyPreview serves the Tenant 360 dashboard. Every field is read from the
// existing panel database plus that tenant's own database; nothing is written
// and no schema is touched.
func registerCompanyPreview(r fiber.Router, database *sqlx.DB, pool *db.Pool) {
	r.Get("/companies/:id/preview", companyPreview(database, pool))
}

func companyPreview(database *sqlx.DB, pool *db.Pool) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id := c.Params("id")

		var comp models.Company
		if err := database.Get(&comp, companySelect+" WHERE a.id=?", id); err != nil {
			return response.NotFound(c, "Perusahaan tidak ditemukan.")
		}

		// ---- add-on quotas (real rows in dm_CompanyDetail) ----
		addonRows := queryRows(database, `SELECT d.id, d.id_additional, d.qty, d.created_at, b.name, b.duration, b.price
			FROM dm_CompanyDetail d LEFT JOIN dm_packageAdditional b ON d.id_additional=b.id
			WHERE d.id_company=? ORDER BY d.id`, id)
		addons := make([]fiber.Map, 0, len(addonRows))
		addQty := map[int]float64{}
		for _, row := range addonRows {
			addID := intOf(row["id_additional"])
			qty := num(row["qty"])
			addQty[addID] += qty
			name := strOf(row["name"])
			if name == "" {
				name = "Add-on #" + strconv.Itoa(addID)
			}
			addons = append(addons, fiber.Map{
				"id": row["id"], "name": name, "qty": qty,
				"unit": strOf(row["duration"]), "price": num(row["price"]), "added": dateOf(row["created_at"]),
			})
		}

		// ---- panel users that belong to this tenant ----
		userRows := queryRows(database, `SELECT id, username, email, name, position, level, status, direktur, created_at, updated_at
			FROM users WHERE id_company=? ORDER BY direktur DESC, id`, id)
		roleCount := map[string]int{}
		picName, picEmail, picPosition := "", "", ""
		for i, row := range userRows {
			roleCount[levelLabel(strOf(row["level"]))]++
			if i == 0 || (picName == "" && strOf(row["direktur"]) == "1") {
				picName, picEmail, picPosition = strOf(row["name"]), strOf(row["email"]), strOf(row["position"])
			}
		}
		roles := []fiber.Map{}
		for _, lvl := range levelOrder() {
			if roleCount[lvl] > 0 {
				roles = append(roles, fiber.Map{"label": lvl, "count": roleCount[lvl]})
			}
		}

		// ---- subscription: paid payments of this tenant's users ----
		var expiresAt *string
		_ = database.Get(&expiresAt, `SELECT MAX(exp_subs) FROM payment
			WHERE status='1' AND exp_subs IS NOT NULL AND exp_subs <> '0000-00-00'
			AND id_user IN (SELECT id FROM users WHERE id_company=?)`, id)

		billingRows := queryRows(database, `SELECT p.id, p.noref, p.date_buy, p.month, p.exp_subs, p.nominal, p.method, p.bank, p.status
			FROM payment p WHERE p.id_user IN (SELECT id FROM users WHERE id_company=?)
			ORDER BY p.date_buy DESC, p.id DESC LIMIT 50`, id)
		billing := make([]fiber.Map, 0, len(billingRows))
		for _, row := range billingRows {
			label, tone := paymentStatus(strOf(row["status"]))
			billing = append(billing, fiber.Map{
				"id": row["id"], "noref": strOf(row["noref"]), "date": dateOf(row["date_buy"]),
				"month": strOf(row["month"]), "expires_at": dateOf(row["exp_subs"]), "nominal": num(row["nominal"]),
				"method": strOf(row["method"]), "bank": strOf(row["bank"]), "status": strOf(row["status"]),
				"status_label": label, "tone": tone,
			})
		}

		subStatus := "unrecorded"
		switch {
		case comp.Status != nil && *comp.Status == 0:
			subStatus = "suspended"
		case expiresAt != nil && len(*expiresAt) >= 10:
			if d, err := time.Parse("2006-01-02", (*expiresAt)[:10]); err == nil {
				days := int(time.Until(d).Hours() / 24)
				switch {
				case days < 0:
					subStatus = "expired"
				case days <= 30:
					subStatus = "expiring"
				default:
					subStatus = "active"
				}
			}
		}

		// ---- tenant database: projects, users, files ----
		// A pool can connect to a database that was never seeded, so health is
		// decided by probing the tables this page actually reads.
		tenantOK := false
		tenantName := ""
		if comp.DBName != nil && strings.TrimSpace(*comp.DBName) != "" {
			tenantName = strings.TrimSpace(*comp.DBName)
			if tenant, err := pool.Get(tenantName); err == nil {
				var probe int
				tenantOK = tenant.Get(&probe, "SELECT COUNT(*) FROM project") == nil
			}
		}

		companyEmail, companyPhone, companyAddress, companyLogo := "", "", "", ""
		projectRows := []map[string]any{}
		pmByProject := map[string]string{}
		progressByProject := map[string]float64{}
		fileRows := []map[string]any{}
		activity := map[string]int{"po": 0, "progress": 0, "upload": 0}
		lastActivityAt, lastActivityBy := "", ""
		lastLoginByUser := map[string]string{}

		if tenantOK {
			tenant, _ := pool.Get(tenantName)
			companyEmail = strOf(firstVal(tenant, "SELECT company_email FROM company ORDER BY id LIMIT 1"))
			companyPhone = strOf(firstVal(tenant, "SELECT company_phone FROM company ORDER BY id LIMIT 1"))
			companyAddress = strOf(firstVal(tenant, "SELECT company_address FROM company ORDER BY id LIMIT 1"))
			companyLogo = strOf(firstVal(tenant, "SELECT logo FROM dm_Company ORDER BY id LIMIT 1"))

			projectRows = queryRows(tenant, `SELECT p.id, p.project_name, p.project_value, p.project_address,
				p.start_date, p.end_date, p.status, p.created_at, c.name AS category
				FROM project p LEFT JOIN classification c ON c.id=p.classification ORDER BY p.id`)

			for _, row := range queryRows(tenant, `SELECT id_project, AVG(progress) AS avg_progress FROM plan GROUP BY id_project`) {
				progressByProject[strOf(row["id_project"])] = num(row["avg_progress"])
			}

			// project_member.employee -> employee.id_user -> panel users.name
			panelNames := map[string]string{}
			for _, u := range userRows {
				panelNames[strOf(u["id"])] = strOf(u["name"])
			}
			for _, row := range queryRows(tenant, `SELECT pm.id_project, e.id_user FROM project_member pm
				JOIN employee e ON e.id=pm.employee WHERE pm.position IN ('3','5') ORDER BY pm.id`) {
				pid := strOf(row["id_project"])
				if _, seen := pmByProject[pid]; seen {
					continue
				}
				if name := panelNames[strOf(row["id_user"])]; name != "" {
					pmByProject[pid] = name
				}
			}

			fileRows = queryRows(tenant, `SELECT menu, COUNT(*) AS n FROM file GROUP BY menu`)

			for key, q := range map[string]string{
				"po":       `SELECT COUNT(*) FROM po_wo WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
				"progress": `SELECT COUNT(*) FROM project_report WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
				"upload":   `SELECT COUNT(*) FROM file WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
			} {
				if v, ok := firstVal(tenant, q).(int64); ok {
					activity[key] = int(v)
				}
			}

			last := queryRows(tenant, `SELECT l.created_at, u.name FROM users_log l LEFT JOIN users u ON u.id=l.id_user
				WHERE l.created_at IS NOT NULL ORDER BY l.created_at DESC LIMIT 1`)
			if len(last) == 0 {
				last = queryRows(tenant, `SELECT s.created_at, u.name FROM session s LEFT JOIN users u ON u.id=s.id_user
					WHERE s.created_at IS NOT NULL ORDER BY s.created_at DESC LIMIT 1`)
			}
			if len(last) == 0 {
				// No login log yet: the newest row written by the tenant app is
				// still a real activity timestamp, so report it as such.
				last = queryRows(tenant, `SELECT MAX(ts) AS created_at, NULL AS name FROM (
					SELECT MAX(created_at) AS ts FROM project UNION ALL
					SELECT MAX(updated_at) FROM plan UNION ALL
					SELECT MAX(created_at) FROM file) x`)
			}
			if len(last) > 0 {
				lastActivityAt, lastActivityBy = strOf(last[0]["created_at"]), strOf(last[0]["name"])
			}

			for _, row := range queryRows(tenant, `SELECT u.username, MAX(l.created_at) AS last FROM users_log l
				JOIN users u ON u.id=l.id_user GROUP BY u.username`) {
				lastLoginByUser[strOf(row["username"])] = strOf(row["last"])
			}
		}

		today := time.Now().Format("2006-01-02")
		projects := make([]fiber.Map, 0, len(projectRows))
		byStatus := map[string]int{"on_progress": 0, "completed": 0, "delayed": 0}
		progressSum, totalValue := 0.0, 0.0
		progressCount := 0
		for _, row := range projectRows {
			pid := strOf(row["id"])
			value := num(row["project_value"])
			totalValue += value
			progress, hasProgress := progressByProject[pid]
			end := dateOf(row["end_date"])
			status := "on_progress"
			switch {
			case strOf(row["status"]) == "1":
				status = "completed"
				if !hasProgress {
					progress, hasProgress = 100, true
				}
			case end != "" && end < today:
				status = "delayed"
			}
			byStatus[status]++
			if hasProgress {
				progressSum += progress
				progressCount++
			}
			projects = append(projects, fiber.Map{
				"id": row["id"], "code": "PRJ-" + leftPad(pid, 4), "name": strOf(row["project_name"]),
				"category": strOf(row["category"]), "location": strOf(row["project_address"]),
				"pm": nullIfEmpty(pmByProject[pid]), "value": value, "progress": round1(progress),
				"has_progress": hasProgress, "start_date": dateOf(row["start_date"]), "end_date": end,
				"status": status,
			})
		}
		avgProgress := 0.0
		if progressCount > 0 {
			avgProgress = round1(progressSum / float64(progressCount))
		}

		// ---- quotas: package limit + real add-on rows ----
		baseUsers, addUsers := int(math.Round(numF(comp.MaxAuditor))), intOf(addQty[1])
		maxUsers, usedUsers := baseUsers+addUsers, len(userRows)
		userPct := 0
		if maxUsers > 0 {
			userPct = int(math.Round(float64(usedUsers) / float64(maxUsers) * 100))
		}
		baseProjects, addProjects := int(math.Round(numF(comp.MaxAP))), intOf(addQty[3])
		maxProjects := baseProjects + addProjects
		projectPct := 0
		if maxProjects > 0 {
			projectPct = int(math.Round(float64(len(projects)) / float64(maxProjects) * 100))
		}

		// Storage: the limit is real (GB; one add-on = 10 GB). Usage is a
		// labelled simulation until storage tracking exists, derived from the
		// real file counts so the number is not random. Every field is flagged.
		maxStorage := numF(comp.MaxStorage) + numF(comp.AddStorage)*10
		photoFiles, docFiles, otherFiles := 0, 0, 0
		for _, row := range fileRows {
			switch strOf(row["menu"]) {
			case "project", "gallery":
				photoFiles += intOf(row["n"])
			case "Purchase Order", "cashout", "expensesProject", "cashInProject", "income", "Pendapatan":
				docFiles += intOf(row["n"])
			default:
				otherFiles += intOf(row["n"])
			}
		}
		photoGB := round2(float64(photoFiles) * 0.0024) // ~2.4 MB per site photo
		docGB := round2(float64(docFiles) * 0.0012)
		reportGB := round2(float64(otherFiles) * 0.0008)
		usedStorage := round2(photoGB + docGB + reportGB)
		storagePct := 0.0
		if maxStorage > 0 {
			storagePct = round1(usedStorage / maxStorage * 100)
		}

		nodeStatus := "offline"
		switch {
		case comp.Status != nil && *comp.Status == 0:
			nodeStatus = "suspended"
		case tenantOK:
			nodeStatus = "healthy"
		}

		tenantUsers := make([]fiber.Map, 0, len(userRows))
		for _, row := range userRows {
			tenantUsers = append(tenantUsers, fiber.Map{
				"id": row["id"], "name": strOf(row["name"]), "role": strOf(row["position"]),
				"role_label": levelLabel(strOf(row["level"])), "email": strOf(row["email"]),
				"level": strOf(row["level"]), "status": intOf(row["status"]),
				"last_login_at": nullIfEmpty(lastLoginByUser[strOf(row["username"])]),
			})
		}

		// ---- audit trail: this company and its quota rows ----
		detailIDs := make([]string, 0, len(addonRows))
		for _, a := range addonRows {
			detailIDs = append(detailIDs, strOf(a["id"]))
		}
		auditTrail := []fiber.Map{}
		auditRows := []map[string]any{}
		if len(detailIDs) > 0 {
			q, args, err := sqlx.In(`SELECT id, actor_level, action, entity, entity_id, ip, created_at FROM admin_audit_logs
				WHERE (entity='dm_Company' AND entity_id=?) OR (entity='dm_CompanyDetail' AND entity_id IN (?))
				ORDER BY id DESC LIMIT 20`, id, detailIDs)
			if err == nil {
				auditRows = queryRows(database, database.Rebind(q), args...)
			}
		}
		for _, row := range auditRows {
			auditTrail = append(auditTrail, fiber.Map{
				"id": row["id"], "action": strOf(row["action"]), "entity": strOf(row["entity"]),
				"entity_id": strOf(row["entity_id"]), "actor_level": strOf(row["actor_level"]),
				"ip": strOf(row["ip"]), "created_at": strOf(row["created_at"]),
			})
		}

		companyName := ""
		if comp.CompanyName != nil {
			companyName = strings.TrimSpace(*comp.CompanyName)
		}

		return response.OK(c, "OK", fiber.Map{
			"company_profile": fiber.Map{
				"id": comp.ID, "company_name": companyName, "tenant_code": deref(comp.DBName),
				"domain": deref(comp.DomainName), "ip_public": deref(comp.IPPublic),
				"package_id": deref(comp.Package), "package_name": deref(comp.PackageName),
				"package_price": packagePrice(database, comp.Package), "addons": addons,
				"status": comp.Status, "subscription_status": subStatus, "expires_at": expiresAt,
				"pic": fiber.Map{"name": nullIfEmpty(picName), "email": nullIfEmpty(picEmail),
					"phone": nullIfEmpty(companyPhone), "position": nullIfEmpty(picPosition)},
				"company_email": nullIfEmpty(companyEmail), "company_phone": nullIfEmpty(companyPhone),
				"company_address": nullIfEmpty(companyAddress), "company_logo": nullIfEmpty(companyLogo),
				"created_at": comp.CreatedAt,
			},
			"metrics": fiber.Map{
				"users": fiber.Map{
					"used": usedUsers, "max": maxUsers, "base_max": baseUsers,
					"addon": addUsers, "percent": userPct, "roles": roles,
				},
				"projects": fiber.Map{
					"used": len(projects), "max": maxProjects, "base_max": baseProjects,
					"addon": addProjects, "percent": projectPct,
					"on_progress": byStatus["on_progress"], "completed": byStatus["completed"],
					"delayed": byStatus["delayed"], "avg_progress": avgProgress, "total_value": totalValue,
				},
				"storage": fiber.Map{
					"used_gb": usedStorage, "max_gb": maxStorage, "percent": storagePct, "is_dummy": true,
					"breakdown": []fiber.Map{
						{"label": "photos", "gb": photoGB, "files": photoFiles},
						{"label": "documents", "gb": docGB, "files": docFiles},
						{"label": "reports", "gb": reportGB, "files": otherFiles},
					},
				},
				"activity": fiber.Map{
					"last_activity_at": nullIfEmpty(lastActivityAt), "last_activity_by": nullIfEmpty(lastActivityBy),
					"transactions_7d": activity["po"] + activity["progress"] + activity["upload"],
					"breakdown_7d": []fiber.Map{
						{"label": "purchase_orders", "count": activity["po"]},
						{"label": "progress_updates", "count": activity["progress"]},
						{"label": "uploads", "count": activity["upload"]},
					},
					"node_status": nodeStatus, "tenant_db": nullIfEmpty(tenantName),
				},
			},
			"projects":        projects,
			"users":           tenantUsers,
			"billing_history": billing,
			"audit_trail":     auditTrail,
		})
	}
}

// firstVal runs a single-value query and returns the value (nil on error).
func firstVal(db *sqlx.DB, query string, args ...any) any {
	var v any
	if err := db.Get(&v, query, args...); err != nil {
		return nil
	}
	return v
}

func packagePrice(database *sqlx.DB, pkg *string) float64 {
	if pkg == nil {
		return 0
	}
	var price float64
	_ = database.Get(&price, "SELECT COALESCE(price,0) FROM dm_package WHERE id=?", *pkg)
	return price
}

func deref(s *string) string {
	if s == nil {
		return ""
	}
	return strings.TrimSpace(*s)
}

func nullIfEmpty(s string) any {
	if strings.TrimSpace(s) == "" {
		return nil
	}
	return s
}

func leftPad(s string, n int) string {
	for len(s) < n {
		s = "0" + s
	}
	return s
}
