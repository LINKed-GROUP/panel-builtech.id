package main

import (
	"encoding/json"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/middleware"
)

// audit records a sensitive admin action (AGENTS.md -> Audit Trail:
// who, when, what action, before/after payload).
func audit(ex sqlx.Ext, c *fiber.Ctx, action, entity, entityID string, before, after interface{}) {
	u := middleware.CurrentUser(c)
	var actorID *int64
	var actorLevel *string
	if u != nil {
		id := int64(u.ID)
		actorID = &id
		actorLevel = u.Level
	}
	b, _ := json.Marshal(before)
	a, _ := json.Marshal(after)
	var beforeStr, afterStr *string
	if before != nil {
		s := string(b)
		beforeStr = &s
	}
	if after != nil {
		s := string(a)
		afterStr = &s
	}
	ip := c.IP()
	_, _ = ex.Exec(
		`INSERT INTO admin_audit_logs (actor_id, actor_level, action, entity, entity_id, before_json, after_json, ip, created_at)
		 VALUES (?,?,?,?,?,?,?,?, NOW())`,
		actorID, actorLevel, action, entity, entityID, beforeStr, afterStr, ip,
	)
}
