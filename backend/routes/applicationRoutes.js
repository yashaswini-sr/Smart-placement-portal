const express = require("express");

const router = express.Router();

const {
protect,
restrictTo,
} = require("../middleware/authMiddleware");

const {
applyToCompany,
checkEligibility,
getMyApplications,
getApplicantsForCompany,
updateApplicationStatus,
downloadBulkResumes,
getApplicantsReport,
} = require("../controllers/applicationController");

// Student routes
router.post(
"/apply/:companyId",
protect,
restrictTo("student"),
applyToCompany
);

router.get(
"/check-eligibility/:companyId",
protect,
restrictTo("student"),
checkEligibility
);

router.get(
"/my-applications",
protect,
restrictTo("student"),
getMyApplications
);

// Recruiter routes
router.get(
"/company/:companyId",
protect,
restrictTo("recruiter"),
getApplicantsForCompany
);

router.patch(
"/:applicationId/status",
protect,
restrictTo("recruiter"),
updateApplicationStatus
);

router.get(
"/company/:companyId/download-all",
protect,
restrictTo("recruiter"),
downloadBulkResumes
);

// Placement cell routes
router.get(
"/report/:companyId",
protect,
restrictTo("placement_cell"),
getApplicantsReport
);

module.exports = router;
