const skillsList = require("../utils/skillsList");

// Simple rule-based AI scoring system
exports.getCareerRecommendation = async (req, res) => {
  try {
    const { skills } = req.body;

    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({
        message: "Skills must be provided as an array"
      });
    }

    // Normalize skills to lowercase
    const userSkills = skills.map(skill => skill.toLowerCase());

    // Career scoring system
    const careerPaths = {
      "Web Developer": ["html", "css", "javascript", "react", "node", "express"],
      "Data Analyst": ["python", "sql", "power bi", "excel", "pandas"],
      "Cloud Engineer": ["aws", "azure", "docker", "kubernetes", "devops"],
      "Cybersecurity Analyst": ["networking", "linux", "cybersecurity", "ethical hacking"],
      "AI/ML Engineer": ["python", "machine learning", "tensorflow", "deep learning"]
    };

    let results = [];

    for (let career in careerPaths) {
      let requiredSkills = careerPaths[career];
      let matchCount = 0;

      requiredSkills.forEach(skill => {
        if (userSkills.includes(skill)) {
          matchCount++;
        }
      });

      let score = (matchCount / requiredSkills.length) * 100;

      results.push({
        career,
        matchPercentage: score.toFixed(2)
      });
    }

    // Sort by best match
    results.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.status(200).json({
      message: "Career recommendations generated successfully",
      recommendations: results
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};