const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { mongoConnect, mssqlConnect } = require("./configuration/databases");
const mssqlRouter = require("./routes/mssql.route");
const syncLatestData = require("./services/sync.service");
const { errorHandler } = require("./middlewares/errorMiddleware");
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const PORT = process.env.PORT || 5000;
const NETWORK_IP = process.env.NETWORK_IP || "localhost";
mssqlConnect();
mongoConnect();
setInterval(async () => {
  await syncLatestData();
}, 5000);
app.get("/", (req, res) => {
  res.send("✅ Local Backend is running");
});
app.use("/api/mssql", mssqlRouter);
app.use(errorHandler)
app.listen(PORT, NETWORK_IP, () => {
  console.log(`🚀 Server is running on http://${NETWORK_IP === "0.0.0.0" ? "localhost" : NETWORK_IP}:${PORT}`);
}); 