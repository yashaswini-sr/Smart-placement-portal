const mongoose = require("mongoose");

const resumeBuilderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true },
    address: String,
    mobile: String,
    email: String,
    photoUrl: { type: String, default: null },
    githubLink: String,
    linkedinLink: String,
    leetcodeLink: String,

    careerObjective: { type: String, default: "" }, // raw input, AI polishes this

    education: [
      {
        degree: String,        // e.g. "Bachelor Of Engineering - CSE"
        institution: String,
        scoreLabel: String,    // e.g. "CGPA" or "Percentage"
        score: String,         // e.g. "7.4" or "92.4%"
        year: String,
      },
    ],

    skillCategories: [
      {
        category: String, // e.g. "Programming Languages"
        skills: String,   // comma-separated, e.g. "Python, C, C++, Java"
      },
    ],

    projects: [
      {
        title: String,
        techStack: String,
        description: String, // raw bullet ideas, AI turns into polished bullets
      },
    ],

    certifications: [{ text: String }],
    hackathons: [{ text: String }],
    seminars: [{ text: String }],
    industrialVisits: [{ text: String }],
    achievements: [{ text: String }],

    personalDetails: {
      dob: String,
      gender: String,
      nationality: String,
      permanentAddress: String,
      languages: String,
      hobbies: String,
    },

    stylePrompt: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ResumeBuilder", resumeBuilderSchema);