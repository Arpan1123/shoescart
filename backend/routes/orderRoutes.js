const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const CartItem = require("../models/CartItem");
const auth = require("../middleware/auth");

// POST /api/orders — Place a new order (protected)
router.post("/", auth, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must have at least one item." });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required." });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      userId,
      total: Math.round(total * 100) / 100,
      shippingAddress,
      status: "confirmed",
      items: items.map((item) => ({
        shoeId: item.id,
        name: item.name,
        brand: item.brand,
        price: item.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        image: item.image,
      })),
    });

    // Clear cart
    await CartItem.deleteMany({});

    res.status(201).json({
      message: "Order placed successfully!",
      order: {
        id: order._id,
        userId: order.userId,
        total: order.total,
        status: order.status,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          id: item._id,
          shoeId: item.shoeId,
          name: item.name,
          brand: item.brand,
          price: item.price,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          image: item.image,
        })),
      },
    });
  } catch (err) {
    console.error("Order creation error:", err.message);
    res.status(500).json({ message: "Server error while placing order." });
  }
});

// GET /api/orders — Get all orders for logged-in user (protected)
router.get("/", auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });

    res.json({
      count: orders.length,
      orders: orders.map((order) => ({
        id: order._id,
        total: order.total,
        status: order.status,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          id: item._id,
          shoeId: item.shoeId,
          name: item.name,
          brand: item.brand,
          price: item.price,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          image: item.image,
        })),
      })),
    });
  } catch (err) {
    console.error("Fetch orders error:", err.message);
    res.status(500).json({ message: "Server error while fetching orders." });
  }
});

// GET /api/orders/:id — Get a specific order (protected)
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({
      id: order._id,
      total: order.total,
      status: order.status,
      shippingAddress: order.shippingAddress,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        id: item._id,
        shoeId: item.shoeId,
        name: item.name,
        brand: item.brand,
        price: item.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        image: item.image,
      })),
    });
  } catch (err) {
    console.error("Fetch order error:", err.message);
    res.status(500).json({ message: "Server error while fetching order." });
  }
});

module.exports = router;
