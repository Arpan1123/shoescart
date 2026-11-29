const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  shoeId: { type: Number, ref: "Shoe" },
  name: { type: String, required: true },
  brand: String,
  price: { type: Number, required: true },
  image: String,
  size: Number,
  color: String,
  quantity: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("CartItem", cartItemSchema);
