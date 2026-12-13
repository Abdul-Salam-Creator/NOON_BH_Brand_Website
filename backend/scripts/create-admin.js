"use strict";

require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");

async function main() {
  if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) {
    throw new Error("Set MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env first.");
  }
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, Number(process.env.BCRYPT_ROUNDS) || 12);
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { name: process.env.ADMIN_NAME, passwordHash, role: "admin" }, $setOnInsert: { email } },
    { upsert: true, new: true, runValidators: true }
  );
  console.log(`Administrator ready: ${user.email}`);
}

main().catch((error) => {
  console.error("Could not create administrator:", error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
});
