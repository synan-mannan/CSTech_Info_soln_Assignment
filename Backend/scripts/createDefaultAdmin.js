/**
 * Script to create default admin user
 * Run this script once to create the initial admin account
 */

require("dotenv").config({
  path: require("path").join(__dirname, "..", ".env"),
});
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const defaultAdmin = {
  email: "admin@example.com",
  password: "admin123",
};

const createDefaultAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: defaultAdmin.email });

    if (existingAdmin) {
      console.log("Admin already exists:", existingAdmin.email);
    } else {
      // Create admin
      const admin = await Admin.create(defaultAdmin);
      console.log("Default admin created successfully!");
      console.log("Email:", admin.email);
      console.log("ID:", admin._id);
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

// Run the script
createDefaultAdmin();
