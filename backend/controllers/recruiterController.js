const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Company = require("../models/Company");

// Placement Cell creates a recruiter account and links to a company
exports.createRecruiter = async (req, res) => {
  try {
    const { name, email, password, companyId } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "recruiter",
    });

    company.linkedRecruiter = user._id;
    await company.save();

    res.status(201).json({
      message: `Recruiter created and linked to ${company.name}`,
      recruiter: { id: user._id, name, email, company: company.name },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create recruiter" });
  }
};

// Placement Cell views all recruiters
exports.getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await User.find({ role: "recruiter" }).select("-password");
    const companies = await Company.find({ linkedRecruiter: { $ne: null } }).select("name linkedRecruiter");

    const enriched = recruiters.map((r) => {
      const company = companies.find((c) => String(c.linkedRecruiter) === String(r._id));
      return {
        id: r._id,
        name: r.name,
        email: r.email,
        company: company ? company.name : "Not linked",
      };
    });

    res.status(200).json({ recruiters: enriched });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch recruiters" });
  }
};