const streamifier = require("streamifier");
const PDFDocument = require("pdfkit");

const pdfParse = require("pdf-parse");

const cloudinary = require("../config/cloudinary");
const { callGemini } = require("../config/gemini");
const ResumeBuilder = require("../models/ResumeBuilder");


// ============================================================
// Upload image to Cloudinary
// ============================================================

const uploadImageToCloudinary = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        folder: "resume_photos",
        public_id: filename,
      },
      (error, result) =>
        error ? reject(error) : resolve(result)
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};


// ============================================================
// Save / Update Resume Data
// ============================================================

exports.saveResumeData = async (req, res) => {
  try {
    const userId = req.user.id;
    const body = req.body;

    const education = body.education
      ? JSON.parse(body.education)
      : [];

    const skillCategories = body.skillCategories
      ? JSON.parse(body.skillCategories)
      : [];

    const projects = body.projects
      ? JSON.parse(body.projects)
      : [];

    const certifications = body.certifications
      ? JSON.parse(body.certifications)
      : [];

    const hackathons = body.hackathons
      ? JSON.parse(body.hackathons)
      : [];

    const seminars = body.seminars
      ? JSON.parse(body.seminars)
      : [];

    const industrialVisits = body.industrialVisits
      ? JSON.parse(body.industrialVisits)
      : [];

    const achievements = body.achievements
      ? JSON.parse(body.achievements)
      : [];

    const personalDetails = body.personalDetails
      ? JSON.parse(body.personalDetails)
      : {};

    let photoUrl;

    if (req.file) {
      const uploadResult = await uploadImageToCloudinary(
        req.file.buffer,
        `photo_${userId}_${Date.now()}`
      );

      photoUrl = uploadResult.secure_url;
    }

    let resume = await ResumeBuilder.findOne({
      user: userId,
    });

    const data = {
      name: body.name || "",
      address: body.address || "",
      mobile: body.mobile || "",
      email: body.email || "",

      githubLink: body.githubLink || "",
      linkedinLink: body.linkedinLink || "",
      leetcodeLink: body.leetcodeLink || "",

      careerObjective: body.careerObjective || "",
      stylePrompt: body.stylePrompt || "",

      education,
      skillCategories,
      projects,
      certifications,
      hackathons,
      seminars,
      industrialVisits,
      achievements,
      personalDetails,
    };

    if (photoUrl) {
      data.photoUrl = photoUrl;
    }

    if (resume) {
      Object.assign(resume, data);
      await resume.save();
    } else {
      resume = await ResumeBuilder.create({
        user: userId,
        ...data,
      });
    }

    res.status(200).json({
      message: "Resume data saved",
      resume,
    });

} catch (err) {
  console.error("Save Resume Error:", err.message);

  res.status(500).json({
    message: err.message || "Failed to save resume data",
  });
}
};


// ============================================================
// Shared PDF Renderer
// ============================================================

const renderResumePdfFromData = async (
  res,
  data,
  filename
) => {

  const doc = new PDFDocument({
    margin: 40,
    size: "A4",
  });

  res.setHeader(
    "Content-Type",
    "application/pdf"
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}.pdf"`
  );

  doc.pipe(res);

  const pageWidth = doc.page.width - 80;

  // ----------------------------------------------------------
  // Header
  // ----------------------------------------------------------

  doc
    .fontSize(16)
    .font("Helvetica-Bold")
    .text(
      (data.name || "").toUpperCase(),
      {
        width: pageWidth,
      }
    );

  doc
    .font("Helvetica")
    .fontSize(9);

  if (data.address) {
    doc.text(
      `Address: ${data.address}`,
      { width: pageWidth }
    );
  }

  if (data.mobile) {
    doc.text(
      `Mobile No: ${data.mobile}`,
      { width: pageWidth }
    );
  }

  if (data.email) {
    doc.text(
      `Email ID: ${data.email}`,
      { width: pageWidth }
    );
  }

  const links = [
    data.linkedinLink,
    data.githubLink,
    data.leetcodeLink,
  ].filter(Boolean);

  if (links.length) {
    doc
      .fillColor("blue")
      .text(
        links.join("   |   "),
        { width: pageWidth }
      );
  }

  doc.fillColor("black");

  doc.moveDown();

  doc
    .moveTo(40, doc.y)
    .lineTo(555, doc.y)
    .stroke();

  doc.moveDown(0.5);


  // ----------------------------------------------------------
  // Section Header Helper
  // ----------------------------------------------------------

  const sectionHeader = (title) => {

    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text(title);

    doc
      .moveTo(40, doc.y)
      .lineTo(555, doc.y)
      .stroke();

    doc.moveDown(0.3);

    doc
      .font("Helvetica")
      .fontSize(10);
  };


  // ----------------------------------------------------------
  // Career Objective
  // ----------------------------------------------------------

  if (data.careerObjective) {

    sectionHeader("CAREER OBJECTIVE");

    doc.text(data.careerObjective);

    doc.moveDown();
  }


  // ----------------------------------------------------------
  // Education
  // ----------------------------------------------------------

  if (data.education?.length) {

    sectionHeader("EDUCATION QUALIFICATION");

    data.education.forEach((edu) => {

      doc
        .font("Helvetica-Bold")
        .text(`• ${edu.degree || ""}`);

      doc
        .font("Helvetica")
        .text(
          `   ${edu.institution || ""}`
        );

      doc.text(
        `   ${edu.scoreLabel || ""}: ${
          edu.score || ""
        }, ${edu.year || ""}`
      );

      doc.moveDown(0.3);
    });

    doc.moveDown(0.3);
  }


  // ----------------------------------------------------------
  // Technical Skills
  // ----------------------------------------------------------

  if (data.skillCategories?.length) {

    sectionHeader("TECHNICAL SKILLS");

    data.skillCategories.forEach((cat) => {

      doc
        .font("Helvetica-Bold")
        .text(
          `${cat.category}: `,
          { continued: true }
        );

      doc
        .font("Helvetica")
        .text(cat.skills || "");
    });

    doc.moveDown();
  }


  // ----------------------------------------------------------
  // Projects
  // ----------------------------------------------------------

  if (data.projects?.length) {

    sectionHeader("PROJECT");

    data.projects.forEach((proj) => {

      doc
        .font("Helvetica-Bold")
        .text(
          `• Title: ${proj.title || ""}`
        );

      (proj.bullets || []).forEach((bullet) => {

        doc
          .font("Helvetica")
          .text(`   o ${bullet}`);
      });

      if (proj.techStack) {

        doc
          .font("Helvetica-Bold")
          .text(
            `   o Tech Stack: `,
            { continued: true }
          )
          .font("Helvetica")
          .text(proj.techStack);
      }

      doc.moveDown(0.3);
    });

    doc.moveDown(0.3);
  }


  // ----------------------------------------------------------
  // List Section Helper
  // ----------------------------------------------------------

  const listSection = (label, items) => {

    if (!items || items.length === 0) {
      return;
    }

    doc
      .font("Helvetica-Bold")
      .text(`${label}:`);

    items.forEach((item) => {

      const text =
        typeof item === "string"
          ? item
          : item.text || "";

      doc
        .font("Helvetica")
        .text(`   o ${text}`);
    });
  };


  // ----------------------------------------------------------
  // Co-curricular Activities
  // ----------------------------------------------------------

  if (
    data.certifications?.length ||
    data.hackathons?.length ||
    data.seminars?.length ||
    data.industrialVisits?.length ||
    data.achievements?.length
  ) {

    sectionHeader(
      "CO-CURRICULAR & EXTRA-CURRICULAR ACTIVITIES"
    );

    listSection(
      "Online courses and certifications",
      data.certifications
    );

    listSection(
      "Hackathons",
      data.hackathons
    );

    listSection(
      "Seminars/Webinars/Workshops",
      data.seminars
    );

    listSection(
      "Industrial Visits",
      data.industrialVisits
    );

    listSection(
      "Achievements",
      data.achievements
    );

    doc.moveDown();
  }


  // ----------------------------------------------------------
  // Personal Details
  // ----------------------------------------------------------

  if (data.personalDetails) {

    sectionHeader("PERSONAL DETAILS");

    const pd = data.personalDetails;

    if (pd.dob) {
      doc.text(`DOB: ${pd.dob}`);
    }

    if (pd.gender) {
      doc.text(`Gender: ${pd.gender}`);
    }

    if (pd.nationality) {
      doc.text(
        `Nationality: ${pd.nationality}`
      );
    }

    if (pd.permanentAddress) {
      doc.text(
        `Permanent Address: ${pd.permanentAddress}`
      );
    }

    if (pd.languages) {
      doc.text(
        `Linguistic Competency: ${pd.languages}`
      );
    }

    if (pd.hobbies) {
      doc.text(
        `Hobbies: ${pd.hobbies}`
      );
    }
  }

  doc.end();
};


// ============================================================
// Generate Normal Resume PDF
// ============================================================

exports.generateResumePdf = async (req, res) => {

  try {

    const resume = await ResumeBuilder.findOne({
      user: req.user.id,
    });

    if (!resume) {

      return res.status(404).json({
        message:
          "No resume data found. Fill the form first.",
      });
    }

    // --------------------------------------------------------
    // Ask Gemini to polish content
    // --------------------------------------------------------

    const prompt = `
You are a professional resume writer.

Based on the raw input below, produce polished,
concise, ATS-friendly resume content.

Follow this style instruction:
"${resume.stylePrompt || "clean and professional"}"

Return ONLY valid JSON.
Do not use markdown.
Do not use code fences.

Return exactly this shape:

{
  "careerObjective": "a polished 2-3 line career objective",
  "projects": [
    {
      "title": "",
      "techStack": "",
      "bullets": ["...", "...", "..."]
    }
  ]
}

Raw career objective:
${resume.careerObjective || ""}

Raw projects:
${JSON.stringify(resume.projects || [])}
`;

    let polished;

    try {

      const raw = await callGemini(prompt);

      const cleaned = raw
        .replace(/```json|```/g, "")
        .trim();

      polished = JSON.parse(cleaned);

    } catch (aiErr) {

      polished = {
        careerObjective:
          resume.careerObjective || "",

        projects: (
          resume.projects || []
        ).map((p) => ({
          ...p,
          bullets: p.bullets?.length
            ? p.bullets
            : [p.description || ""],
        })),
      };
    }


    // --------------------------------------------------------
    // Merge polished content with saved data
    // --------------------------------------------------------

    const pdfData = {
      ...resume.toObject(),

      careerObjective:
        polished.careerObjective ||
        resume.careerObjective,

      projects:
        polished.projects ||
        resume.projects,
    };


    await renderResumePdfFromData(
      res,
      pdfData,
      `${resume.name || "resume"}_resume`
    );

  } catch (err) {

    res.status(500).json({
      message:
        err.message ||
        "Failed to generate resume PDF",
    });
  }
};


// ============================================================
// Tailor Existing Resume Using Job Description
// ============================================================

exports.tailorResume = async (req, res) => {
    console.log("TAILOR FUNCTION CALLED");
  console.log("Uploaded file:", req.file?.originalname);
  console.log("Job description:", req.body.jobDescription);

  try {

    // --------------------------------------------------------
    // Check uploaded resume
    // --------------------------------------------------------

    if (!req.file) {

      return res.status(400).json({
        message:
          "Please upload your existing resume PDF",
      });
    }


    // --------------------------------------------------------
    // Check Job Description
    // --------------------------------------------------------

    const { jobDescription } = req.body;

    if (!jobDescription) {

      return res.status(400).json({
        message:
          "Please paste the job description",
      });
    }


    // --------------------------------------------------------
    // Extract text from uploaded PDF
    // --------------------------------------------------------

    const parsedPdf = await pdfParse(
      req.file.buffer
    );

    const resumeText = parsedPdf.text;


    // --------------------------------------------------------
    // Send Resume + JD to Gemini
    // --------------------------------------------------------

    const prompt = `
You are a professional resume writer.

Below is the raw extracted text of a student's
existing resume, followed by a job description.

Your task:

1. Extract the structured information from the resume.
2. Rewrite the career objective and project bullet
   points to naturally emphasize skills and keywords
   relevant to the job description.
3. DO NOT invent false experience.
4. Reorder or emphasize skills that match the job
   description only when they are genuinely present
   in the original resume.

Return ONLY valid JSON.

Do not use markdown.
Do not use code fences.

Return exactly this shape:

{
  "name": "",
  "address": "",
  "mobile": "",
  "email": "",
  "githubLink": "",
  "linkedinLink": "",
  "leetcodeLink": "",
  "careerObjective": "",

  "education": [
    {
      "degree": "",
      "institution": "",
      "scoreLabel": "",
      "score": "",
      "year": ""
    }
  ],

  "skillCategories": [
    {
      "category": "",
      "skills": ""
    }
  ],

  "projects": [
    {
      "title": "",
      "techStack": "",
      "bullets": ["", ""]
    }
  ],

  "certifications": [],
  "hackathons": [],
  "seminars": [],
  "industrialVisits": [],
  "achievements": [],

  "personalDetails": {
    "dob": "",
    "gender": "",
    "nationality": "",
    "permanentAddress": "",
    "languages": "",
    "hobbies": ""
  }
}

RESUME TEXT:

${resumeText}

JOB DESCRIPTION:

${jobDescription}
`;


    // --------------------------------------------------------
    // Gemini processing
    // --------------------------------------------------------

    const raw = await callGemini(prompt);

    const cleaned = raw
      .replace(/```json|```/g, "")
      .trim();

    const tailoredData = JSON.parse(cleaned);


    // --------------------------------------------------------
    // Generate Tailored PDF
    // --------------------------------------------------------

    await renderResumePdfFromData(
      res,
      tailoredData,
      `${tailoredData.name || "tailored"}_resume`
    );

  } catch (err) {

  console.error("Tailor Resume Error:", err.message);
  console.error("Full Error:", err.response?.data || err);

  res.status(500).json({
    message:
      err.message ||
      "Failed to tailor resume",
  });
}
};


// ============================================================
// Get Saved Resume Data
// ============================================================

exports.getResumeData = async (req, res) => {

  try {

    const resume = await ResumeBuilder.findOne({
      user: req.user.id,
    });

    res.status(200).json({
      resume: resume || null,
    });

  } catch (err) {

    res.status(500).json({
      message:
        "Failed to fetch resume data",
    });
  }
};

// ATS Analyzer: upload resume + paste JD → get score, matched/missing keywords, suggestions
exports.analyzeResume = async (req, res) => {
  console.log("Analyze endpoint hit, file:", req.file?.filename, "JD length:", req.body.jobDescription?.length);
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload your resume PDF" });
    }
    const { jobDescription } = req.body;
    if (!jobDescription) {
      return res.status(400).json({ message: "Please paste the job description" });
    }

    console.log("Parsing PDF...");
    const parsedPdf = await pdfParse(req.file.buffer);
    const resumeText = parsedPdf.text;
    console.log("Resume text extracted, length:", resumeText.length);

    const prompt = `
You are an ATS (Applicant Tracking System) resume scanner. Compare the resume text against the job description below and evaluate the match.

Return ONLY valid JSON (no markdown, no code fences) in exactly this shape:
{
  "atsScore": 0,
  "matchedKeywords": ["...", "..."],
  "missingKeywords": ["...", "..."],
  "formattingIssues": ["...", "..."],
  "suggestions": ["...", "..."],
  "overallSummary": "a 2-3 line honest assessment of the match"
}

Rules for scoring:
- atsScore is 0-100, based on how well the resume's skills/experience/keywords align with the job description's requirements.
- matchedKeywords: important skills/terms from the JD that ARE present in the resume.
- missingKeywords: important skills/terms from the JD that are NOT present in the resume, but likely should be if the candidate has that experience.
- formattingIssues: any ATS-unfriendly formatting you notice.
- suggestions: specific, actionable improvements.
- Be honest and specific — do not inflate the score to be encouraging.

RESUME TEXT:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

    console.log("Calling Gemini API...");
    const raw = await callGemini(prompt);
    console.log("Gemini response received, length:", raw.length);
    
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(cleaned);
    console.log("Analysis parsed successfully");

    res.status(200).json({ analysis });
  } catch (err) {
    console.error("Analyze Resume Error:", err.message);
    console.error("Full error:", err);
    res.status(500).json({ message: err.message || "Failed to analyze resume" });
  }
};