const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
const mongoose = require("mongoose");
const mssql = require("mssql");
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://deepudagar90_db_user:deepu123@cluster0.5geylxn.mongodb.net/VENEZUELA?appName=Cluster0";
const MSSQL_CONFIG = {
  user: process.env.MSSQL_USER || "sa",
  password: process.env.MSSQL_PASSWORD || "deepu123",
  server: process.env.MSSQL_SERVER || "localhost",
  port: process.env.MSSQL_PORT || 1433,
  database: process.env.MSSQL_DATABASE || "VENEZUELA",
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};
const mongoConnect = async () => {
  try {
    const pool = await mongoose.connect(MONGO_URI);
    console.log(`✅ Connected to MongoDB Database: ${pool.connection.name}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error}`);
    process.exit(1);
  }
};
const mssqlConnect = async () => {
  try {
    const pool = await mssql.connect(MSSQL_CONFIG);
    console.log(
      `✅ Connected to MSSQL Server Database: ${pool.config.database}`,
    );
  } catch (error) {
    console.error(`Error connecting to MSSQL: ${error}`);
  }
};
module.exports = { mongoConnect, mssqlConnect };
