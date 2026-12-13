"use strict";

const mongoose = require("mongoose");

const categories = [
  "Omani Jalabiyas",
  "Maghrebi Dresses",
  "Embroidered Shawls",
  "Traditional Bukhoor",
  "Special Occasion Wear"
];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  price: {
    type: Number,
    required: true,
    min: 0.001,
    max: 100000,
    validate: {
      validator: (price) => Math.abs(price * 1000 - Math.round(price * 1000)) < 0.000001,
      message: "Prices must use no more than three decimal places."
    }
  },
  category: { type: String, required: true, enum: categories },
  images: {
    type: [{
      type: String,
      trim: true,
      maxlength: 500,
      validate: (image) => /^https:\/\//i.test(image) || image.startsWith("/uploads/products/")
    }],
    default: [],
    validate: [(images) => images.length >= 1 && images.length <= 8, "A product must have 1 to 8 images."]
  },
  sizes: { type: [{ type: String, trim: true, maxlength: 24 }], default: [] },
  colours: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
  stock: { type: Number, required: true, min: 0, max: 100000, validate: Number.isInteger },
  SKU: { type: String, required: true, unique: true, trim: true, uppercase: true, minlength: 2, maxlength: 64 }
}, { timestamps: { createdAt: true, updatedAt: true }, versionKey: false });

productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ name: "text", description: "text", SKU: "text" });

module.exports = mongoose.model("Product", productSchema);
module.exports.categories = categories;
