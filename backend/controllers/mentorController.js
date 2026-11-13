const bcrypt = require("bcryptjs");
const User = require("../models/User");
const MentorProfile = require("../models/MentorProfile");
const StudentProfile = require("../models/StudentProfile");

// Placement Cell creates a mentor account
exports.createMentor = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "mentor",
    });

    const mentorProfile = await MentorProfile.create({
      user: user._id,
      department,
    });

    res.status(201).json({
      message: "Mentor created successfully",
      mentor: { id: user._id, name, email, department },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create mentor" });
  }
};

// Placement Cell views all mentors with their assigned student count
exports.getAllMentors = async (req, res) => {
  try {
    const mentors = await MentorProfile.find().populate("user", "name email");

    const mentorsWithCounts = await Promise.all(
      mentors.map(async (m) => {
        const count = await StudentProfile.countDocuments({ assignedMentor: m.user._id });
        return {
          id: m.user._id,
          name: m.user.name,
          email: m.user.email,
          department: m.department,
          assignedStudentCount: count,
        };
      })
    );

    res.status(200).json({ mentors: mentorsWithCounts });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch mentors" });
  }
};

// Placement Cell triggers auto-assignment for a department
exports.autoAssignStudents = async (req, res) => {
  try {
    const { department } = req.body;

    const mentors = await MentorProfile.find({ department });
    if (mentors.length === 0) {
      return res.status(400).json({ message: "No mentors found for this department" });
    }

    const unassignedStudents = await StudentProfile.find({
      department,
      assignedMentor: null,
    });

    if (unassignedStudents.length === 0) {
      return res.status(200).json({ message: "No unassigned students found for this department" });
    }

    // Round-robin distribution
    let mentorIndex = 0;
    for (const student of unassignedStudents) {
      student.assignedMentor = mentors[mentorIndex].user;
      await student.save();
      mentorIndex = (mentorIndex + 1) % mentors.length;
    }

    res.status(200).json({
      message: `${unassignedStudents.length} students assigned across ${mentors.length} mentors in ${department}`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Auto-assignment failed" });
  }
};

// Mentor views their assigned students
exports.getMyStudents = async (req, res) => {
  try {
    const students = await StudentProfile.find({ assignedMentor: req.user.id })
      .populate("user", "name email");

    res.status(200).json({ students });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch assigned students" });
  }
};

// Mentor verifies or rejects a student's profile
exports.verifyStudent = async (req, res) => {
  try {
    const { studentProfileId } = req.params;
    const { action } = req.body; // "verify" or "reject"

    const profile = await StudentProfile.findById(studentProfileId);
    if (!profile) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    if (String(profile.assignedMentor) !== String(req.user.id)) {
      return res.status(403).json({ message: "This student is not assigned to you" });
    }

    if (action === "verify") {
      profile.verificationStatus = "verified";
      profile.verifiedBy = req.user.id;
      profile.verifiedAt = new Date();
    } else if (action === "reject") {
      profile.verificationStatus = "not_verified";
      profile.verifiedBy = null;
      profile.verifiedAt = null;
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }

    await profile.save();
    res.status(200).json({ message: `Student ${action}ed successfully`, profile });
  } catch (err) {
    res.status(500).json({ message: "Failed to update verification status" });
  }
};