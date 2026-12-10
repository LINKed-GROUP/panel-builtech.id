package main

import (
	"fmt"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/models"
	"backend/internal/response"
)

// normalizeMap converts []byte DB values to strings so fiber.Map JSON-encodes
// cleanly (MapScan returns []byte for varchar columns).
func normalizeMap(m map[string]any) map[string]any {
	for k, v := range m {
		switch t := v.(type) {
		case []byte:
			m[k] = string(t)
		}
	}
	return m
}

func queryRows(db *sqlx.DB, query string, args ...any) []map[string]any {
	out := []map[string]any{}
	rows, err := db.Queryx(query, args...)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		m := map[string]any{}
		if err := rows.MapScan(m); err == nil {
			out = append(out, normalizeMap(m))
		}
	}
	return out
}

func paginate(c *fiber.Ctx) (page, perPage int) {
	page, _ = strconv.Atoi(c.Query("page", "1"))
	perPage, _ = strconv.Atoi(c.Query("per_page", "20"))
	if page < 1 {
		page = 1
	}
	if perPage < 1 || perPage > 100 {
		perPage = 20
	}
	return
}

func meta(page, perPage, total int) *response.Meta {
	tp := 0
	if perPage > 0 {
		tp = (total + perPage - 1) / perPage
	}
	return &response.Meta{Page: page, PerPage: perPage, Total: total, TotalPages: tp}
}

var _ = auth.MD5Hex
var _ = models.User{}

// sessionCoords reads the legacy `session` row: longtitude holds the latitude
// and altitude holds the longitude (geo columns are stored as text). Returns
// ok=false when either value is missing or outside valid ranges.
func sessionCoords(latRaw, lngRaw any) (lat, lng float64, ok bool) {
	lat, errLat := strconv.ParseFloat(strings.TrimSpace(strVal2(latRaw)), 64)
	lng, errLng := strconv.ParseFloat(strings.TrimSpace(strVal2(lngRaw)), 64)
	if errLat != nil || errLng != nil {
		return 0, 0, false
	}
	if lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat == 0 && lng == 0) {
		return 0, 0, false
	}
	return lat, lng, true
}

// strVal2 renders a scanned DB value (string, []byte or nil) as a string.
func strVal2(v any) string {
	switch t := v.(type) {
	case nil:
		return ""
	case []byte:
		return string(t)
	case string:
		return t
	default:
		return fmt.Sprint(t)
	}
}
