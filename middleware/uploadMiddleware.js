const multer = require("multer");

// Store uploaded files in memory
const storage = multer.memoryStorage();

// Optional: file filter to allow only certain types
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "image/png",
    "image/jpeg",
    "image/jpg",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type"), false);
  }
};

// Optional: set file size limit (e.g., 10MB)
const limits = {
  fileSize: 10 * 1024 * 1024, // 10 MB
};

const upload = multer({ storage, fileFilter, limits });

module.exports = upload;
