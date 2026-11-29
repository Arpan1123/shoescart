const express = require("express");
const router = express.Router();
const CartItem = require("../models/CartItem");

// Helper: get full cart response
const getCartResponse = async () => {
  const cartItems = await CartItem.find().sort({ createdAt: -1 });
  const items = cartItems.map((item) => ({
    id: item.shoeId,
    name: item.name,
    brand: item.brand,
    price: item.price,
    image: item.image,
    size: item.size,
    color: item.color,
    quantity: item.quantity,
  }));
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items, total: Math.round(total * 100) / 100, count: items.length };
};

// GET cart items
router.get("/", async (req, res) => {
  try {
    const cart = await getCartResponse();
    res.json(cart);
  } catch (err) {
    console.error("Error fetching cart:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST add to cart
router.post("/add", async (req, res) => {
  try {
    const { id, name, brand, price, image, size, color, quantity = 1 } = req.body;

    const existing = await CartItem.findOne({ shoeId: id, size, color });

    if (existing) {
      existing.quantity += quantity;
      await existing.save();
    } else {
      await CartItem.create({ shoeId: id, name, brand, price, image, size, color, quantity });
    }

    const cart = await getCartResponse();
    res.json({ message: "Added to cart", ...cart });
  } catch (err) {
    console.error("Error adding to cart:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT update quantity
router.put("/update/:id", async (req, res) => {
  try {
    const { size, color, quantity } = req.body;

    if (quantity <= 0) {
      await CartItem.deleteOne({ shoeId: req.params.id, size, color });
    } else {
      await CartItem.updateOne(
        { shoeId: req.params.id, size, color },
        { quantity }
      );
    }

    const cart = await getCartResponse();
    res.json({ message: "Cart updated", ...cart });
  } catch (err) {
    console.error("Error updating cart:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE remove from cart
router.delete("/remove/:id", async (req, res) => {
  try {
    const { size, color } = req.body;
    await CartItem.deleteOne({ shoeId: req.params.id, size, color });

    const cart = await getCartResponse();
    res.json({ message: "Removed from cart", ...cart });
  } catch (err) {
    console.error("Error removing from cart:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE clear cart
router.delete("/clear", async (req, res) => {
  try {
    await CartItem.deleteMany({});
    res.json({ message: "Cart cleared", items: [], total: 0, count: 0 });
  } catch (err) {
    console.error("Error clearing cart:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
