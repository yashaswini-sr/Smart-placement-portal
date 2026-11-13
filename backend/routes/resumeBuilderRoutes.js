const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  saveResumeData,
  generateResumePdf,
  getResumeData,
  tailorResume,
  analyzeResume,
} = require("../controllers/resumeBuilderController");

router.post("/", protect, restrictTo("student"), upload.single("photo"), saveResumeData);
router.get("/", protect, restrictTo("student"), getResumeData);
router.get("/download", protect, restrictTo("student"), generateResumePdf);
router.post("/tailor", protect, restrictTo("student"), upload.single("resume"), tailorResume);
router.post("/analyze", protect, restrictTo("student"), upload.single("resume"), analyzeResume);

module.exports = router;