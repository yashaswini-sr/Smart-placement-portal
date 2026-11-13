const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const AptitudeQuestion = require("../models/AptitudeQuestion");
const AptitudeAttempt = require("../models/AptitudeAttempt");
const { callGemini } = require("../config/gemini");

// Placement Cell uploads a question bank file (PDF or DOCX) — Gemini extracts structured questions
exports.uploadQuestionBank = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a PDF or Word document" });
    }

    let rawText;
    const isPdf = req.file.mimetype === "application/pdf";
    const isDocx =
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (isPdf) {
      const parsed = await pdfParse(req.file.buffer);
      rawText = parsed.text;
    } else if (isDocx) {
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      rawText = result.value;
    } else {
      return res.status(400).json({ message: "Only PDF or DOCX files are supported" });
    }

    const prompt = `
Extract all multiple-choice aptitude questions from the text below into structured JSON.

Return ONLY valid JSON (no markdown, no code fences) as an array in exactly this shape:
[
  {
    "question": "the question text",
    "options": ["option A", "option B", "option C", "option D"],
    "correctAnswer": "the exact text of the correct option",
    "category": "Quantitative" or "Logical" or "Verbal" or "General"
  }
]

Rules:
- If the correct answer isn't explicitly marked in the text, use your best judgment to determine it, but prioritize accuracy.
- Skip any incomplete or unclear questions rather than guessing wildly.
- correctAnswer must exactly match one of the strings in options.

TEXT:
${rawText}
`;

    const raw = await callGemini(prompt);
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsedQuestions = JSON.parse(cleaned);

    const questionsToInsert = parsedQuestions.map((q) => ({
      ...q,
      uploadedBy: req.user.id,
    }));

    const inserted = await AptitudeQuestion.insertMany(questionsToInsert);

    res.status(201).json({
      message: `${inserted.length} questions extracted and added successfully`,
      count: inserted.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to process question bank" });
  }
};

// Any user views all questions (Placement Cell management view)
exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await AptitudeQuestion.find().sort({ createdAt: -1 });
    res.status(200).json({ questions, count: questions.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch questions" });
  }
};

// Student fetches a practice set (random selection, without correct answers exposed)
exports.getPracticeSet = async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 10;
    const questions = await AptitudeQuestion.aggregate([{ $sample: { size: count } }]);

    // Strip correct answer before sending to student
    const sanitized = questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
      category: q.category,
    }));

    res.status(200).json({ questions: sanitized });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch practice questions" });
  }
};

// Student submits answers — backend scores + Gemini analyzes performance
exports.submitAttempt = async (req, res) => {
  try {
    const { answers } = req.body; // [{ questionId, selectedAnswer }]

    const questionIds = answers.map((a) => a.questionId);
    const questions = await AptitudeQuestion.find({ _id: { $in: questionIds } });

    let score = 0;
    const gradedAnswers = answers.map((a) => {
      const question = questions.find((q) => String(q._id) === a.questionId);
      const isCorrect = question && question.correctAnswer === a.selectedAnswer;
      if (isCorrect) score++;
      return {
        question: a.questionId,
        selectedAnswer: a.selectedAnswer,
        isCorrect,
      };
    });

    // Build a summary for Gemini to analyze
    const wrongTopics = gradedAnswers
      .filter((a) => !a.isCorrect)
      .map((a) => {
        const q = questions.find((q) => String(q._id) === a.question);
        return q?.category || "General";
      });

    const prompt = `
A student scored ${score} out of ${answers.length} on an aptitude practice test.
They got questions wrong in these categories: ${wrongTopics.join(", ") || "none — perfect score"}.

Write a short (3-4 sentence), encouraging but honest performance analysis. Mention their strong areas if score is good, and specifically which topic categories they should practice more if they got questions wrong. Keep it conversational, not clinical.
`;

    let aiAnalysis;
    try {
      aiAnalysis = await callGemini(prompt);
    } catch (aiErr) {
      aiAnalysis = `You scored ${score}/${answers.length}. Keep practicing to improve!`;
    }

    const attempt = await AptitudeAttempt.create({
      student: req.user.id,
      answers: gradedAnswers,
      score,
      totalQuestions: answers.length,
      aiAnalysis,
    });

    res.status(201).json({ attempt, score, totalQuestions: answers.length, aiAnalysis });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to submit attempt" });
  }
};

// Student views their past attempts
exports.getMyAttempts = async (req, res) => {
  try {
    const attempts = await AptitudeAttempt.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ attempts });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch attempts" });
  }
};