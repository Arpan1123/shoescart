const express = require("express");
const router = express.Router();
const Shoe = require("../models/Shoe");

// Helper to format shoe for frontend (camelCase)
const formatShoe = (shoe) => ({
  id: shoe._id,
  name: shoe.name,
  brand: shoe.brand,
  price: shoe.price,
  originalPrice: shoe.originalPrice,
  image: shoe.image,
  images: shoe.images,
  category: shoe.category,
  gender: shoe.gender,
  rating: shoe.rating,
  reviews: shoe.reviews,
  description: shoe.description,
  sizes: shoe.sizes,
  colors: shoe.colors,
  inStock: shoe.inStock,
  featured: shoe.featured,
  tag: shoe.tag,
});

// GET all shoes (with filters)
router.get("/", async (req, res) => {
  try {
    const { category, brand, gender, minPrice, maxPrice, search, sort } = req.query;
    const filter = {};

    if (category) filter.category = new RegExp(`^${category}$`, "i");
    if (brand) filter.brand = new RegExp(`^${brand}$`, "i");
    if (gender) filter.$or = [
      { gender: new RegExp(`^${gender}$`, "i") },
      { gender: "Unisex" },
    ];
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      const regex = new RegExp(search, "i");
      // Merge with existing $or or create new
      const searchOr = [{ name: regex }, { brand: regex }];
      if (filter.$or) {
        // Both gender and search filters — use $and
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }

    let query = Shoe.find(filter);

    // Sorting
    if (sort === "price_asc") query = query.sort({ price: 1 });
    else if (sort === "price_desc") query = query.sort({ price: -1 });
    else if (sort === "rating") query = query.sort({ rating: -1 });
    else if (sort === "newest") query = query.sort({ _id: -1 });

    const shoes = await query;
    res.json({ count: shoes.length, shoes: shoes.map(formatShoe) });
  } catch (err) {
    console.error("Error fetching shoes:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET featured shoes
router.get("/featured", async (req, res) => {
  try {
    const shoes = await Shoe.find({ featured: true });
    res.json({ count: shoes.length, shoes: shoes.map(formatShoe) });
  } catch (err) {
    console.error("Error fetching featured shoes:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET shoe by ID
router.get("/:id", async (req, res) => {
  try {
    const shoe = await Shoe.findById(req.params.id);
    if (!shoe) return res.status(404).json({ message: "Shoe not found" });
    res.json(formatShoe(shoe));
  } catch (err) {
    console.error("Error fetching shoe:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET unique brands
router.get("/filters/brands", async (req, res) => {
  try {
    const brands = await Shoe.distinct("brand");
    res.json(brands.sort());
  } catch (err) {
    console.error("Error fetching brands:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET unique categories
router.get("/filters/categories", async (req, res) => {
  try {
    const categories = await Shoe.distinct("category");
    res.json(categories.sort());
  } catch (err) {
    console.error("Error fetching categories:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
