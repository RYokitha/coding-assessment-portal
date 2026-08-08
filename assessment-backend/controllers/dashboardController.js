const Student = require("../models/Student");
const Question = require("../models/Question");
const Assessment = require("../models/Assessment");
const Result = require("../models/Result");

// ==========================================
// ADMIN DASHBOARD
// ==========================================
exports.getDashboard = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    // ----------------------------------------
    // Check admin authentication
    // ----------------------------------------
    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    // ----------------------------------------
    // Questions created by this admin
    // ----------------------------------------
    const totalQuestions =
      await Question.countDocuments({
        createdBy: adminId,
      });

    // ----------------------------------------
    // Assessments created by this admin
    // ----------------------------------------
    const adminAssessments =
      await Assessment.find({
        createdBy: adminId,
      }).select("_id questions");

    const assessmentIds =
      adminAssessments.map(
        (assessment) => assessment._id
      );

    // ----------------------------------------
    // Get question IDs from this admin's
    // assessments
    // ----------------------------------------
    const questionIds = [];

    adminAssessments.forEach((assessment) => {
      assessment.questions.forEach((question) => {
        questionIds.push(question);
      });
    });

    // ----------------------------------------
    // Number of assessments
    // ----------------------------------------
    const totalAssessments =
      adminAssessments.length;

    // ----------------------------------------
    // Results belonging to this admin's
    // assessments
    // ----------------------------------------
    const results =
      await Result.find({
        assessment: {
          $in: assessmentIds,
        },
      }).select("student");

    // ----------------------------------------
    // Unique students who submitted
    // to this admin's assessments
    // ----------------------------------------
    const studentIds = [
      ...new Set(
        results.map((result) =>
          result.student.toString()
        )
      ),
    ];

    const totalStudents =
      studentIds.length;

    // ----------------------------------------
    // Total submissions
    // ----------------------------------------
    const totalResults = results.length;

    // ----------------------------------------
    // Assessment overview
    // ----------------------------------------
    const assessmentOverview =
      await Promise.all(
        adminAssessments.map(
          async (assessment) => {
            const assessmentResults =
              await Result.find({
                assessment:
                  assessment._id,
              }).select("student");

            const uniqueStudents = [
              ...new Set(
                assessmentResults.map(
                  (result) =>
                    result.student.toString()
                )
              ),
            ];

            return {
              assessmentId:
                assessment._id,

              questions:
                assessment.questions.length,

              students:
                uniqueStudents.length,

              submissions:
                assessmentResults.length,
            };
          }
        )
      );

    // ----------------------------------------
    // Response
    // ----------------------------------------
    return res.status(200).json({
      success: true,

      dashboard: {
        totalQuestions,
        totalAssessments,
        totalStudents,
        totalResults,

        assessmentOverview,
      },
    });
  } catch (error) {
    console.error(
      "Dashboard Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};