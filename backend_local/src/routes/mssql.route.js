const express = require("express");
const { getmssqlData } = require("../controllers/mssql.controller");
const mssqlRouter = express.Router();
mssqlRouter.get("/", getmssqlData);
module.exports = mssqlRouter;