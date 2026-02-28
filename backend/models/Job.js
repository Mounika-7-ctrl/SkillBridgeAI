const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: String,
  requiredSkills: {
    type: [String],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);