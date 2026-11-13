const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  uploadQuestionBank,
  getAllQuestions,
  getPracticeSet,
  submitAttempt,
  getMyAttempts,
} = require("../controllers/aptitudeController");

// Placement Cell
router.post("/upload", protect, restrictTo("placement_cell"), upload.single("questionBank"), uploadQuestionBank);
router.get("/all", protect, restrictTo("placement_cell"), getAllQuestions);

// Student
router.get("/practice", protect, restrictTo("student"), getPracticeSet);
router.post("/submit", protect, restrictTo("student"), submitAttempt);
router.get("/my-attempts", protect, restrictTo("student"), getMyAttempts);

module.exports = router;