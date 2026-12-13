"use strict";

const express = require("express");
const { body, param, validationResult } = require("express-validator");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const orders = require("../controllers/orderController");

const router = express.Router();
router.use(authenticate);
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ error: "Request validation failed.", details: result.array() });
  next();
};
const allowedOrderStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

router.post("/", [
  body("paymentMethod").optional().isIn(["cod", "online"]),
  body("items").optional().isArray({ min: 1, max: 50 }),
  body("items.*.productId").if(body("items").exists()).isMongoId(),
  body("items.*.quantity").if(body("items").exists()).isInt({ min: 1, max: 10 }).toInt(),
  body("items.*.size").optional().isString().trim().isLength({ max: 24 }),
  body("items.*.colour").optional().isString().trim().isLength({ max: 40 }),
  body("shippingAddress").optional().isObject(),
  validate
], orders.createOrder);
router.get("/mine", orders.listMyOrders);
router.get("/mine/:id", param("id").isMongoId(), validate, orders.getMyOrder);
router.get("/", requireAdmin, orders.listOrders);
router.patch("/:id/status", requireAdmin, [
  param("id").isMongoId(),
  body("orderStatus").optional().isIn(allowedOrderStatuses),
  body("paymentStatus").optional().isIn(["pending", "paid", "failed", "refunded"]),
  body().custom((_value, { req }) => {
    if (!req.body.orderStatus && !req.body.paymentStatus) throw new Error("Provide an orderStatus or paymentStatus.");
    return true;
  }),
  validate
], orders.updateOrderStatus);

module.exports = router;
