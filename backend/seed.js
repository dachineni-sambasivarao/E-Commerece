// Populates the database with a demo admin account, a demo user account,
// and a handful of sample products so the app has something to show right away.
//
// Run with: npm run seed  (after configuring .env)

require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");

const sampleProducts = [
  {
    name: "Wireless Mechanical Keyboard",
    description: "Hot-swappable switches, per-key RGB, and a 4000mAh battery for weeks of use.",
    price: 89.99,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500",
    stock: 25,
  },
  {
    name: "Noise-Cancelling Headphones",
    description: "Over-ear headphones with adaptive noise cancellation and 30-hour battery life.",
    price: 199.5,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    stock: 15,
  },
  {
    name: "Ceramic Pour-Over Coffee Set",
    description: "Hand-glazed dripper and carafe set for a cleaner, brighter cup of coffee.",
    price: 42.0,
    category: "Home & Kitchen",
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500",
    stock: 40,
  },
  {
    name: "Minimalist Canvas Backpack",
    description: "Water-resistant 20L canvas backpack with a padded 15-inch laptop sleeve.",
    price: 64.99,
    category: "Bags",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
    stock: 30,
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Double-wall insulated bottle that keeps drinks cold for 24 hours, hot for 12.",
    price: 24.99,
    category: "Outdoors",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500",
    stock: 60,
  },
  {
    name: "Desk Plant - Snake Plant",
    description: "Low-maintenance air-purifying plant, ships in a 4-inch ceramic pot.",
    price: 18.5,
    category: "Home & Kitchen",
    imageUrl: "https://images.unsplash.com/photo-1587560699334-cc4ff634909a?w=500",
    stock: 50,
  },
];

async function seed() {
  await connectDB();

  console.log("Clearing existing products...");
  await Product.deleteMany({});

  console.log("Seeding demo accounts...");
  let admin = await User.findOne({ email: "admin@example.com" });
  if (!admin) {
    admin = await User.create({
      name: "Store Admin",
      email: "admin@example.com",
      password: "admin123",
      role: "admin",
    });
  }

  let demoUser = await User.findOne({ email: "user@example.com" });
  if (!demoUser) {
    demoUser = await User.create({
      name: "Demo Shopper",
      email: "user@example.com",
      password: "user1234",
      role: "user",
    });
  }

  console.log("Seeding products...");
  await Product.insertMany(sampleProducts.map((p) => ({ ...p, createdBy: admin._id })));

  console.log("\nSeed complete!");
  console.log("Admin login:  admin@example.com / admin123");
  console.log("User login:   user@example.com / user1234");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
