const Assessment = require("../models/Assessment");

// ==========================================
// CREATE ASSESSMENT
// ==========================================
exports.createAssessment = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const assessment = await Assessment.create({
      ...req.body,
      createdBy: adminId,
    });

    return res.status(201).json({
      success: true,
      assessment,
    });
  } catch (error) {
    console.error(
      "Create Assessment Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ALL ASSESSMENTS
// ONLY CURRENT ADMIN
// ==========================================
exports.getAssessments = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const assessments =
      await Assessment.find({
        createdBy: adminId,
      })
        .populate("questions")
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    console.error(
      "Get Assessments Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ASSESSMENT BY ID
// ==========================================
exports.getAssessmentById = async (
  req,
  res
) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const assessment =
      await Assessment.findOne({
        _id: req.params.id,
        createdBy: adminId,
      }).populate("questions");

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message:
          "Assessment not found or you do not have access",
      });
    }

    return res.status(200).json({
      success: true,
      assessment,
    });
  } catch (error) {
    console.error(
      "Get Assessment Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};