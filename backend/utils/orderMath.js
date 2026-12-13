"use strict";

function priceToThousandths(price) {
  const value = Number(price);
  if (!Number.isFinite(value) || value < 0) throw new TypeError("Product price must be a non-negative number.");
  return Math.round(value * 1000);
}

function calculateOrderLines(requestedItems, productsById) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 50) {
    const error = new Error("Add between 1 and 50 products to your order.");
    error.statusCode = 400;
    throw error;
  }

  let totalThousandths = 0;
  const lines = requestedItems.map((item) => {
    const productId = String(item.productId || item.product || "");
    const product = productsById.get(productId);
    const quantity = Number(item.quantity);
    if (!product) {
      const error = new Error("A product in your bag is no longer available.");
      error.statusCode = 409;
      throw error;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      const error = new Error("Each product quantity must be between 1 and 10.");
      error.statusCode = 400;
      throw error;
    }
    const size = String(item.size || "");
    const colour = String(item.colour || item.color || "");
    if ((size && !product.sizes.includes(size)) || (colour && !product.colours.includes(colour))) {
      const error = new Error(`The selected options for ${product.name} are no longer available.`);
      error.statusCode = 409;
      throw error;
    }

    totalThousandths += priceToThousandths(product.price) * quantity;
    return {
      productId: product._id,
      name: product.name,
      SKU: product.SKU,
      image: product.images[0] || "",
      price: product.price,
      quantity,
      size,
      colour
    };
  });

  return { lines, totalAmount: totalThousandths / 1000 };
}

module.exports = { priceToThousandths, calculateOrderLines };
