const ScadaPage = require("../models/scada.model");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// --- Secure File Upload Configuration ---

// Ensure uploads directory exists outside the web root
const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "scada");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Allowed image MIME types (allowlist)
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/tiff",
  "image/svg+xml",
];

// Allowed extensions (allowlist)
const ALLOWED_EXTENSIONS = [
  ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff", ".tif", ".svg",
];

// Magic bytes for common image formats
const MAGIC_BYTES = {
  "image/jpeg": [Buffer.from([0xFF, 0xD8, 0xFF])],
  "image/png": [Buffer.from([0x89, 0x50, 0x4E, 0x47])],
  "image/gif": [Buffer.from("GIF87a"), Buffer.from("GIF89a")],
  "image/webp": null, // RIFF header checked separately
  "image/bmp": [Buffer.from("BM")],
  "image/tiff": [Buffer.from([0x49, 0x49, 0x2A, 0x00]), Buffer.from([0x4D, 0x4D, 0x00, 0x2A])],
  "image/svg+xml": null, // XML-based, checked separately
};

/**
 * Validates file content against expected magic bytes.
 * Returns true if the file content matches the declared MIME type.
 */
function validateMagicBytes(buffer, mimetype) {
  if (mimetype === "image/webp") {
    // WebP files start with RIFF....WEBP
    return buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP";
  }

  if (mimetype === "image/svg+xml") {
    // SVG is XML-based; check for XML declaration or svg tag
    const head = buffer.subarray(0, Math.min(buffer.length, 512)).toString("utf8").trim().toLowerCase();
    return head.includes("<svg") || head.includes("<?xml");
  }

  const signatures = MAGIC_BYTES[mimetype];
  if (!signatures) return false;

  return signatures.some(sig => {
    if (buffer.length < sig.length) return false;
    return buffer.subarray(0, sig.length).equals(sig);
  });
}

// Configure multer with secure settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Generate a unique random filename to prevent path traversal and overwrites
    const uniqueName = crypto.randomUUID();
    // Use path.extname on the basename only to prevent traversal via filename
    const safeBasename = path.basename(file.originalname);
    const ext = path.extname(safeBasename).toLowerCase();
    cb(null, `${uniqueName}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Validate MIME type against allowlist
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new Error(`File type not allowed: ${file.mimetype}. Allowed types: JPEG, PNG, WebP, GIF, BMP, TIFF, SVG`), false);
  }

  // Validate extension against allowlist
  const safeBasename = path.basename(file.originalname);
  const ext = path.extname(safeBasename).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`File extension not allowed: ${ext}`), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max file size
    files: 1,
  },
});

// --- Controller Functions ---

const getAllPages = async (req, res) => {
  try {
    const pages = await ScadaPage.find().sort({ createdAt: -1 });
    res.status(200).json(pages);
  } catch (error) {
    console.error("Error fetching SCADA pages:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

const createPage = async (req, res) => {
  try {
    const { name, mappings } = req.body;

    if (!name || !req.file) {
      // Clean up uploaded file if name is missing
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(400).json({ message: "Name and image are required" });
    }

    // Validate magic bytes of the uploaded file
    const fileBuffer = fs.readFileSync(req.file.path);
    if (!validateMagicBytes(fileBuffer, req.file.mimetype)) {
      // File content doesn't match declared type — delete it
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ message: "File content does not match its declared type. Upload rejected." });
    }

    // Parse mappings from form data (sent as JSON string)
    let parsedMappings = [];
    if (mappings) {
      try {
        parsedMappings = JSON.parse(mappings);
      } catch {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ message: "Invalid mappings format" });
      }
    }

    // Build the image URL path that will be served via the static route
    const imageUrl = `/uploads/scada/${req.file.filename}`;

    const newPage = new ScadaPage({
      name,
      image: imageUrl,
      mappings: parsedMappings,
    });

    const savedPage = await newPage.save();
    res.status(201).json(savedPage);
  } catch (error) {
    // Clean up file on error
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    console.error("Error creating SCADA page:", error.message);
    if (error.code === 11000) {
      return res.status(400).json({ message: "A page with this name already exists" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const deletePage = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedPage = await ScadaPage.findByIdAndDelete(id);

    if (!deletedPage) {
      return res.status(404).json({ message: "Page not found" });
    }

    // Clean up the image file from disk
    if (deletedPage.image) {
      const filename = path.basename(deletedPage.image);
      const filePath = path.join(UPLOAD_DIR, filename);
      // Verify the resolved path is still within UPLOAD_DIR to prevent traversal
      const resolvedPath = path.resolve(filePath);
      if (resolvedPath.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) {
        fs.unlink(resolvedPath, (err) => {
          if (err && err.code !== "ENOENT") {
            console.error("Failed to delete image file:", err.message);
          }
        });
      }
    }

    res.status(200).json({ message: "Page deleted successfully" });
  } catch (error) {
    console.error("Error deleting SCADA page:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// TODO(security): Implement malware scanning for uploaded files
// TODO(security): Implement CDR (Content Disarm & Reconstruction) for SVG files to strip embedded scripts

module.exports = {
  getAllPages,
  createPage,
  deletePage,
  upload,
};
