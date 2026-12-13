"use strict";

const express = require("express");
const { query, validationResult } = require("express-validator");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const { getDashboard, listCustomers } = require("../controllers/orderController");

const router = express.Router();
router.use(authenticate, requireAdmin);
router.get("/dashboard", getDashboard);
router.get("/customers", [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
    next();
  }
], listCustomers);

module.exports = router;
