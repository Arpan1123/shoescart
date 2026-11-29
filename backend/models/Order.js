const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  shoeId: Number,
  name: String,
  brand: String,
  price: Number,
  size: Number,
  color: String,
  quantity: { type: Number, default: 1 },
  image: String,
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  total: { type: Number, required: true },
  status: { type: String, default: "confirmed" },
  shippingAddress: { type: String, required: true },
  items: [orderItemSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);
