package config

import (
	_ "embed"
	"fmt"
	"os"
	"strings"
)

// templateDB is the legacy tenant schema (panel_builtech/assets/upload/
// template_db/template_db.sql), embedded so the add-company flow can create a
// new tenant database exactly like the PHP original.
//
//go:embed template_db.sql
var templateDB string

// Configuration loaded from .env. Legacy source: panel_builtech/mainconfig.php
// hardcoded DB (host=localhost, user=root, name=db_cpKonstruksi). .env holds
// runtime credentials; this process never reads or prints them to stdout.
type Config struct {
	DBHost string
	DBPort string
	DBUser string
	DBPass string
	DBName string
	DSN    string // resolved data-source-name

	Port       string
	BaseURL    string
	JWTSecret  string
	JWTAccessTTLSeconds int
	AccessTokenCookieName string
}

func Load() *Config {
	loadDotEnv(".env")
	cfg := &Config{
		DBHost:           env("DB_HOST", "127.0.0.1"),
		DBPort:           env("DB_PORT", "3306"),
		DBUser:           env("DB_USER", "root"),
		DBPass:           env("DB_PASS", ""),
		DBName:           env("DB_NAME", "db_cpKonstruksi"),
		Port:             env("PORT", "30012"),
		BaseURL:          env("BASE_URL", "http://10.10.10.33:30012"),
		JWTSecret:        env("JWT_SECRET", "builtech-change-me-in-production"),
		JWTAccessTTLSeconds: 24 * 3600,
		AccessTokenCookieName: "builtech_access",
	}
	cfg.DSN = fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?parseTime=true&interpolateParams=true",
		cfg.DBUser, cfg.DBPass, cfg.DBHost, cfg.DBPort, cfg.DBName)
	// Database Protection guard: only allow local host DSN so production
	// data is never touched from a remote staging preview.
	if !isLocalHost(cfg.DBHost) {
		panic("database host is not local; refusing to start with remote/legacy-production DSN")
	}
	return cfg
}

func env(key, def string) string {
	v := os.Getenv(key)
	if v == "" {
		return def
	}
	return v
}

// loadDotEnv reads KEY=VALUE lines from path into the process environment.
// Existing environment variables always win; missing file is not an error.
func loadDotEnv(path string) {
	raw, err := os.ReadFile(path)
	if err != nil {
		return
	}
	for _, line := range strings.Split(string(raw), "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, val, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key = strings.TrimSpace(key)
		val = strings.TrimSpace(val)
		val = strings.Trim(val, `"'`)
		if _, exists := os.LookupEnv(key); !exists {
			_ = os.Setenv(key, val)
		}
	}
}

func isLocalHost(host string) bool {
	switch strings.ToLower(strings.TrimSpace(host)) {
	case "", "127.0.0.1", "localhost", "::1":
		return true
	}
	if strings.HasPrefix(host, "127.") || host == "0.0.0.0" {
		return true
	}
	return false
}

func (c *Config) SanitizeDSN() string {
	// Return DSN with password redacted for logging only.
	return c.redactedDSN()
}

// TemplateDB returns the embedded legacy tenant schema.
func TemplateDB() string { return templateDB }

func (c *Config) redactedDSN() string {
	parts := strings.SplitN(c.DSN, ":", 2)
	if len(parts) != 2 {
		return c.DSN
	}
	return parts[0] + ":***@tcp(...)"
}
