const express = require("express");

const router = express.Router();

const {
  createAssessment,
  getAssessments,
  getAssessmentById,
} = require("../controllers/assessmentController");

const {
  protect,
} = require("../middleware/authMiddleware");

// Create assessment
router.post(
  "/",
  protect,
  createAssessment
);

// Get assessments for current admin
router.get(
  "/",
  protect,
  getAssessments
);

// Get one assessment
router.get(
  "/:id",
  protect,
  getAssessmentById
);

module.exports = router;