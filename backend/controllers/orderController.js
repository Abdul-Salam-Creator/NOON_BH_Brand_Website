"use strict";

const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const { calculateOrderLines } = require("../utils/orderMath");
const asyncHandler = require("../middleware/asyncHandler");

function isTransactionUnavailable(error) {
  return /Transaction numbers are only allowed|replica set|mongos/i.test(error.message || "");
}

function normalizeAddress(input) {
  if (!input || typeof input !== "object") return null;
  const address = {
    recipient: input.recipient || "",
    line1: input.line1 || "",
    line2: input.line2 || "",
    city: input.city || "",
    region: input.region || "",
    postalCode: input.postalCode || "",
    country: input.country || ""
  };
  if (!address.recipient || !address.line1 || !address.city || !address.country) return null;
  return address;
}

const createOrder = asyncHandler(async (req, res) => {
  const paymentMethod = req.body.paymentMethod || "cod";
  if (paymentMethod !== "cod") {
    return res.status(503).json({
      error: "Online payment is not available until a payment provider is configured. No payment has been taken."
    });
  }
  if (process.env.ENABLE_COD === "false") {
    return res.status(503).json({ error: "Cash on delivery is currently unavailable." });
  }

  const session = await mongoose.startSession();
  let createdOrder;
  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      const requestedItems = req.body.items || (cart && cart.items.map((item) => ({
        productId: item.product,
        quantity: item.quantity,
        size: item.size,
        colour: item.colour
      })));
      const distinctIds = [...new Set((requestedItems || []).map((item) => String(item.productId || item.product || "")))];
      const products = await Product.find({ _id: { $in: distinctIds } }).session(session);
      const productsById = new Map(products.map((product) => [product._id.toString(), product]));
      const { lines, totalAmount } = calculateOrderLines(requestedItems, productsById);
      const address = normalizeAddress(req.body.shippingAddress) || normalizeAddress(req.user.shippingAddress);
      if (!address) {
        const error = new Error("Provide a complete shipping address before placing your order.");
        error.statusCode = 400;
        throw error;
      }

      for (const line of lines) {
        const inventoryUpdate = await Product.updateOne(
          { _id: line.productId, stock: { $gte: line.quantity } },
          { $inc: { stock: -line.quantity } },
          { session }
        );
        if (inventoryUpdate.modifiedCount !== 1) {
          const error = new Error(`Not enough stock is available for ${line.name}.`);
          error.statusCode = 409;
          throw error;
        }
      }

      const [order] = await Order.create([{
        userId: req.user._id,
        products: lines,
        totalAmount,
        shippingAddress: address,
        paymentMethod,
        paymentStatus: "pending",
        orderStatus: "pending"
      }], { session });
      createdOrder = order;
      if (cart) {
        cart.items = [];
        await cart.save({ session });
      }
    });
  } catch (error) {
    if (isTransactionUnavailable(error)) {
      const unavailable = new Error("Order placement requires MongoDB Atlas or a local MongoDB replica set so inventory updates are atomic.");
      unavailable.statusCode = 503;
      throw unavailable;
    }
    throw error;
  } finally {
    await session.endSession();
  }

  res.status(201).json({ order: createdOrder });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ orders });
});

const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id }).lean();
  if (!order) return res.status(404).json({ error: "Order not found." });
  res.json({ order });
});

const listOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const [orders, total] = await Promise.all([
    Order.find().populate("userId", "name email phone").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments()
  ]);
  res.json({ orders, page, limit, total });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const session = await mongoose.startSession();
  let updatedOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id).session(session);
      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }
      if (paymentStatus === "paid" && order.paymentMethod !== "cod") {
        const error = new Error("Online orders can only be marked paid by a verified payment-provider webhook.");
        error.statusCode = 409;
        throw error;
      }
      if (orderStatus === "cancelled" && (order.paymentStatus === "paid" || paymentStatus === "paid")) {
        const error = new Error("A paid order cannot be cancelled until a refund workflow is configured.");
        error.statusCode = 409;
        throw error;
      }
      if (order.orderStatus === "cancelled" ||
        (order.orderStatus === "delivered" && orderStatus && orderStatus !== "delivered")) {
        const error = new Error("Delivered or cancelled orders cannot be changed.");
        error.statusCode = 409;
        throw error;
      }
      if (orderStatus === "cancelled") {
        for (const line of order.products) {
          await Product.updateOne({ _id: line.productId }, { $inc: { stock: line.quantity } }, { session });
        }
      }
      if (orderStatus) order.orderStatus = orderStatus;
      if (paymentStatus) order.paymentStatus = paymentStatus;
      updatedOrder = await order.save({ session });
    });
  } catch (error) {
    if (isTransactionUnavailable(error)) {
      const unavailable = new Error("Order updates require MongoDB Atlas or a local MongoDB replica set.");
      unavailable.statusCode = 503;
      throw unavailable;
    }
    throw error;
  } finally {
    await session.endSession();
  }
  res.json({ order: updatedOrder });
});

const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const [customers, total] = await Promise.all([
    User.find({ role: "customer" }).select("name email phone createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments({ role: "customer" })
  ]);
  res.json({ customers, page, limit, total });
});

const getDashboard = asyncHandler(async (_req, res) => {
  const [products, totalOrders, totalCustomers, sales, lowStock, orderStatuses] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } }
    ]),
    Product.find({ stock: { $lte: 5 } }).select("name SKU stock").sort({ stock: 1 }).limit(50).lean(),
    Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }])
  ]);
  res.json({
    products,
    orders: totalOrders,
    customers: totalCustomers,
    sales: { paidOrderCount: sales[0] ? sales[0].count : 0, totalAmount: sales[0] ? sales[0].total : 0 },
    lowStock,
    orderStatuses
  });
});

module.exports = { createOrder, listMyOrders, getMyOrder, listOrders, updateOrderStatus, listCustomers, getDashboard };
