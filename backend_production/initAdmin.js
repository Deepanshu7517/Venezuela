const mongoose = require("mongoose");
const User = require("./src/models/user.model");
require("dotenv").config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const initAdmin = async () => {
  try {
    await connectDB();

    // Check if an admin already exists
    const adminExists = await User.findOne({ role: "Admin" });

    if (adminExists) {
      console.log("An admin user already exists!");
      process.exit();
    }

    const adminUser = await User.create({
      name: "Super Admin",
      username: "admin",
      email: "admin@example.com",
      employeeId: "ADMIN-001",
      department: "Management",
      role: "Admin",
      password: "admin", // As per current backend, password is plain text
    });

    console.log("Admin user successfully initialized!");
    console.log(adminUser);
    process.exit();
  } catch (error) {
    console.error("Failed to initialize admin:", error);
    process.exit(1);
  }
};

initAdmin();
