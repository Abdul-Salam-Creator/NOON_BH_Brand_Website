"use strict";

const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

async function populatedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate("items.product").lean();
  if (!cart) return { items: [] };
  const items = cart.items.filter((item) => item.product).map((item) => ({
    product: item.product,
    quantity: item.quantity,
    size: item.size,
    colour: item.colour
  }));
  return { items };
}

const getCart = asyncHandler(async (req, res) => {
  res.json({ cart: await populatedCart(req.user._id) });
});

const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity, size = "", colour = "" } = req.body;
  const product = await Product.findById(productId).lean();
  if (!product) return res.status(404).json({ error: "Product not found." });
  if ((size && !product.sizes.includes(size)) || (colour && !product.colours.includes(colour))) {
    return res.status(400).json({ error: "Choose an available size and colour." });
  }

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id }, $set: { updatedAt: new Date() } },
    { upsert: true, new: true }
  );
  const match = cart.items.find((item) =>
    item.product.toString() === product._id.toString() && item.size === size && item.colour === colour
  );
  if (product.stock < quantity || (match && product.stock < match.quantity + quantity)) {
    return res.status(409).json({ error: "There is not enough stock for that quantity." });
  }
  if (match) {
    if (match.quantity + quantity > 10) return res.status(400).json({ error: "A cart line cannot exceed 10 items." });
    match.quantity += quantity;
  } else {
    cart.items.push({ product: product._id, quantity, size, colour });
  }
  await cart.save();
  res.status(200).json({ cart: await populatedCart(req.user._id) });
});

const replaceCart = asyncHandler(async (req, res) => {
  const requestedItems = req.body.items;
  const ids = [...new Set(requestedItems.map((item) => item.productId))];
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const productsById = new Map(products.map((product) => [product._id.toString(), product]));
  const requestedPerProduct = new Map();

  for (const item of requestedItems) {
    const product = productsById.get(item.productId);
    if (!product) return res.status(409).json({ error: "A product in your bag is no longer available." });
    const totalRequested = (requestedPerProduct.get(item.productId) || 0) + item.quantity;
    requestedPerProduct.set(item.productId, totalRequested);
    if (totalRequested > product.stock) return res.status(409).json({ error: `There is not enough stock for ${product.name}.` });
    if ((item.size && !product.sizes.includes(item.size)) || (item.colour && !product.colours.includes(item.colour))) {
      return res.status(409).json({ error: `The selected options for ${product.name} are no longer available.` });
    }
  }

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    {
      $set: {
        items: requestedItems.map((item) => ({
          product: item.productId,
          quantity: item.quantity,
          size: item.size || "",
          colour: item.colour || ""
        }))
      },
      $setOnInsert: { user: req.user._id }
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json({ cart: await populatedCart(cart.user) });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const productId = new mongoose.Types.ObjectId(req.params.productId);
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ error: "Shopping cart not found." });
  const item = cart.items.find((entry) => entry.product.equals(productId) &&
    entry.size === (req.body.size || "") && entry.colour === (req.body.colour || ""));
  if (!item) return res.status(404).json({ error: "Cart item not found." });
  const product = await Product.findById(productId).select("stock").lean();
  if (!product || product.stock < req.body.quantity) return res.status(409).json({ error: "There is not enough stock for that quantity." });
  item.quantity = req.body.quantity;
  await cart.save();
  res.json({ cart: await populatedCart(req.user._id) });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.json({ cart: { items: [] } });
  cart.items = cart.items.filter((item) => !(
    item.product.equals(req.params.productId) &&
    item.size === (req.query.size || "") &&
    item.colour === (req.query.colour || "")
  ));
  await cart.save();
  res.json({ cart: await populatedCart(req.user._id) });
});

module.exports = { getCart, addCartItem, replaceCart, updateCartItem, removeCartItem };
