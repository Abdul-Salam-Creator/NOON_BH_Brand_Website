"use strict";

const express = require("express");
const { body, query, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const { createAppointment, getAvailability, listAppointments } = require("../controllers/appointmentController");

const router = express.Router();
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many booking requests. Please try again later." }
});
function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
  next();
}

router.get("/availability", [query("date").matches(/^\d{4}-\d{2}-\d{2}$/), validate], getAvailability);
router.post("/", bookingLimiter, [
  body("name").trim().isLength({ min: 2, max: 100 }),
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("phone").trim().isLength({ min: 6, max: 30 }),
  body("service").isIn(["Personal styling", "Collection viewing", "Custom order consultation"]),
  body("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  body("time").matches(/^\d{2}:\d{2}$/),
  body("notes").optional().trim().isLength({ max: 1000 }),
  body("website").optional().isString().isLength({ max: 200 }),
  validate
], createAppointment);
router.get("/", authenticate, requireAdmin, [query("date").optional().matches(/^\d{4}-\d{2}-\d{2}$/), validate], listAppointments);

module.exports = router;
