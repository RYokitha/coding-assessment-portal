const express = require("express");

const router = express.Router();

const {
  createResult,
  getResults,
  deleteAllResults,
} = require("../controllers/resultController");

const {
  protect,
} = require("../middleware/authMiddleware");

// ==========================================
// STUDENT SUBMITS RESULT
// ==========================================
router.post(
  "/",
  createResult
);

// ==========================================
// ADMIN GETS SUBMISSIONS
// ==========================================
router.get(
  "/",
  protect,
  getResults
);

// ==========================================
// DELETE ALL RESULTS
// DEVELOPMENT ONLY
// ==========================================
router.delete(
  "/",
  protect,
  deleteAllResults
);

module.exports = router;