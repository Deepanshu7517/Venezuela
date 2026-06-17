const express = require("express");
const { registerUser, loginUser, getAllUsers, updateUser, deleteUser } = require("../controllers/auth.controller");
const { protect, admin } = require("../middlewares/auth.middleware");

const authRoutes = express.Router();

// authRoutes.post("/register", registerUser); // Disabled public registration
authRoutes.post("/login", loginUser);

// Admin CRUD routes
authRoutes.post("/users", protect, admin, registerUser);

// Protect the admin route so only people with a JWT can view the table
authRoutes.get("/users", protect, getAllUsers); 

// Admin CRUD routes
authRoutes.put("/users/:id", protect, admin, updateUser);
authRoutes.delete("/users/:id", protect, admin, deleteUser);

module.exports = authRoutes;