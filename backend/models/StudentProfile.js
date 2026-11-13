const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    usn: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true, trim: true },
    cgpa: { type: Number, required: true, min: 0, max: 10 },
    backlogs: { type: Number, required: true, min: 0, default: 0 },
    resumeUrl: { type: String, default: null },
    assignedMentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verificationStatus: {
      type: String,
      enum: ["not_verified", "verified"],
      default: "not_verified",
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: { type: Date, default: null },
    placementStatus: {
      type: String,
      enum: ["not_applied", "applied", "interviewed", "offered", "placed"],
      default: "not_applied",
    },
  },
  { timestamps: true }
);

// Auto-reset verification whenever academic data or resume changes
studentProfileSchema.pre("save", function (next) {
  if (
    !this.isNew &&
    (this.isModified("cgpa") ||
      this.isModified("backlogs") ||
      this.isModified("resumeUrl"))
  ) {
    this.verificationStatus = "not_verified";
    this.verifiedBy = null;
    this.verifiedAt = null;
  }
  next();
});

module.exports = mongoose.model("StudentProfile", studentProfileSchema);