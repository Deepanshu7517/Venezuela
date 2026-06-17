const express = require("express");
const cors = require("cors");
const path = require("path");
const { mongoConnect } = require("./configuration/database");
const mongodbRoutes = require("./routes/mongodb.route");
const authRoutes = require("./routes/auth.route");
const scadaRoutes = require("./routes/scada.route");
const dotenv = require("dotenv");
const { errorHandler } = require("./middlewares/errorMiddleware");
const initializeAdmin = require("./services/initAdmin"); // NEW IMPORT
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve uploaded SCADA images as static files with security headers
app.use("/uploads/scada", (req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
}, express.static(path.join(__dirname, "..", "uploads", "scada")));

const PORT = process.env.PORT || 5000;
const NETWORK_IP = process.env.NETWORK_IP || "localhost";

// Connect to Database, THEN initialize the admin
const startServer = async () => {
  await mongoConnect();
  await initializeAdmin(); // NEW FUNCTION CALL

  // Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/mongodb", mongodbRoutes);
  app.use("/api/scada", scadaRoutes);
  app.use(errorHandler);
  app.get("/", (req, res) => {
    res.send("✅ Production Backend is running");
  });

  app.listen(PORT, NETWORK_IP, () => {
    console.log(
      `🚀 Server is running on http://${NETWORK_IP === "0.0.0.0" ? "localhost" : NETWORK_IP}:${PORT}`,
    );
  });
};

startServer();
