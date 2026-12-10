package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"

	"backend/internal/auth"
	"backend/internal/config"
	"backend/internal/db"
	"backend/internal/middleware"
	"backend/internal/models"
	"backend/internal/response"
)

func main() {
	cfg := config.Load()
	database, err := db.Open(cfg)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer database.Close()

	jwtm := auth.NewManager(cfg.JWTSecret, cfg.JWTAccessTTLSeconds)
	pool := db.NewPool(cfg, database)

	// repository helpers
	getUserByID := func(id int) (*models.User, error) {
		u := &models.User{}
		err := database.Get(u, "SELECT * FROM users WHERE id=?", id)
		if err != nil {
			return nil, err
		}
		return u, nil
	}

	app := fiber.New(fiber.Config{
		AppName:      "panel.builtech.id",
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
		BodyLimit:    20 * 1024 * 1024,
	})

	app.Use(recover.New())
	app.Use(logger.New())
	app.Use(middleware.SecurityHeaders())
	app.Use(cors.New(cors.Config{
		AllowOrigins:     "*",
		AllowMethods:     "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders:     "Origin,Content-Type,Accept,Authorization",
		AllowCredentials: false,
	}))

	// Static file serving for uploaded assets (read-only mirror path).
	app.Static("/assets", "/home/lazuardidimas/playground/panel_builtech/assets")

	// Health (no auth)
	app.Get("/api/v1/health", func(c *fiber.Ctx) error {
		if err := database.Ping(); err != nil {
			return response.Fail(c, 503, "db_unavailable", "Database tidak tersedia.")
		}
		return response.OK(c, "healthy", fiber.Map{"status": "ok", "db": "connected"})
	})

	// Auth
	registerAuth(app, database, jwtm, cfg)

	// All admin routes require auth + role superadmin/finance/support.
	admin := app.Group("/api/v1/admin", middleware.JWTAuth(getUserByID, jwtm), middleware.RequireRoles("it_head", "finance", "superadmin", "support"))
	registerDashboard(admin, database)
	registerDashboardOverview(admin, database)
	registerCompanies(admin, database, cfg, pool)
	registerCompanyPreview(admin, database, pool)
	registerPackages(admin, database)
	registerUsers(admin, database)
	registerTickets(admin, database, jwtm)
	registerPayments(admin, database)
	registerCertificates(admin, database)
	registerEvents(admin, database)
	registerQuestionnaires(admin, database)
	registerWebsite(admin, database)
	registerAnnouncements(admin, database)
	registerAccount(admin, database, jwtm)
	registerAddress(admin, database)

	// Public (no auth) read-only endpoints used by the SPA.
	pub := app.Group("/api/v1")
	registerPublic(pub, database)

	addr := "0.0.0.0:" + cfg.Port
	log.Printf("listening on %s", addr)
	if err := app.Listen(addr); err != nil {
		log.Fatalf("listen: %v", err)
	}
}

func must(err error) {
	if err != nil {
		panic(err)
	}
}

var _ = os.Args
var _ = fmt.Sprintf
