const expressAsyncHandler = require("express-async-handler");
const mssql = require("mssql");

const getmssqlData = expressAsyncHandler(async (req, res) => {
  // Added TOP 100 to prevent server memory overload
  const result = await mssql.query(`
    SELECT TOP 100 * FROM dbo.data 
    ORDER BY DATE DESC, TIME DESC
  `);
  res.status(200).json(result.recordset);
});

module.exports = { getmssqlData };