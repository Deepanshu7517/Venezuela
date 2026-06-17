const User = require("../models/user.model");

const initializeAdmin = async () => {
  try {
    // 1. Define your master admin credentials
    const adminEmail = "admin@yourcompany.com";
    const adminName = "Master Admin";
    const adminPassword = "SuperSecretPassword123!"; // Plain text as requested

    // 2. Check if this specific user already exists
    const adminExists = await User.findOne({ email: adminEmail });

    if (!adminExists) {
      // 3. Create the admin if not found
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        username: "masteradmin",
        employeeId: "ADMIN-000",
        department: "System",
        role: "Admin",
      });
      console.log("✅ Initial Admin account created successfully.");
    } else {
      console.log("⚡ Admin account already exists. Skipping creation.");
    }
  } catch (error) {
    console.error("❌ Error initializing admin account:", error.message);
  }
};

module.exports = initializeAdmin;