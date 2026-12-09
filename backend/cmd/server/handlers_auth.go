package main

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/auth"
	"backend/internal/config"
	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func registerAuth(app *fiber.App, db *sqlx.DB, jwtm *auth.Manager, cfg *config.Config) {
	g := app.Group("/api/v1/auth")

	// Strict rate limit on login (AGENTS.md -> rate limiting on /auth/login).
	g.Post("/login", middleware.RateLimiter(10), func(c *fiber.Ctx) error {
		var body struct {
			Username string `json:"username"`
			Password string `json:"password"`
		}
		if err := c.BodyParser(&body); err != nil {
			return response.BadRequest(c, "Format permintaan tidak valid.")
		}
		body.Username = strings.TrimSpace(body.Username)
		if body.Username == "" || body.Password == "" {
			return response.BadRequest(c, "Username dan password wajib diisi.")
		}

		var u models.User
		err := db.Get(&u, "SELECT * FROM users WHERE username=? LIMIT 1", body.Username)
		if err != nil {
			// Uniform failure message: never reveal whether the user exists.
			return response.Fail(c, fiber.StatusUnauthorized, "invalid_credentials", "Username atau password salah.")
		}

		stored := ""
		if u.Password != nil {
			stored = *u.Password
		}
		ok, needsRehash := auth.VerifyPassword(stored, body.Password)
		if !ok {
			return response.Fail(c, fiber.StatusUnauthorized, "invalid_credentials", "Username atau password salah.")
		}

		// Legacy access gate: status==1 OR AdminIT==1 (see library/session/auth.php).
		active := (u.Status != nil && *u.Status == 1) || (u.AdminIT != nil && *u.AdminIT == 1)
		if !active {
			return response.Forbidden(c, "Akun Anda sudah tidak aktif.")
		}

		// Transparent upgrade of the legacy MD5 digest to sha256$.
		if needsRehash {
			if _, e := db.Exec("UPDATE users SET password=? WHERE id=?", auth.SHA256Hex(body.Password), u.ID); e == nil {
				u.Password = strPtr(auth.SHA256Hex(body.Password))
			}
		}

		level := ""
		if u.Level != nil {
			level = *u.Level
		}
		// Panel roles only (legacy controller allowed it_staff/it_head/superadmin).
		switch level {
		case "it_head", "it_staff", "superadmin", "finance", "support":
		default:
			return response.Forbidden(c, "Akun ini tidak memiliki akses ke panel administrasi.")
		}

		token, err := jwtm.Issue(u.ID, level, strVal(u.Name))
		if err != nil {
			return response.ServerError(c, err)
		}

		c.Cookie(&fiber.Cookie{
			Name:     cfg.AccessTokenCookieName,
			Value:    token,
			HTTPOnly: true,
			Secure:   false, // staging over http; enable behind TLS
			SameSite: "Lax",
			Path:     "/",
			MaxAge:   cfg.JWTAccessTTLSeconds,
		})

		return response.OK(c, "Login berhasil.", fiber.Map{
			"token": token,
			"user":  publicUser(&u),
		})
	})

	g.Post("/logout", func(c *fiber.Ctx) error {
		c.Cookie(&fiber.Cookie{Name: cfg.AccessTokenCookieName, Value: "", MaxAge: -1, Path: "/"})
		return response.OK(c, "Anda telah keluar.", nil)
	})

	g.Get("/me", middleware.JWTAuth(func(id int) (*models.User, error) {
		var u models.User
		if err := db.Get(&u, "SELECT * FROM users WHERE id=?", id); err != nil {
			return nil, err
		}
		return &u, nil
	}, jwtm), func(c *fiber.Ctx) error {
		u := middleware.CurrentUser(c)
		return response.OK(c, "OK", publicUser(u))
	})
}

// publicUser strips the password digests before serializing.
func publicUser(u *models.User) fiber.Map {
	if u == nil {
		return fiber.Map{}
	}
	return fiber.Map{
		"id":         u.ID,
		"username":   u.Username,
		"email":      u.Email,
		"name":       u.Name,
		"position":   u.Position,
		"level":      u.Level,
		"status":     u.Status,
		"image":      u.Image,
		"admin_it":   u.AdminIT,
		"id_company": u.IDCompany,
		"created_at": u.CreatedAt,
	}
}

func strPtr(s string) *string { return &s }
func strVal(s *string) string {
	if s == nil {
		return ""
	}
	return *s
}
func intVal(i *int) int {
	if i == nil {
		return 0
	}
	return *i
}
