package middleware

import (
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"

	"backend/internal/auth"
	"backend/internal/models"
)

// AuthContextKey is the fiber.Locals key under which the authenticated
// *models.User is stored.
const AuthContextKey = "authUser"

// JWTAuth validates the access cookie and loads the user from the DB so that
// role/level checks always use the authoritative record, not stale claims.
func JWTAuth(users func(id int) (*models.User, error), jwtm *auth.Manager) fiber.Handler {
	return func(c *fiber.Ctx) error {
		tok := c.Cookies("builtech_access")
		if tok == "" {
			// also allow Bearer for API clients
			h := c.Get("Authorization")
			if strings.HasPrefix(h, "Bearer ") {
				tok = strings.TrimPrefix(h, "Bearer ")
			}
		}
		if tok == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"success": false, "message": "Sesi tidak valid. Silakan masuk kembali."})
		}
		claims, err := jwtm.Parse(tok)
		if err != nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"success": false, "message": "Sesi tidak valid. Silakan masuk kembali."})
		}
		u, err := users(claims.UserID)
		if err != nil || u == nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"success": false, "message": "Pengguna tidak ditemukan."})
		}
		if u.Status == nil || *u.Status != 1 {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"success": false, "message": "Akun tidak aktif."})
		}
		c.Locals(AuthContextKey, u)
		return c.Next()
	}
}

func CurrentUser(c *fiber.Ctx) *models.User {
	v := c.Locals(AuthContextKey)
	if v == nil {
		return nil
	}
	u, _ := v.(*models.User)
	return u
}

// RequireRoles allows only the given levels. AGENTS.md: superadmin, finance, support.
func RequireRoles(allowed ...string) fiber.Handler {
	set := map[string]bool{}
	for _, a := range allowed {
		set[a] = true
	}
	return func(c *fiber.Ctx) error {
		u := CurrentUser(c)
		if u == nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"success": false, "message": "Sesi tidak valid. Silakan masuk kembali."})
		}
		level := ""
		if u.Level != nil {
			level = *u.Level
		}
		if !set[level] {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"success": false, "message": "Anda tidak memiliki hak akses untuk aksi ini."})
		}
		return c.Next()
	}
}

// SecurityHeaders mirrors helmet() for Fiber.
func SecurityHeaders() fiber.Handler {
	return func(c *fiber.Ctx) error {
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("X-Frame-Options", "DENY")
		c.Set("X-XSS-Protection", "1; mode=block")
		c.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		return c.Next()
	}
}

// RateLimiter is a simple per-IP token bucket. Strict on auth endpoints.
func RateLimiter(maxPerMinute int) fiber.Handler {
	type bucket struct {
		count int
		reset time.Time
	}
	store := map[string]*bucket{}
	return func(c *fiber.Ctx) error {
		ip := c.IP()
		now := time.Now()
		b, ok := store[ip]
		if !ok || now.After(b.reset) {
			b = &bucket{count: 0, reset: now.Add(time.Minute)}
			store[ip] = b
		}
		b.count++
		if b.count > maxPerMinute {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{"success": false, "message": "Terlalu banyak percobaan. Coba lagi nanti."})
		}
		return c.Next()
	}
}
