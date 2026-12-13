"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000
});

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    shippingAddress: user.shippingAddress || null
  };
}

function issueSession(user, res) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
  res.cookie("noon_session", token, cookieOptions());
}

async function register(req, res) {
  const email = req.body.email.toLowerCase();
  const existing = await User.findOne({ email }).select("_id");
  if (existing) return res.status(409).json({ error: "An account with this email already exists." });

  const passwordHash = await bcrypt.hash(req.body.password, Number(process.env.BCRYPT_ROUNDS) || 12);
  const user = await User.create({
    name: req.body.name,
    email,
    passwordHash,
    phone: req.body.phone || "",
    role: "customer"
  });
  issueSession(user, res);
  res.status(201).json({ user: publicUser(user) });
}

async function login(req, res) {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+passwordHash");
  const valid = user && await bcrypt.compare(req.body.password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Email or password is incorrect." });
  issueSession(user, res);
  res.json({ user: publicUser(user) });
}

function profile(req, res) {
  res.json({ user: publicUser(req.user) });
}

function logout(_req, res) {
  res.clearCookie("noon_session", { ...cookieOptions(), maxAge: undefined });
  res.status(204).end();
}

module.exports = { register, login, profile, logout };
