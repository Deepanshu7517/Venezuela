const mssql = require("mssql");
const mongoose = require("mongoose");
const Data = require("../models/mongodb.model");

// Track the last processed time to prevent duplicate insertions
let lastSyncedTime = null;

// Define the maximum storage limit (500 MB in bytes)
const MAX_SIZE_BYTES = 500 * 1024 * 1024; 

const syncLatestData = async () => {
  try {
    // 1. Fetch only the most recent row based on DATE and TIME
    const result = await mssql.query(`
      SELECT TOP 1 * FROM dbo.data 
      ORDER BY DATE DESC, TIME DESC
    `);

    if (result.recordset.length > 0) {
      const latestRecord = result.recordset[0];

      // 2. Verify the record is new by checking MongoDB directly
      // This survives server restarts and guarantees no duplicates
      const latestMongoRecord = await Data.findOne().sort({ createdAt: -1 });

      if (!latestMongoRecord || latestRecord.TIME !== latestMongoRecord.time) {
        
        // Map uppercase SQL keys to lowercase MongoDB schema keys
        const mappedData = {
          ...latestRecord,
          date: latestRecord.DATE,
          time: latestRecord.TIME
        };

        // 3. Initialize and save the document
        const newData = new Data(mappedData);
        await newData.save();
        
        console.log(`[SYNC] ✅ Successfully synced record for TIME: ${latestRecord.TIME}`);
        
        // Update tracker
        lastSyncedTime = latestRecord.TIME;

        // --- NEW STORAGE MANAGEMENT FEATURE ---
        // 4. Check current database size
        const stats = await mongoose.connection.db.stats();
        
        // 5. If size exceeds 500MB, delete the oldest record
        if (stats.dataSize > MAX_SIZE_BYTES) {
          // Sorts by createdAt ascending (oldest first) and deletes it
          await Data.findOneAndDelete({}, { sort: { createdAt: 1 } });
          console.log(`[STORAGE] ⚠️ Database exceeded 500MB. Oldest record deleted.`);
        }
      }
    }
  } catch (error) {
    console.error(`[SYNC ERROR] ❌ Database sync failed: ${error.message}`);
  }
};

module.exports = syncLatestData;