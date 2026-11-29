const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Shoe = require("./models/Shoe");
const shoes = require("./data/shoes");

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB Atlas");

    // Clear existing shoes
    await Shoe.deleteMany({});
    console.log("🗑️  Cleared existing shoes");

    // Insert all shoes (use _id instead of id)
    const shoeDocs = shoes.map((shoe) => ({
      _id: shoe.id,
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
    }));

    await Shoe.insertMany(shoeDocs);
    console.log(`✅ Seeded ${shoeDocs.length} shoes into MongoDB`);

    await mongoose.disconnect();
    console.log("👋 Disconnected from MongoDB");
  } catch (err) {
    console.error("❌ Seed error:", err.message);
    process.exit(1);
  }
};

seedDB();
