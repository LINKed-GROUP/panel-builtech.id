package db

import (
	"database/sql"
	"fmt"
	"log"

	"github.com/jmoiron/sqlx"
	_ "github.com/go-sql-driver/mysql"

	"backend/internal/config"
)

// Open returns a pooled, validated connection to the local MariaDB.
// It never touches schema (read-only usage at runtime except the additive
// admin_audit_logs table created once at boot).
func Open(cfg *config.Config) (*sqlx.DB, error) {
	db, err := sqlx.Connect("mysql", cfg.DSN)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("db ping: %w", err)
	}
	ensureAuditTable(db)
	log.Printf("database connected: host=%s db=%s", cfg.DBHost, cfg.DBName)
	return db, nil
}

func ensureAuditTable(db *sqlx.DB) {
	// Additive-only: never modifies legacy tables.
	stmt := `CREATE TABLE IF NOT EXISTS admin_audit_logs (
		id BIGINT NOT NULL AUTO_INCREMENT,
		actor_id BIGINT NULL,
		actor_level VARCHAR(64) NULL,
		action VARCHAR(128) NOT NULL,
		entity VARCHAR(128) NULL,
		entity_id VARCHAR(128) NULL,
		before_json MEDIUMTEXT NULL,
		after_json MEDIUMTEXT NULL,
		ip VARCHAR(64) NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (id),
		KEY idx_actor (actor_id),
		KEY idx_entity (entity, entity_id)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
	if _, err := db.Exec(stmt); err != nil {
		log.Printf("warn: ensureAuditTable: %v", err)
	}
}

// NullString helper re-export for handlers.
var _ = sql.NullString{}
