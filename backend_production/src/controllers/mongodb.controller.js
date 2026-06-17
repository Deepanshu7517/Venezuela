const expressAsyncHandler = require("express-async-handler");
const ExcelJS = require("exceljs");
const Data = require("../models/mongodb.model");

// Existing function
const getMongoDBData = expressAsyncHandler(async (req, res) => {
  const list = await Data.find().sort({ createdAt: -1 }).limit(100);
  res.status(200).json(list);
});

// NEW FEATURE: Download Excel File
const downloadExcelData = expressAsyncHandler(async (req, res) => {
  // 1. Fetch all data from MongoDB (.lean() makes it plain JS objects, which is faster)
  const dataList = await Data.find().lean();

  if (!dataList || dataList.length === 0) {
    res.status(404);
    throw new Error("No data found in the database to export.");
  }

  // 2. Initialize Excel Workbook and Worksheet
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Telemetry Data");

  // 3. Dynamically generate Excel columns based on the first document's keys
  const firstRecord = dataList[0];
  
  // Filter out internal MongoDB fields like _id and __v
  const keys = Object.keys(firstRecord).filter(
    (key) => key !== "_id" && key !== "__v"
  );

  worksheet.columns = keys.map((key) => ({
    header: key.toUpperCase(), // Makes headers uppercase (e.g., DATE, TIME, TI_1101)
    key: key,
    width: 15, // Standard column width
  }));

  // Style the header row (Optional but looks professional)
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).alignment = { horizontal: 'center' };

  // 4. Add data rows to the worksheet
  dataList.forEach((item) => {
    // If the date is an ISO string, you can format it nicely here if needed, 
    // but ExcelJS handles standard dates perfectly fine.
    worksheet.addRow(item);
  });

  // 5. Set HTTP Headers to trigger a file download in the browser
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=Telemetry_Data_Export.xlsx"
  );

  // 6. Write the workbook directly to the response stream
  await workbook.xlsx.write(res);
  res.end();
});

module.exports = { getMongoDBData, downloadExcelData };