package main

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"backend/internal/response"
)

func registerAddress(r fiber.Router, db *sqlx.DB) {
	// mirrors data-address.php getAllCity()
	r.Get("/address/cities", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT * FROM kabupaten ORDER BY nama ASC")
		return response.OK(c, "OK", rows)
	})
	r.Get("/address/provinces", func(c *fiber.Ctx) error {
		rows := queryRows(db, "SELECT * FROM provinsi ORDER BY nama ASC")
		return response.OK(c, "OK", rows)
	})
	r.Get("/address/districts", func(c *fiber.Ctx) error {
		idKab := c.Query("id_kab")
		if idKab == "" {
			rows := queryRows(db, "SELECT * FROM kecamatan ORDER BY nama ASC")
			return response.OK(c, "OK", rows)
		}
		rows := queryRows(db, "SELECT * FROM kecamatan WHERE id_kab=? ORDER BY nama ASC", idKab)
		return response.OK(c, "OK", rows)
	})
	r.Get("/address/villages", func(c *fiber.Ctx) error {
		idKec := c.Query("id_kec")
		if idKec == "" {
			return response.BadRequest(c, "Parameter id_kec wajib diisi.")
		}
		rows := queryRows(db, "SELECT * FROM kelurahan WHERE id_kec=? ORDER BY nama ASC", idKec)
		return response.OK(c, "OK", rows)
	})
}
