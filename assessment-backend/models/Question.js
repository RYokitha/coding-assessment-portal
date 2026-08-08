const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    // Admin/teacher who created this question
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

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },

    marks: {
      type: Number,
      required: true,
      default: 10,
    },

    description: {
      type: String,
      required: true,
    },

    inputFormat: {
      type: String,
      default: "",
    },

    outputFormat: {
      type: String,
      default: "",
    },

    constraints: {
      type: String,
      default: "",
    },

    exampleInput: {
      type: String,
      default: "",
    },

    exampleOutput: {
      type: String,
      default: "",
    },

    explanation: {
      type: String,
      default: "",
    },

    // IMPORTANT:
    // Each test case must have input and output
    testCases: [
      {
        input: {
          type: String,
          required: true,
        },

        output: {
          type: String,
          required: true,
        },
      },
    ],

    languages: {
      type: [String],
      default: ["Python"],
    },

    timeLimit: {
      type: Number,
      default: 2,
    },

    attemptLimit: {
      type: Number,
      default: 3,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Question",
  questionSchema
);