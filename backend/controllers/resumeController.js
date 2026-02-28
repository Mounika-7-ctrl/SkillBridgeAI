const pdf = require("pdf-parse");
const fs = require("fs");

// Comprehensive skills list for matching
const skillsList = [
  // Frontend
  "react", "reactjs", "angular", "vue", "vuejs", "javascript", "js", "typescript", "ts",
  "html", "css", "sass", "less", "bootstrap", "tailwind", "materialui", "redux",
  "nextjs", "next.js", "jquery", "webpack", "babel",
  
  // Backend
  "node", "nodejs", "express", "expressjs", "python", "django", "flask", "ruby", "rails",
  "java", "spring", "springboot", "c#", "csharp", "php", "laravel", "go", "golang", "rust",
  
  // Databases
  "mongodb", "mysql", "postgresql", "postgres", "redis", "oracle", "sqlite", "firebase",
  "dynamodb", "elasticsearch",
  
  // Cloud & DevOps
  "aws", "amazon web services", "azure", "gcp", "google cloud", "docker", "kubernetes",
  "k8s", "jenkins", "terraform", "ansible", "ci/cd", "devops",
  
  // Tools & Others
  "git", "github", "gitlab", "bitbucket", "jira", "agile", "scrum", "rest api", "graphql",
  "linux", "unix", "bash", "shell", "nginx", "apache", "microservices",
  "machine learning", "ml", "deep learning", "ai", "artificial intelligence",
  "data analysis", "data science", "tableau", "powerbi", "sql", "nosql",
  "testing", "selenium", "jest", "cypress", "mocha", "chai",
  "restful", "api", "microservices", "architecture"
];

exports.uploadResume = async (req, res) => {
  try {
    console.log("Starting resume analysis...");
    let resumeText = "";
    let textSource = "";

    // Check if file was uploaded
    if (req.file) {
      console.log("Processing uploaded file:", req.file.originalname);
      textSource = "file upload";
      
      try {
        // Check if file exists
        if (!fs.existsSync(req.file.path)) {
          console.error("File not found at path:", req.file.path);
          return res.status(400).json({ message: "Uploaded file not found" });
        }

        // Read and extract text from PDF
        const dataBuffer = fs.readFileSync(req.file.path);
        
        if (!dataBuffer || dataBuffer.length === 0) {
          console.error("Empty file buffer");
          return res.status(400).json({ message: "Uploaded file is empty" });
        }

        const pdfData = await pdf(dataBuffer);
        
        if (!pdfData || !pdfData.text) {
          console.error("Could not extract text from PDF");
          return res.status(400).json({ message: "Could not extract text from PDF. Please ensure the PDF contains selectable text." });
        }
        
        resumeText = pdfData.text;
        console.log("Successfully extracted text. Length:", resumeText.length);
        
      } catch (pdfError) {
        console.error("PDF parsing error:", pdfError.message);
        return res.status(400).json({ 
          message: "Error parsing PDF file. Please ensure it's a valid PDF with selectable text.",
          error: pdfError.message 
        });
      }
    } else if (req.body.resumeText) {
      // Use text from request body if no file
      textSource = "request body";
      resumeText = req.body.resumeText;
      console.log("Using resume text from request body. Length:", resumeText.length);
    }

    if (!resumeText || resumeText.trim().length === 0) {
      console.log("No resume text found");
      return res.status(400).json({ message: "No resume content found. Please upload a valid resume." });
    }

    // Normalize text - keep it simple but effective
    const cleanText = resumeText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ");

    console.log("Analyzing skills from resume text...");

    const matchedSkills = new Set();
    const missingSkills = [];

    // Check each skill in the comprehensive list
    skillsList.forEach(skill => {
      // Handle multi-word skills differently
      if (skill.includes(" ")) {
        // For multi-word skills, check if the phrase exists
        if (cleanText.includes(skill)) {
          matchedSkills.add(skill);
        }
      } else {
        // For single-word skills, use word boundary
        const regex = new RegExp(`\\b${skill}\\b`, "i");
        if (regex.test(cleanText)) {
          matchedSkills.add(skill);
        }
      }
    });

    const matchedSkillsArray = Array.from(matchedSkills);
    console.log("Matched skills:", matchedSkillsArray.length);

    // If no skills matched, provide helpful feedback
    if (matchedSkillsArray.length === 0) {
      console.log("No skills matched from the resume");
      return res.status(200).json({
        matchScore: 0,
        matchedSkills: [],
        missingSkills: ["Could not identify technical skills from resume"],
        suggestedRoles: ["Unable to suggest roles - please ensure your resume contains clear skill descriptions"],
        recommendedCourses: ["Consider adding more technical skills to your resume"],
        message: "No skills detected. Please ensure your resume clearly lists your technical skills."
      });
    }

    // Calculate match score based on how many skills from a subset of common skills are matched
    const commonSkills = ["javascript", "react", "node", "python", "java", "aws", "sql", "git", "html", "css"];
    const matchedCommonSkills = commonSkills.filter(skill => matchedSkillsArray.includes(skill));
    const matchScore = Math.round((matchedCommonSkills.length / commonSkills.length) * 100);

    // Suggest roles based on matched skills
    const suggestedRoles = [];
    
    // Full Stack
    if (matchedSkills.has("react") && (matchedSkills.has("node") || matchedSkills.has("nodejs"))) {
      suggestedRoles.push("Full Stack Developer");
    }
    if (matchedSkills.has("angular") && (matchedSkills.has("node") || matchedSkills.has("nodejs"))) {
      suggestedRoles.push("Full Stack Developer");
    }
    
    // Frontend
    if (matchedSkills.has("react") && !matchedSkills.has("node") && !matchedSkills.has("nodejs")) {
      suggestedRoles.push("Frontend Developer");
    }
    if (matchedSkills.has("angular")) {
      suggestedRoles.push("Angular Developer");
    }
    if (matchedSkills.has("vue") || matchedSkills.has("vuejs")) {
      suggestedRoles.push("Vue.js Developer");
    }
    
    // Backend
    if (matchedSkills.has("java") || matchedSkills.has("spring")) {
      suggestedRoles.push("Java Developer");
    }
    if (matchedSkills.has("python") && (matchedSkills.has("django") || matchedSkills.has("flask"))) {
      suggestedRoles.push("Python Developer");
    }
    
    // Cloud/DevOps
    if (matchedSkills.has("aws") || matchedSkills.has("azure") || matchedSkills.has("gcp")) {
      suggestedRoles.push("Cloud Engineer");
    }
    if (matchedSkills.has("docker") || matchedSkills.has("kubernetes")) {
      suggestedRoles.push("DevOps Engineer");
    }
    
    // Data
    if (matchedSkills.has("sql") || matchedSkills.has("mysql") || matchedSkills.has("postgresql")) {
      suggestedRoles.push("Database Developer");
    }
    if (matchedSkills.has("machine learning") || matchedSkills.has("ml") || matchedSkills.has("python")) {
      suggestedRoles.push("ML Engineer");
    }

    // Get some common skills that weren't found for course recommendations
    const skillsToLearn = commonSkills
      .filter(skill => !matchedSkillsArray.includes(skill))
      .slice(0, 5);
    
    const recommendedCourses = skillsToLearn.map(skill => 
      `Complete ${skill.toUpperCase()} Course`
    );

    console.log("Analysis complete. Match score:", matchScore);

    return res.status(200).json({
      matchScore,
      matchedSkills: matchedSkillsArray,
      missingSkills: skillsToLearn.length > 0 ? skillsToLearn : ["No common skills missing"],
      suggestedRoles: suggestedRoles.length > 0 ? suggestedRoles : ["General Software Developer"],
      recommendedCourses: recommendedCourses.length > 0 ? recommendedCourses : ["Continue learning new technologies"],
      message: "Analysis completed successfully"
    });

  } catch (error) {
    console.error("Server error in resume analysis:", error);
    res.status(500).json({ 
      message: "Server error during analysis",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
