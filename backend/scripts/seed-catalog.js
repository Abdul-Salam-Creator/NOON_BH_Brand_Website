"use strict";

require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const catalogue = [
  ["Azure Embroidered Jalabiya", "A jewel-toned embroidered jalabiya with fluid heritage detailing.", 96, "Omani Jalabiyas", "NOON-REEL-001", ["S", "M", "L", "XL"], ["Azure", "Sand"], "/uploads/products/reel-01.jpg"],
  ["Amethyst Floral Jalabiya", "Ivory floral tailoring with rich amethyst embroidery.", 98, "Omani Jalabiyas", "NOON-REEL-002", ["S", "M", "L", "XL"], ["Ivory", "Amethyst"], "/uploads/products/reel-02.jpg"],
  ["Rose Ikat Kaftan", "A vivid rose and sapphire kaftan with geometric detailing.", 104, "Special Occasion Wear", "NOON-REEL-003", ["S", "M", "L", "XL"], ["Rose", "Sapphire"], "/uploads/products/reel-03.jpg"],
  ["Turquoise Artisan Dress", "Turquoise occasion tailoring with coral and gold motifs.", 108, "Special Occasion Wear", "NOON-REEL-004", ["S", "M", "L", "XL"], ["Turquoise", "Coral"], "/uploads/products/reel-04.jpg"],
  ["Pearl Floral Dress", "A soft pearl ground with colorful floral embroidery.", 94, "Omani Jalabiyas", "NOON-REEL-005", ["S", "M", "L", "XL"], ["Pearl", "Floral"], "/uploads/products/reel-05.jpg"],
  ["Rose Crystal Kaftan", "A luminous rose kaftan with crystal-work accents.", 112, "Special Occasion Wear", "NOON-REEL-006", ["S", "M", "L", "XL"], ["Rose", "Gold"], "/uploads/products/reel-06.jpg"],
  ["Garden Smocked Jalabiya", "A colorful garden print with embroidered smocking.", 102, "Maghrebi Dresses", "NOON-REEL-007", ["S", "M", "L", "XL"], ["Garden Multi", "Rose"], "/uploads/products/reel-07.jpg"]
];

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required.");
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  for (const [name, description, price, category, SKU, sizes, colours, image] of catalogue) {
    await Product.updateOne(
      { SKU },
      { $setOnInsert: { name, description, price, category, SKU, sizes, colours, images: [image], stock: 20 } },
      { upsert: true }
    );
  }
  console.log(`Development catalogue ready (${catalogue.length} products). Existing SKUs were left unchanged.`);
}

main().catch((error) => {
  console.error("Could not seed the catalogue:", error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
});
