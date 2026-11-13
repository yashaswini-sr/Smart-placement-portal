const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    roleOffered: { type: String, required: true },
    package: { type: String, required: true },
    applicationDeadline: { type: Date, required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    linkedRecruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // Structured eligibility (used for automatic checks)
    minCgpa: { type: Number, default: 0 },
    maxBacklogs: { type: Number, default: 999 },
    allowedDepartments: { type: [String], default: [] }, // empty = all departments allowed

    eligibilityCriteria: { type: String, default: "" }, // human-readable summary, kept for display
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);