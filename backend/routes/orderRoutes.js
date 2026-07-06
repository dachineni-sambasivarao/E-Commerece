const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders - checkout: place a new order (any logged-in user)
// Expects: { items: [{ productId, quantity }], shippingAddress }
//
// Note: this uses simple atomic per-item updates rather than a multi-document
// transaction, so it works against a standalone MongoDB instance (no replica
// set required). For a high-traffic production store you'd want transactions
// or a stock-reservation queue to fully prevent race conditions.
router.post("/", protect, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const { productId, quantity } of items) {
      if (!quantity || quantity < 1) {
        throw new Error("Each item needs a quantity of at least 1");
      }

      // Atomically decrement stock only if enough is available
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!product) {
        const existing = await Product.findById(productId);
        if (!existing) throw new Error(`Product ${productId} not found`);
        throw new Error(`Not enough stock for "${existing.name}" (have ${existing.stock}, requested ${quantity})`);
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
      });
      totalAmount += product.price * quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message || "Checkout failed" });
  }
});

// GET /api/orders/mine - the logged-in user's own order history
router.get("/mine", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders", error: err.message });
  }
});

// GET /api/orders - admin only: view all orders
router.get("/", protect, requireRole("admin"), async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders", error: err.message });
  }
});

// PUT /api/orders/:id/status - admin only: update order status
router.put("/:id/status", protect, requireRole("admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(", ")}` });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Failed to update order", error: err.message });
  }
});

module.exports = router;
