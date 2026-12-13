"use strict";

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("./asyncHandler");

const authenticate = asyncHandler(async (req, res, next) => {
  const cookieToken = req.cookies && req.cookies.noon_session;
  const authorization = req.get("authorization") || "";
  const bearerToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const token = cookieToken || bearerToken;

  if (!token) {
    const error = new Error("Please sign in to continue.");
    error.statusCode = 401;
    throw error;
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    const error = new Error("Your session has expired. Please sign in again.");
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(payload.sub).select("name email role phone shippingAddress");
  if (!user) {
    const error = new Error("Your account is no longer available.");
    error.statusCode = 401;
    throw error;
  }

  req.user = user;
  next();
});

module.exports = authenticate;
