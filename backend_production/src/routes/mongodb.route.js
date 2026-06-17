const express = require("express");
const { getMongoDBData, downloadExcelData } = require("../controllers/mongodb.controller");
const mongodbRoutes = express.Router();

// Fetch JSON data for the frontend table
mongodbRoutes.get("/", getMongoDBData);

// Download the Excel file
mongodbRoutes.get("/download", downloadExcelData);

module.exports = mongodbRoutes;