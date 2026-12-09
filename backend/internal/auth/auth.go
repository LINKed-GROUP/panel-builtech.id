package auth

import (
	"crypto/md5"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// Legacy compatibility: panel_builtech stores users.password as a bare
// 32-character MD5 hex digest (verified against the live db_cpKonstruksi:
// 32 chars, matches ^[0-9a-f]{32}$). We must keep verifying that format or
// every existing operator is locked out. AGENTS.md forbids breaking
// password/data compatibility.
//
// New/updated passwords are stored as `sha256$<hex>` and the legacy MD5
// value is verified transparently, then re-hashed on successful login
// (upgrade-on-login) so the table converges without a forced reset.

const sha256Prefix = "sha256$"

func MD5Hex(s string) string {
	sum := md5.Sum([]byte(s))
	return hex.EncodeToString(sum[:])
}

func SHA256Hex(s string) string {
	sum := sha256.Sum256([]byte(s))
	return sha256Prefix + hex.EncodeToString(sum[:])
}

// VerifyPassword checks a plaintext password against a stored digest,
// supporting both the legacy bare-MD5 and the new sha256$ format.
// Returns (ok, needsRehash).
func VerifyPassword(stored, plaintext string) (bool, bool) {
	stored = strings.TrimSpace(stored)
	if stored == "" {
		return false, false
	}
	if strings.HasPrefix(stored, sha256Prefix) {
		expect := SHA256Hex(plaintext)
		ok := subtle.ConstantTimeCompare([]byte(expect), []byte(stored)) == 1
		return ok, false
	}
	// bcrypt (legacy PHP password_hash) - verified and upgraded to sha256$.
	if strings.HasPrefix(stored, "$2") {
		if bcrypt.CompareHashAndPassword([]byte(stored), []byte(plaintext)) == nil {
			return true, true
		}
		return false, false
	}
	// Legacy bare MD5 (case-insensitive hex).
	got := MD5Hex(plaintext)
	ok := subtle.ConstantTimeCompare([]byte(got), []byte(strings.ToLower(stored))) == 1
	return ok, ok
}

// ---------------------------------------------------------------- JWT

type Claims struct {
	UserID int    `json:"uid"`
	Level  string `json:"lvl"`
	Name   string `json:"nm"`
	jwt.RegisteredClaims
}

type Manager struct {
	secret []byte
	ttl    time.Duration
}

func NewManager(secret string, ttlSeconds int) *Manager {
	return &Manager{secret: []byte(secret), ttl: time.Duration(ttlSeconds) * time.Second}
}

var ErrInvalidToken = errors.New("invalid token")

func (m *Manager) Issue(userID int, level, name string) (string, error) {
	now := time.Now()
	claims := Claims{
		UserID: userID,
		Level:  level,
		Name:   name,
		RegisteredClaims: jwt.RegisteredClaims{
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(m.ttl)),
			Issuer:    "panel.builtech.id",
		},
	}
	tok := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return tok.SignedString(m.secret)
}

func (m *Manager) Parse(tokenStr string) (*Claims, error) {
	tok, err := jwt.ParseWithClaims(tokenStr, &Claims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, ErrInvalidToken
		}
		return m.secret, nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := tok.Claims.(*Claims)
	if !ok || !tok.Valid {
		return nil, ErrInvalidToken
	}
	return claims, nil
}

func (m *Manager) TTL() time.Duration { return m.ttl }
