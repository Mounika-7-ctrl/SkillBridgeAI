const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  matchScore: Number,
  matchedSkills: [String],
  missingSkills: [String],
  suggestedJobs: [String],
  recommendedCourses: [String]
});

module.exports = mongoose.model("Resume", resumeSchema);