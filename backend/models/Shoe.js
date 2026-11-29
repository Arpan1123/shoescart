const mongoose = require("mongoose");

const shoeSchema = new mongoose.Schema({
  _id: Number,
  name: { type: String, required: true },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: Number,
  image: String,
  images: [String],
  category: String,
  gender: String,
  rating: Number,
  reviews: { type: Number, default: 0 },
  description: String,
  sizes: [Number],
  colors: [String],
  inStock: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  tag: String,
});

module.exports = mongoose.model("Shoe", shoeSchema);
