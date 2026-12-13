"use strict";

require("dotenv").config();

const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const connectDatabase = require("./config/db");
const { uploadDirectory } = require("./middleware/uploadMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
const port = Number(process.env.PORT) || 5000;
const frontendDirectory = path.resolve(__dirname, "..", "frontend");
const allowedOrigins = new Set((process.env.CORS_ORIGINS || "http://localhost:5000,http://127.0.0.1:5000")
  .split(",").map((origin) => origin.trim()).filter(Boolean));

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to at least 32 characters. Generate a unique secret before starting.");
}
if ((process.env.PAYMENT_PROVIDER || "none") !== "none") {
  throw new Error("No payment-provider adapter is installed. Set PAYMENT_PROVIDER=none until a verified provider is integrated.");
}

app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "https:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === "production" ? [] : null
    }
  },
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    const error = new Error("This website origin is not allowed by CORS.");
    error.statusCode = 403;
    return callback(error);
  }
}));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(cookieParser());
app.use("/uploads", express.static(uploadDirectory, {
  fallthrough: false,
  immutable: true,
  maxAge: process.env.NODE_ENV === "production" ? "7d" : 0,
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
  }
}));
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again shortly." }
}));

app.get("/api/health", (_req, res) => {
  const ready = require("mongoose").connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "database_unavailable" });
});
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use(express.static(frontendDirectory, { index: "index.html", maxAge: process.env.NODE_ENV === "production" ? "1h" : 0 }));
app.use(notFound);
app.use(errorHandler);

let server;

async function start() {
  await connectDatabase();
  server = app.listen(port, "0.0.0.0", () => {
    console.log(`NOON_BH is ready at http://localhost:${port}`);
  });
}

async function shutdown(signal) {
  console.log(`${signal} received; closing server.`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await require("mongoose").disconnect();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch((error) => {
  console.error("Could not start NOON_BH:", error.message);
  process.exit(1);
});

module.exports = app;
