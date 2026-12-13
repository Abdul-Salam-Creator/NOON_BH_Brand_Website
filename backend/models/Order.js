"use strict";

const mongoose = require("mongoose");

const orderProductSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true, trim: true },
  SKU: { type: String, required: true, trim: true },
  image: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  size: { type: String, default: "" },
  colour: { type: String, default: "" }
}, { _id: false });

const addressSchema = new mongoose.Schema({
  recipient: { type: String, required: true, trim: true, maxlength: 120 },
  line1: { type: String, required: true, trim: true, maxlength: 200 },
  line2: { type: String, trim: true, maxlength: 200, default: "" },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  region: { type: String, trim: true, maxlength: 100, default: "" },
  postalCode: { type: String, trim: true, maxlength: 24, default: "" },
  country: { type: String, required: true, trim: true, maxlength: 100 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  products: { type: [orderProductSchema], required: true, validate: [(items) => items.length > 0, "An order must contain at least one product."] },
  totalAmount: { type: Number, required: true, min: 0 },
  shippingAddress: { type: addressSchema, required: true },
  paymentMethod: { type: String, enum: ["cod", "online"], required: true },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  orderStatus: { type: String, enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"], default: "pending" },
  paymentProviderReference: { type: String, trim: true, default: "" }
}, { timestamps: { createdAt: true, updatedAt: true }, versionKey: false });

orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
