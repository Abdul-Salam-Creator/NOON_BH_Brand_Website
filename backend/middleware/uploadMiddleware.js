"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");

const uploadDirectory = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads", "products"));
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"]
]);

const uploadProductImages = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => callback(null, `${crypto.randomUUID()}${allowedTypes.get(file.mimetype) || ".bin"}`)
  }),
  limits: { fileSize: Number(process.env.MAX_UPLOAD_BYTES) || 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Only JPEG, PNG, and WebP product images are accepted.");
      error.statusCode = 415;
      return callback(error);
    }
    callback(null, true);
  }
}).array("images", 8);

async function validateImageContents(req, res, next) {
  const signatures = {
    "image/jpeg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    "image/png": (buffer) => buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "image/webp": (buffer) => buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
  };

  try {
    for (const file of req.files || []) {
      const handle = await fsp.open(file.path, "r");
      const header = Buffer.alloc(12);
      let bytesRead;
      try {
        ({ bytesRead } = await handle.read(header, 0, header.length, 0));
      } finally {
        await handle.close();
      }
      const verify = signatures[file.mimetype];
      if (!verify || !verify(header.subarray(0, bytesRead))) {
        const error = new Error("An uploaded file does not match its declared JPEG, PNG, or WebP image type.");
        error.statusCode = 415;
        throw error;
      }
    }
    next();
  } catch (error) {
    await Promise.all((req.files || []).map((file) => fsp.unlink(file.path).catch((unlinkError) => {
      if (unlinkError.code !== "ENOENT") throw unlinkError;
    })));
    next(error);
  }
}

module.exports = { uploadDirectory, uploadProductImages, validateImageContents };
