const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
const mongoose = require("mongoose");
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://deepudagar90_db_user:deepu123@cluster0.5geylxn.mongodb.net/VENEZUELA?appName=Cluster0";
const mongoConnect = async () => {
  try {
    const pool = await mongoose.connect(MONGO_URI);
    console.log(`✅ Connected to MongoDB Database: ${pool.connection.name}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error}`);
    process.exit(1);
  }
};
module.exports = { mongoConnect };
