const express = require("express");
const {
  createAnnouncement,
  getAnnouncements,
} = require("../controllers/announcementController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router
  .route("/")
  .get(protect, getAnnouncements)
  .post(protect, restrictTo("placement_cell"), createAnnouncement);

module.exports = router;
