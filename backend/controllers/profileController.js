const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");
const StudentProfile = require("../models/StudentProfile");

// Helper: upload buffer to Cloudinary as a raw file (PDF)
const uploadToCloudinary = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "upload",
        access_mode: "public",
        folder: "resumes",
        public_id: filename,
        format: "pdf",
        overwrite: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// Create or update the logged-in student's profile
exports.upsertProfile = async (req, res) => {
  try {
    const { usn, department, cgpa, backlogs } = req.body;
    const userId = req.user.id;

    let resumeUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        `resume_${userId}_${Date.now()}`
      );
      resumeUrl = uploadResult.secure_url;
      console.log("Cloudinary upload successful");
console.log("Public ID:", uploadResult.public_id);
console.log("Resource type:", uploadResult.resource_type);
console.log("Delivery type:", uploadResult.type);
console.log("Resume URL:", uploadResult.secure_url);
    }

    let profile = await StudentProfile.findOne({ user: userId });

    if (profile) {
      // Update existing profile
      profile.usn = usn || profile.usn;
      profile.department = department || profile.department;
      profile.cgpa = cgpa !== undefined ? cgpa : profile.cgpa;
      profile.backlogs = backlogs !== undefined ? backlogs : profile.backlogs;
      if (resumeUrl) profile.resumeUrl = resumeUrl;
      await profile.save();
    } else {
      // Create new profile
      profile = await StudentProfile.create({
        user: userId,
        usn,
        department,
        cgpa,
        backlogs,
        resumeUrl: resumeUrl || null,
      });
    }

    res.status(200).json({ message: "Profile saved successfully", profile });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "USN already exists" });
    }
    res.status(500).json({ message: err.message || "Failed to save profile" });
  }
};

// Get the logged-in student's own profile
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.status(200).json({ profile });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};