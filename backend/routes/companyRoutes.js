const express = require("express");

const {
  createCompany,
  getCompanies,
  getCompanyAnalytics,
} = require("../controllers/companyController");

const {
  protect,
  restrictTo,
} = require("../middleware/authMiddleware");

const router = express.Router();

router
  .route("/")
  .get(protect, getCompanies)
  .post(protect, restrictTo("placement_cell"), createCompany);

router.get(
  "/:companyId/analytics",
  protect,
  restrictTo("placement_cell"),
  getCompanyAnalytics
);

module.exports = router;