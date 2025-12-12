const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const analyzeController = require("../controllers/analyzeController");

// POST /api/analyze
router.post("/", upload.single("file"), analyzeController.analyzeDocument);

module.exports = router;
