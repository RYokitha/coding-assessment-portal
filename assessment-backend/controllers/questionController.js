const Question = require("../models/Question");

// ==========================================
// GET ALL QUESTIONS FOR LOGGED-IN ADMIN
// ==========================================
exports.getQuestions = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const questions = await Question.find({
      createdBy: adminId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ONE QUESTION
// ==========================================
exports.getQuestionById = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const question = await Question.findOne({
      _id: req.params.id,
      createdBy: adminId,
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message:
          "Question not found or you do not have access to it",
      });
    }

    return res.status(200).json({
      success: true,
      question,
    });
  } catch (error) {
    console.error("Get Question Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// CREATE QUESTION
// ==========================================
exports.createQuestion = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const question = await Question.create({
      ...req.body,
      createdBy: adminId,
    });

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      question,
    });
  } catch (error) {
    console.error("Create Question Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE QUESTION
// ==========================================
exports.updateQuestion = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const updateData = {
      ...req.body,
    };

    // Never allow frontend to change owner
    delete updateData.createdBy;

    const question =
      await Question.findOneAndUpdate(
        {
          _id: req.params.id,
          createdBy: adminId,
        },
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!question) {
      return res.status(404).json({
        success: false,
        message:
          "Question not found or you do not have access to it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      question,
    });
  } catch (error) {
    console.error("Update Question Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE QUESTION
// ==========================================
exports.deleteQuestion = async (req, res) => {
  try {
    const adminId = req.admin?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const question =
      await Question.findOneAndDelete({
        _id: req.params.id,
        createdBy: adminId,
      });

    if (!question) {
      return res.status(404).json({
        success: false,
        message:
          "Question not found or you do not have access to it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error("Delete Question Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};