const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const {
  createMentor,
  getAllMentors,
  autoAssignStudents,
  getMyStudents,
  verifyStudent,
} = require("../controllers/mentorController");

// Placement Cell routes
router.post("/", protect, restrictTo("placement_cell"), createMentor);
router.get("/", protect, restrictTo("placement_cell"), getAllMentors);
router.post("/auto-assign", protect, restrictTo("placement_cell"), autoAssignStudents);

// Mentor routes
router.get("/my-students", protect, restrictTo("mentor"), getMyStudents);
router.patch("/verify/:studentProfileId", protect, restrictTo("mentor"), verifyStudent);

module.exports = router;