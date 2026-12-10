package db

import (
	"database/sql"
	"sync"

	"github.com/go-sql-driver/mysql"
	"github.com/jmoiron/sqlx"

	"backend/internal/config"
)

// Pool hands out connections keyed by database name so the add-company flow
// can create and seed a brand-new tenant database (as the legacy PHP did with
// $call->select_db()). The default database is always present under its name.
type Pool struct {
	cfg   *config.Config
	base  *sqlx.DB
	mu    sync.Mutex
	extra map[string]*sqlx.DB
}

func NewPool(cfg *config.Config, base *sqlx.DB) *Pool {
	return &Pool{cfg: cfg, base: base, extra: map[string]*sqlx.DB{}}
}

// Get returns a pool for dbName, creating it on first use.
func (p *Pool) Get(dbName string) (*sqlx.DB, error) {
	if dbName == "" || dbName == p.cfg.DBName {
		return p.base, nil
	}
	p.mu.Lock()
	defer p.mu.Unlock()
	if d, ok := p.extra[dbName]; ok {
		return d, nil
	}
	mc := mysql.NewConfig()
	mc.User = p.cfg.DBUser
	mc.Passwd = p.cfg.DBPass
	mc.Net = "tcp"
	mc.Addr = p.cfg.DBHost + ":" + p.cfg.DBPort
	mc.DBName = dbName
	mc.ParseTime = true
	mc.InterpolateParams = true
	connector, err := mysql.NewConnector(mc)
	if err != nil {
		return nil, err
	}
	d := sqlx.NewDb(sql.OpenDB(connector), "mysql")
	if err := d.Ping(); err != nil {
		_ = d.Close()
		return nil, err
	}
	p.extra[dbName] = d
	return d, nil
}

// Forget drops a cached pool (after a tenant database is removed).
func (p *Pool) Forget(dbName string) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if d, ok := p.extra[dbName]; ok {
		_ = d.Close()
		delete(p.extra, dbName)
	}
}
