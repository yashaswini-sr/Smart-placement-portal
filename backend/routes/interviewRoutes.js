const express = require("express");

const router = express.Router();

const {
protect,
restrictTo,
} = require("../middleware/authMiddleware");

const {
createSlot,
getMySlots,
getAvailableSlots,
bookSlot,
getMyInterviews,
submitFeedback,
setMeetLink,
} = require("../controllers/interviewController");

// Mentor routes
router.post(
"/slots",
protect,
restrictTo("mentor"),
createSlot
);

router.get(
"/slots/mine",
protect,
restrictTo("mentor"),
getMySlots
);

router.patch(
"/slots/:slotId/feedback",
protect,
restrictTo("mentor"),
submitFeedback
);

router.patch(
"/slots/:slotId/meet-link",
protect,
restrictTo("mentor"),
setMeetLink
);

// Student routes
router.get(
"/slots/available",
protect,
restrictTo("student"),
getAvailableSlots
);

router.post(
"/slots/:slotId/book",
protect,
restrictTo("student"),
bookSlot
);

router.get(
"/my-interviews",
protect,
restrictTo("student"),
getMyInterviews
);

module.exports = router;
