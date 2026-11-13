const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { createRecruiter, getAllRecruiters } = require("../controllers/recruiterController");

router.post("/", protect, restrictTo("placement_cell"), createRecruiter);
router.get("/", protect, restrictTo("placement_cell"), getAllRecruiters);

module.exports = router;