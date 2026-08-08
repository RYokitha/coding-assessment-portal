const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    // ==========================================
    // ADMIN OWNER
    // ==========================================
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      required: true,
    },

    totalMarks: {
      type: Number,
      default: 0,
    },

    attemptLimit: {
      type: Number,
      default: 3,
    },

    questions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Question",
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "Assessment",
    assessmentSchema
  );