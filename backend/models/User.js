"use strict";

const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  recipient: { type: String, trim: true, maxlength: 120 },
  line1: { type: String, trim: true, maxlength: 200 },
  line2: { type: String, trim: true, maxlength: 200 },
  city: { type: String, trim: true, maxlength: 100 },
  region: { type: String, trim: true, maxlength: 100 },
  postalCode: { type: String, trim: true, maxlength: 24 },
  country: { type: String, trim: true, maxlength: 100 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  phone: { type: String, trim: true, maxlength: 32, default: "" },
  role: { type: String, enum: ["customer", "admin"], default: "customer", required: true },
  shippingAddress: { type: addressSchema, default: undefined }
}, { timestamps: { createdAt: true, updatedAt: true }, versionKey: false });

module.exports = mongoose.model("User", userSchema);
