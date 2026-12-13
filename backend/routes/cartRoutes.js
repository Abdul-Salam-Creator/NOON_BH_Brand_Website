"use strict";

const express = require("express");
const { body, param, validationResult } = require("express-validator");
const authenticate = require("../middleware/authMiddleware");
const cart = require("../controllers/cartController");

const router = express.Router();
router.use(authenticate);
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
  next();
};

router.get("/", cart.getCart);
router.post("/items", [
  body("productId").isMongoId(),
  body("quantity").isInt({ min: 1, max: 10 }).toInt(),
  body("size").optional().isString().trim().isLength({ max: 24 }),
  body("colour").optional().isString().trim().isLength({ max: 40 }),
  validate
], cart.addCartItem);
router.put("/", [
  body("items").isArray({ max: 50 }),
  body("items.*.productId").isMongoId(),
  body("items.*.quantity").isInt({ min: 1, max: 10 }).toInt(),
  body("items.*.size").optional().isString().trim().isLength({ max: 24 }),
  body("items.*.colour").optional().isString().trim().isLength({ max: 40 }),
  validate
], cart.replaceCart);
router.patch("/items/:productId", [
  param("productId").isMongoId(),
  body("quantity").isInt({ min: 1, max: 10 }).toInt(),
  body("size").optional().isString().trim().isLength({ max: 24 }),
  body("colour").optional().isString().trim().isLength({ max: 40 }),
  validate
], cart.updateCartItem);
router.delete("/items/:productId", param("productId").isMongoId(), validate, cart.removeCartItem);

module.exports = router;
