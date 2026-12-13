"use strict";

const express = require("express");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const authenticate = require("../middleware/authMiddleware");
const auth = require("../controllers/authController");

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please try again in 15 minutes." }
});
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
  next();
};

router.post("/register", authLimiter, [
  body("name").trim().isLength({ min: 2, max: 100 }),
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("password").isStrongPassword({ minLength: 10, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 }),
  body("phone").optional().trim().isLength({ max: 32 }),
  validate
], auth.register);
router.post("/login", authLimiter, [
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("password").isString().isLength({ min: 1, max: 128 }),
  validate
], auth.login);
router.get("/profile", authenticate, auth.profile);
router.post("/logout", authenticate, auth.logout);

module.exports = router;
