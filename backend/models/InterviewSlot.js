const mongoose = require("mongoose");

const interviewSlotSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true }, // e.g. "2026-09-30"
    time: { type: String, required: true }, // e.g. "10:00 AM"
    status: {
      type: String,
      enum: ["available", "booked", "completed"],
      default: "available",
    },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    mode: { type: String, enum: ["online", "offline", null], default: null },
    meetLink: { type: String, default: "" },
    feedback: {
      text: { type: String, default: "" },
      rating: { type: Number, min: 1, max: 5, default: null },
      submittedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewSlot", interviewSlotSchema);