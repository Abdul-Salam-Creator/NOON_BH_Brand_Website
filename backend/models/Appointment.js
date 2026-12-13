"use strict";

const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  service: { type: String, required: true, enum: ["Personal styling", "Collection viewing", "Custom order consultation"] },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  time: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  notes: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["requested", "confirmed", "cancelled"], default: "requested" }
}, { timestamps: true, versionKey: false });

appointmentSchema.index({ date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
