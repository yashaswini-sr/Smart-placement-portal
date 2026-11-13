require("dotenv").config();
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "Loaded" : "Missing");
console.log("CLOUDINARY_CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME ? "Loaded" : "Missing");
console.log("CLOUDINARY_API_KEY:", process.env.CLOUDINARY_API_KEY ? "Loaded" : "Missing");
console.log("CLOUDINARY_API_SECRET:", process.env.CLOUDINARY_API_SECRET ? "Loaded" : "Missing");

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const profileRoutes = require("./routes/profileRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const resumeBuilderRoutes = require("./routes/resumeBuilderRoutes");
const recruiterRoutes = require("./routes/recruiterRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const aptitudeRoutes = require("./routes/aptitudeRoutes");


console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "✓ Loaded" : "✗ NOT FOUND");

const app = express();
const PORT = process.env.PORT || 5000;


connectDB();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use("/api/profile", profileRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/resume-builder", resumeBuilderRoutes);
app.use("/api/recruiters", recruiterRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/aptitude", aptitudeRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/announcements", announcementRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
