/**
 * Upload Routes
 * Handles file upload endpoints
 */

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { protect } = require("../middleware/auth");
const { uploadTasks } = require("../controller/taskController");
const { parseFile } = require("../utils/fileParser");

// Configure multer for file upload
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel.sheet.macroEnabled.12",
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = [".csv", ".xlsx", ".xls"];

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only CSV, XLSX, and XLS files are allowed.",
      ),
      false,
    );
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
  },
});

// All routes require authentication
router.use(protect);

// Upload and parse file, then distribute tasks
router.post("/", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a file" });
    }

    // Parse the file
    const parsedData = await parseFile(req.file);

    // Add parsed data to request body for the controller
    req.body.parsedData = parsedData;

    // Call the uploadTasks controller
    await uploadTasks(req, res, next);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
