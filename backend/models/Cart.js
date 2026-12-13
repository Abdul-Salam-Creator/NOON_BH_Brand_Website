"use strict";

const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  quantity: { type: Number, required: true, min: 1, max: 10, validate: Number.isInteger },
  size: { type: String, trim: true, maxlength: 24, default: "" },
  colour: { type: String, trim: true, maxlength: 40, default: "" }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  items: { type: [cartItemSchema], default: [] }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model("Cart", cartSchema);
