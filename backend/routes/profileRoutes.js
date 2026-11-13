const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const { upsertProfile, getMyProfile } = require("../controllers/profileController");

router.post(
  "/",
  protect,
  restrictTo("student"),
  upload.single("resume"),
  upsertProfile
);

router.get("/me", protect, restrictTo("student"), getMyProfile);

module.exports = router;