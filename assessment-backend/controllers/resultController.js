const Result = require("../models/Result");
const Question = require("../models/Question");
const Assessment = require("../models/Assessment");

const {
  executeCode,
} = require("../services/codeExecutor");

// ==========================================
// SUBMIT ASSESSMENT
// ==========================================
exports.createResult = async (req, res) => {
  try {
    const {
      student,
      assessment,
      answers,
      language,
    } = req.body;

    if (!student) {
      return res.status(400).json({
        success: false,
        message: "Student is required",
      });
    }

    if (!assessment) {
      return res.status(400).json({
        success: false,
        message: "Assessment is required",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be an array",
      });
    }

    const assessmentData =
      await Assessment.findById(assessment);

    if (!assessmentData) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found",
      });
    }

    // ==========================================
    // CHECK ATTEMPTS
    // ==========================================

    const previousAttempts =
      await Result.countDocuments({
        student,
        assessment,
      });

    const attemptNumber =
      previousAttempts + 1;

    const attemptLimit =
      assessmentData.attemptLimit || 3;

    if (attemptNumber > attemptLimit) {
      return res.status(400).json({
        success: false,
        message:
          `Attempt limit reached. You can only attempt this assessment ${attemptLimit} times.`,
      });
    }

    // ==========================================
    // EVALUATION
    // ==========================================

    let score = 0;
    let totalMarks = 0;

    const evaluatedAnswers = [];

    for (const answer of answers) {
      const question =
        await Question.findById(
          answer.question
        );

      if (!question) {
        continue;
      }

      totalMarks += question.marks || 0;

      const testCases =
        question.testCases || [];

      let passedTestCases = 0;

      for (const testCase of testCases) {
        try {
          const execution =
            await executeCode({
              sourceCode:
                answer.selectedAnswer || "",

              language:
                language || "Python",

              input:
                testCase.input,

              expectedOutput:
                testCase.output,

              timeLimit:
                question.timeLimit || 2,
            });

          if (
            execution.status &&
            execution.status.id === 3
          ) {
            passedTestCases++;
          }
        } catch (error) {
          console.error(
            "Execution error:",
            error.message
          );
        }
      }

      let questionScore = 0;

      if (testCases.length > 0) {
        questionScore = Math.round(
          (passedTestCases /
            testCases.length) *
            question.marks
        );
      }

      score += questionScore;

      evaluatedAnswers.push({
        question: question._id,

        selectedAnswer:
          answer.selectedAnswer || "",

        passedTestCases,

        totalTestCases:
          testCases.length,
      });
    }

    // ==========================================
    // FINAL RESULT
    // ==========================================

    const percentage =
      totalMarks > 0
        ? Math.round(
            (score / totalMarks) * 100
          )
        : 0;

    const status =
      percentage >= 50
        ? "Pass"
        : "Fail";

    // ==========================================
    // SAVE
    // ==========================================

    const result =
      await Result.create({
        student,
        assessment,

        answers:
          evaluatedAnswers,

        score,

        totalMarks,

        percentage,

        status,

        attemptNumber,
      });

    return res.status(201).json({
      success: true,

      message:
        "Assessment submitted successfully",

      result,

      attemptNumber,

      attemptLimit,

      score,

      totalMarks,

      percentage,

      status,
    });
  } catch (error) {
    console.error(
      "Create Result Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET RESULTS
// ONLY CURRENT ADMIN'S RESULTS
// ==========================================
exports.getResults = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message:
          "Admin authentication required",
      });
    }

    // Find assessments belonging to this admin
    const adminAssessments =
      await Assessment.find({
        createdBy: adminId,
      }).select("_id");

    const assessmentIds =
      adminAssessments.map(
        (assessment) => assessment._id
      );

    // Get results only for those assessments
    const results =
      await Result.find({
        assessment: {
          $in: assessmentIds,
        },
      })
        .populate(
          "student",
          "name email"
        )
        .populate("assessment")
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error(
      "Get Results Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE ALL RESULTS
// DEVELOPMENT ONLY
// ==========================================
exports.deleteAllResults = async (
  req,
  res
) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message:
          "Admin authentication required",
      });
    }

    const assessments =
      await Assessment.find({
        createdBy: adminId,
      }).select("_id");

    const assessmentIds =
      assessments.map(
        (assessment) => assessment._id
      );

    await Result.deleteMany({
      assessment: {
        $in: assessmentIds,
      },
    });

    return res.status(200).json({
      success: true,
      message:
        "Your assessment results deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete Results Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};