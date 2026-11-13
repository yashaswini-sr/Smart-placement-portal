const Company = require("../models/Company");
const StudentProfile = require("../models/StudentProfile");
const Application = require("../models/Application");

const createCompany = async (req, res) => {
  try {
    const {
      name,
      description,
      roleOffered,
      package: packageOffered,
      eligibilityCriteria,
      applicationDeadline,
      minCgpa,
      maxBacklogs,
      allowedDepartments,
    } = req.body;

    if (
      !name ||
      !description ||
      !roleOffered ||
      !packageOffered ||
      !eligibilityCriteria ||
      !applicationDeadline
    ) {
      return res.status(400).json({
        message:
          "Please provide name, description, roleOffered, package, eligibilityCriteria, and applicationDeadline",
      });
    }

    const company = await Company.create({
      name,
      description,
      roleOffered,
      package: packageOffered,
      eligibilityCriteria,
      applicationDeadline,
      postedBy: req.user.id,
      minCgpa: minCgpa !== undefined ? minCgpa : 0,
      maxBacklogs: maxBacklogs !== undefined ? maxBacklogs : 999,
      allowedDepartments: allowedDepartments || [],
    });

    res.status(201).json({
      message: "Company published successfully",
      company,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate("postedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ companies });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Placement Cell: get eligibility + application stats for a company
const getCompanyAnalytics = async (req, res) => {
  try {
    const { companyId } = req.params;
    const company = await Company.findById(companyId);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const eligibilityQuery = {
      verificationStatus: "verified",
      cgpa: { $gte: company.minCgpa },
      backlogs: { $lte: company.maxBacklogs },
    };
    if (company.allowedDepartments.length > 0) {
      eligibilityQuery.department = { $in: company.allowedDepartments };
    }

    const eligibleCount = await StudentProfile.countDocuments(eligibilityQuery);
    const appliedCount = await Application.countDocuments({ company: companyId });
    const shortlistedCount = await Application.countDocuments({ company: companyId, status: "shortlisted" });
    const rejectedCount = await Application.countDocuments({ company: companyId, status: "rejected" });

    res.status(200).json({
      companyName: company.name,
      eligibleCount,
      appliedCount,
      shortlistedCount,
      rejectedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch analytics" });
  }
};

module.exports = { createCompany, getCompanies, getCompanyAnalytics };