"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateOrderLines, priceToThousandths } = require("../utils/orderMath");

const product = {
  _id: "product-1",
  name: "Safa Jalabiya",
  SKU: "NOON-JAL-SAF-001",
  price: 68.125,
  images: ["/uploads/products/safa.webp"],
  sizes: ["S", "M"],
  colours: ["Ivory", "Sand"]
};

test("order totals use the catalogue price, not a price sent by the browser", () => {
  const result = calculateOrderLines(
    [{ productId: "product-1", quantity: 2, price: 0.001 }],
    new Map([["product-1", product]])
  );
  assert.equal(result.totalAmount, 136.25);
  assert.equal(result.lines[0].price, product.price);
  assert.equal(result.lines[0].image, product.images[0]);
});

test("order lines retain selected variants and use three-decimal BHD arithmetic", () => {
  const result = calculateOrderLines(
    [{ productId: "product-1", quantity: 1, size: "M", colour: "Sand" }],
    new Map([["product-1", product]])
  );
  assert.equal(result.totalAmount, 68.125);
  assert.equal(result.lines[0].size, "M");
  assert.equal(result.lines[0].colour, "Sand");
  assert.equal(priceToThousandths(0.001), 1);
});

test("unknown products, invalid quantities and unavailable variants are rejected", () => {
  assert.throws(() => calculateOrderLines([{ productId: "missing", quantity: 1 }], new Map()), /no longer available/);
  assert.throws(() => calculateOrderLines([{ productId: "product-1", quantity: 11 }], new Map([["product-1", product]])), /between 1 and 10/);
  assert.throws(() => calculateOrderLines([{ productId: "product-1", quantity: 1, size: "XXL" }], new Map([["product-1", product]])), /options.*no longer available/);
});

test("empty or oversized orders are rejected", () => {
  assert.throws(() => calculateOrderLines([], new Map()), /between 1 and 50/);
  assert.throws(() => calculateOrderLines(Array(51).fill({ productId: "product-1", quantity: 1 }), new Map()), /between 1 and 50/);
});
