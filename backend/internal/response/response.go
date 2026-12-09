package response

import (
	"log"

	"github.com/gofiber/fiber/v2"
)

// Envelope is the single, uniform JSON contract for every endpoint.
// Spec: AGENT.md -> "Standard JSON Envelope".
type Envelope struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Data    interface{} `json:"data"`
	Meta    *Meta       `json:"meta,omitempty"`
	Error   *ErrorBody  `json:"error,omitempty"`
}

type Meta struct {
	Page       int `json:"page"`
	PerPage    int `json:"per_page"`
	Total      int `json:"total"`
	TotalPages int `json:"total_pages"`
}

type ErrorBody struct {
	Code    string            `json:"code"`
	Details map[string]string `json:"details,omitempty"`
}

func OK(c *fiber.Ctx, message string, data interface{}) error {
	if message == "" {
		message = "OK"
	}
	return c.JSON(Envelope{Success: true, Message: message, Data: data})
}

func OKPage(c *fiber.Ctx, message string, data interface{}, meta *Meta) error {
	if message == "" {
		message = "OK"
	}
	return c.JSON(Envelope{Success: true, Message: message, Data: data, Meta: meta})
}

func Created(c *fiber.Ctx, message string, data interface{}) error {
	if message == "" {
		message = "Created"
	}
	return c.Status(fiber.StatusCreated).JSON(Envelope{Success: true, Message: message, Data: data})
}

func Fail(c *fiber.Ctx, status int, code, message string) error {
	return c.Status(status).JSON(Envelope{
		Success: false,
		Message: message,
		Data:    nil,
		Error:   &ErrorBody{Code: code},
	})
}

func FailFields(c *fiber.Ctx, status int, code, message string, details map[string]string) error {
	return c.Status(status).JSON(Envelope{
		Success: false,
		Message: message,
		Data:    nil,
		Error:   &ErrorBody{Code: code, Details: details},
	})
}

func BadRequest(c *fiber.Ctx, message string) error {
	return Fail(c, fiber.StatusBadRequest, "bad_request", message)
}

func Unauthorized(c *fiber.Ctx, message string) error {
	if message == "" {
		message = "Sesi tidak valid. Silakan masuk kembali."
	}
	return Fail(c, fiber.StatusUnauthorized, "unauthorized", message)
}

func Forbidden(c *fiber.Ctx, message string) error {
	if message == "" {
		message = "Anda tidak memiliki hak akses untuk aksi ini."
	}
	return Fail(c, fiber.StatusForbidden, "forbidden", message)
}

func NotFound(c *fiber.Ctx, message string) error {
	if message == "" {
		message = "Data tidak ditemukan."
	}
	return Fail(c, fiber.StatusNotFound, "not_found", message)
}

func Conflict(c *fiber.Ctx, message string) error {
	return Fail(c, fiber.StatusConflict, "conflict", message)
}

func ServerError(c *fiber.Ctx, err error) error {
	msg := "Terjadi kesalahan pada server."
	if err != nil {
		log.Printf("server error %s %s: %v", c.Method(), c.Path(), err) // detail stays in server log
	}
	return Fail(c, fiber.StatusInternalServerError, "internal_error", msg)
}
