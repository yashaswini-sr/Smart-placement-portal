const archiver = require("archiver");
const axios = require("axios");
const Application = require("../models/Application");
const Company = require("../models/Company");
const StudentProfile = require("../models/StudentProfile");

// Student applies to a company — eligibility checked automatically
exports.applyToCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const userId = req.user.id;

    const profile = await StudentProfile.findOne({ user: userId });
    if (!profile) {
      return res.status(400).json({ message: "Please complete your profile first" });
    }

    if (profile.verificationStatus !== "verified") {
      return res.status(403).json({
        message: "Your profile is not verified yet. Ask your mentor to verify it before applying.",
      });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }
    const deadlineEnd = new Date(company.applicationDeadline);
    deadlineEnd.setHours(23, 59, 59, 999);
    if (new Date() > deadlineEnd) {
      return res.status(403).json({ message: "Applications are closed for this company" });
    }

    // Automatic eligibility check
    const reasons = [];
    if (profile.cgpa < company.minCgpa) {
      reasons.push(`Requires CGPA ≥ ${company.minCgpa}, you have ${profile.cgpa}`);
    }
    if (profile.backlogs > company.maxBacklogs) {
      reasons.push(`Requires ≤ ${company.maxBacklogs} backlogs, you have ${profile.backlogs}`);
    }
    if (
      company.allowedDepartments.length > 0 &&
      !company.allowedDepartments.includes(profile.department)
    ) {
      reasons.push(`Only open to: ${company.allowedDepartments.join(", ")}`);
    }

    if (reasons.length > 0) {
      return res.status(403).json({
        message: "You are not eligible for this company",
        reasons,
      });
    }

    if (!profile.resumeUrl) {
      return res.status(400).json({ message: "Please upload a resume before applying" });
    }

    const application = await Application.create({
      student: userId,
      company: companyId,
      resumeUrlSnapshot: profile.resumeUrl,
    });

    // Update placement status
    if (profile.placementStatus === "not_applied") {
      profile.placementStatus = "applied";
      await profile.save();
    }

    res.status(201).json({ message: "Applied successfully", application });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "You have already applied to this company" });
    }
    res.status(500).json({ message: err.message || "Failed to apply" });
  }
};

// Check eligibility WITHOUT applying (used to show status on company cards)
exports.checkEligibility = async (req, res) => {
  try {
    const { companyId } = req.params;
    const userId = req.user.id;

    const profile = await StudentProfile.findOne({ user: userId });
    const company = await Company.findById(companyId);

    if (!profile) {
      return res.status(200).json({ eligible: false, reason: "Complete your profile first" });
    }
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }
    const deadlineEnd = new Date(company.applicationDeadline);
    deadlineEnd.setHours(23, 59, 59, 999);
    if (new Date() > deadlineEnd) {
      return res.status(200).json({ eligible: false, closed: true, reasons: ["Applications closed"] });
    }
    if (profile.verificationStatus !== "verified") {
      return res.status(200).json({ eligible: false, reason: "Profile not verified yet" });
    }

    const reasons = [];
    if (profile.cgpa < company.minCgpa) reasons.push(`Needs CGPA ≥ ${company.minCgpa}`);
    if (profile.backlogs > company.maxBacklogs) reasons.push(`Needs ≤ ${company.maxBacklogs} backlogs`);
    if (company.allowedDepartments.length > 0 && !company.allowedDepartments.includes(profile.department)) {
      reasons.push(`Not open to your department`);
    }

    const existingApplication = await Application.findOne({ student: userId, company: companyId });

    res.status(200).json({
      eligible: reasons.length === 0,
      reasons,
      alreadyApplied: !!existingApplication,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to check eligibility" });
  }
};

// Student's own applications
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate("company", "name roleOffered package");
    res.status(200).json({ applications });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applications" });
  }
};

// Recruiter: view applicants for their linked company
exports.getApplicantsForCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const company = await Company.findById(companyId);

    if (!company) return res.status(404).json({ message: "Company not found" });
    if (String(company.linkedRecruiter) !== String(req.user.id)) {
      return res.status(403).json({ message: "You do not have access to this company's applicants" });
    }

    const applications = await Application.find({ company: companyId })
      .populate("student", "name email");

    res.status(200).json({ applications });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applicants" });
  }
};

// Recruiter: update application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const application = await Application.findById(applicationId).populate("company");
    if (!application) return res.status(404).json({ message: "Application not found" });

    if (String(application.company.linkedRecruiter) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    application.status = status;
    await application.save();

    res.status(200).json({ message: "Status updated", application });
  } catch (err) {
    res.status(500).json({ message: "Failed to update status" });
  }
};
exports.getApplicantsReport = async (req, res) => {
  try {
    const apps = (await Application.find({ company: req.params.companyId }).populate("student", "name email"))
      .filter((a) => a.student);
    const profiles = await StudentProfile.find({ user: { $in: apps.map((a) => a.student._id) } })
      .select("user usn department cgpa");
    const byUser = Object.fromEntries(profiles.map((p) => [String(p.user), p]));
    const rows = apps.map((a) => {
      const p = byUser[String(a.student._id)] || {};
      return {
        name: a.student.name,
        usn: p.usn || "",
        email: a.student.email,
        department: p.department || "",
        cgpa: p.cgpa ?? "",
        status: a.status,
        appliedAt: a.createdAt,
      };
    });
    res.status(200).json({ rows });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applicants report" });
  }
};

// Recruiter: bulk download all resumes for a company as ZIP
exports.downloadBulkResumes = async (req, res) => {
  console.log("Bulk download started for company:", req.params.companyId);
  try {
    const { companyId } = req.params;
    const company = await Company.findById(companyId);
    console.log("Company found:", company?.name);

    if (!company) return res.status(404).json({ message: "Company not found" });
    if (String(company.linkedRecruiter) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const applications = await Application.find({ company: companyId }).populate("student", "name");
    console.log("Applications found:", applications.length);

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${company.name}_resumes.zip"`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(res);

    for (const app of applications) {
      try {
        console.log("Fetching resume for:", app.student.name, app.resumeUrlSnapshot);
        const response = await axios.get(app.resumeUrlSnapshot, { responseType: "arraybuffer" });
        const safeName = app.student.name.replace(/[^a-zA-Z0-9]/g, "_");
        archive.append(Buffer.from(response.data), { name: `${safeName}_resume.pdf` });
        console.log("Added to zip:", safeName);
      } catch (fetchErr) {
        console.error("Failed to fetch resume for", app.student.name, ":", fetchErr.message);
        continue;
      }
    }

    archive.finalize();
    console.log("ZIP finalized");
  } catch (err) {
    console.error("Bulk Download Error:", err.message);
    console.error("Full error:", err);
    res.status(500).json({ message: err.message || "Failed to create ZIP" });
  }
};