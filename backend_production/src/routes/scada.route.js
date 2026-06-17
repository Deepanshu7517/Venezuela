const express = require("express");
const multer = require("multer");
const router = express.Router();
const { getAllPages, createPage, deletePage, upload } = require("../controllers/scada.controller");

router.get("/", getAllPages);

// POST with multer error handling — returns proper JSON on upload errors
router.post("/", (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer-specific error (e.g., file too large)
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File is too large. Maximum size is 10MB." });
      }
      return res.status(400).json({ message: `Upload error: ${err.message}` });
    } else if (err) {
      // Custom file filter error or other error
      return res.status(400).json({ message: err.message });
    }
    // No error — proceed to the controller
    createPage(req, res, next);
  });
});

router.delete("/:id", deletePage);

module.exports = router;
