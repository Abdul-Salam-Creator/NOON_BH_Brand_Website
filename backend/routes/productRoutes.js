"use strict";

const express = require("express");
const { body, param, query, validationResult } = require("express-validator");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const { uploadProductImages, validateImageContents } = require("../middleware/uploadMiddleware");
const { removeUploadedFiles } = require("../controllers/productController");
const products = require("../controllers/productController");
const Product = require("../models/Product");

const router = express.Router();
const validate = async (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    await removeUploadedFiles(req.files);
    return res.status(400).json({ error: "Request validation failed.", details: result.array() });
  }
  next();
};

const productFields = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("description").trim().isLength({ min: 10, max: 5000 }),
  body("price").isFloat({ gt: 0, max: 100000 }).custom((value) => Math.abs(Number(value) * 1000 - Math.round(Number(value) * 1000)) < 0.000001),
  body("category").isIn(Product.categories),
  body("SKU").trim().isLength({ min: 2, max: 64 }),
  body("stock").isInt({ min: 0, max: 100000 }),
  body("images").optional().custom((value) => {
    if (!Array.isArray(value)) return typeof value === "string";
    return value.every((image) => typeof image === "string" &&
      (/^https:\/\//i.test(image) || image.startsWith("/uploads/products/")));
  })
];

router.get("/", [
  query("q").optional().isString().trim().isLength({ max: 100 }),
  query("category").optional().isIn(Product.categories),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  validate
], products.listProducts);
router.get("/:id", param("id").isMongoId(), validate, products.getProduct);
router.post("/", authenticate, requireAdmin, uploadProductImages, validateImageContents, productFields, validate, products.createProduct);
router.put("/:id", authenticate, requireAdmin, uploadProductImages, validateImageContents,
  param("id").isMongoId(),
  body().custom((_value, { req }) => {
    if (!Object.keys(req.body).length && !(req.files && req.files.length)) throw new Error("Provide at least one product field to update.");
    return true;
  }),
  productFields.map((rule) => rule.optional({ values: "undefined" })),
  validate, products.updateProduct);
router.delete("/:id", authenticate, requireAdmin, param("id").isMongoId(), validate, products.deleteProduct);

module.exports = router;
