// Run: node seed.js
// Creates an initial admin user if none exists
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected for seeding");

    const existingAdmin = await User.findOne({ role: "ADMIN" });
    if (existingAdmin) {
      console.log("Admin user already exists:", existingAdmin.email);
      process.exit(0);
    }

    const hashed = await bcrypt.hash("Admin@12345", 10);
    const admin = await User.create({
      name: "System Administrator User",
      email: "admin@rating.com",
      password: hashed,
      address: "System Admin Address",
      role: "ADMIN"
    });

    console.log("Admin user created successfully!");
    console.log("Email:", admin.email);
    console.log("Password: Admin@12345");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedAdmin();