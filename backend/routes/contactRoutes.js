"use strict";

const express = require("express");
const { body, query, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const { createContact, listContacts } = require("../controllers/contactController");

const router = express.Router();
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many enquiries. Please try again later." }
});
router.post("/", contactLimiter, [
  body("name").trim().isLength({ min: 2, max: 100 }),
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("message").trim().isLength({ min: 10, max: 3000 }),
  body("website").optional().isString().isLength({ max: 200 }),
  (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
    next();
  }
], createContact);
router.get("/", authenticate, requireAdmin, [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
    next();
  }
], listContacts);

module.exports = router;
