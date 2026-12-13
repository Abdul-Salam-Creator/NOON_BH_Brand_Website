"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

const editableFields = ["name", "description", "price", "category", "stock", "SKU"];
function pickEditableFields(body) {
  return editableFields.reduce((fields, key) => {
    if (body[key] !== undefined) fields[key] = body[key];
    return fields;
  }, {});
}

const parseArray = (value, fieldName) => {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") throw Object.assign(new Error(`${fieldName} must be an array.`), { statusCode: 400 });
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch {
    throw Object.assign(new Error(`${fieldName} must be a JSON array.`), { statusCode: 400 });
  }
};

function uploadedImagePaths(files) {
  return (files || []).map((file) => `/uploads/products/${path.basename(file.filename)}`);
}

async function removeUploadedFiles(files) {
  await Promise.all((files || []).map((file) => fs.unlink(file.path).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  })));
}

const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.q) {
    const term = String(req.query.q).trim().slice(0, 100);
    filter.$text = { $search: term };
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(req.query.q ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter)
  ]);
  res.json({ products, page, limit, total });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

const createProduct = asyncHandler(async (req, res) => {
  try {
    const images = parseArray(req.body.images, "images") || [];
    const product = await Product.create({
      ...pickEditableFields(req.body),
      images: images.concat(uploadedImagePaths(req.files)),
      sizes: parseArray(req.body.sizes, "sizes") || [],
      colours: parseArray(req.body.colours, "colours") || []
    });
    res.status(201).json({ product });
  } catch (error) {
    await removeUploadedFiles(req.files);
    throw error;
  }
});

const updateProduct = asyncHandler(async (req, res) => {
  try {
    const update = pickEditableFields(req.body);
    ["images", "sizes", "colours"].forEach((field) => {
      const parsed = parseArray(req.body[field], field);
      if (parsed !== undefined) update[field] = parsed;
    });
    if (req.files && req.files.length) {
      update.images = (update.images || []).concat(uploadedImagePaths(req.files));
    }
    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      new: true, runValidators: true, context: "query"
    });
    if (!product) {
      await removeUploadedFiles(req.files);
      return res.status(404).json({ error: "Product not found." });
    }
    res.json({ product });
  } catch (error) {
    await removeUploadedFiles(req.files);
    throw error;
  }
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.status(204).end();
});

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct, removeUploadedFiles };
