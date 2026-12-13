"use strict";

const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 }
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });

module.exports = mongoose.model("Contact", contactSchema);
