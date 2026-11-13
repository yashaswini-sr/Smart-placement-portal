const mongoose = require("mongoose");

const aptitudeAttemptSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    answers: [
      {
        question: { type: mongoose.Schema.Types.ObjectId, ref: "AptitudeQuestion" },
        selectedAnswer: String,
        isCorrect: Boolean,
      },
    ],
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    aiAnalysis: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AptitudeAttempt", aptitudeAttemptSchema);