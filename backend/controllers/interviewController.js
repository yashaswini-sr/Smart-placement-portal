const InterviewSlot = require("../models/InterviewSlot");
const StudentProfile = require("../models/StudentProfile");

// Mentor creates available slots
exports.createSlot = async (req, res) => {
  try {
    const { date, time } = req.body;

    const slot = await InterviewSlot.create({
      mentor: req.user.id,
      date,
      time,
    });

    res.status(201).json({ message: "Slot created", slot });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create slot" });
  }
};

// Mentor views their own slots
exports.getMySlots = async (req, res) => {
  try {
    const slots = await InterviewSlot.find({ mentor: req.user.id })
      .populate("student", "name email")
      .sort({ date: 1, time: 1 });

    res.status(200).json({ slots });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch slots" });
  }
};

// Student views available slots (only from their assigned mentor)
exports.getAvailableSlots = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile || !profile.assignedMentor) {
      return res.status(400).json({ message: "No mentor assigned yet" });
    }

    if (profile.verificationStatus !== "verified") {
      return res.status(403).json({ message: "Your profile must be verified before booking an interview" });
    }

    const slots = await InterviewSlot.find({
      mentor: profile.assignedMentor,
      status: "available",
    }).sort({ date: 1, time: 1 });

    res.status(200).json({ slots });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch available slots" });
  }
};

// Student books a slot
exports.bookSlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    const userId = req.user.id;

    const profile = await StudentProfile.findOne({ user: userId });
    if (profile.verificationStatus !== "verified") {
      return res.status(403).json({ message: "Profile must be verified before booking" });
    }

    // Atomic update prevents double-booking race conditions
    const slot = await InterviewSlot.findOneAndUpdate(
      { _id: slotId, status: "available" },
      { status: "booked", student: userId },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({ message: "This slot was just booked by someone else. Please pick another." });
    }

    res.status(200).json({ message: "Interview booked successfully", slot });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to book slot" });
  }
};

// Student views their own booked/completed interviews
exports.getMyInterviews = async (req, res) => {
  try {
    const slots = await InterviewSlot.find({ student: req.user.id })
      .populate("mentor", "name email")
      .sort({ date: 1, time: 1 });

    res.status(200).json({ slots });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch your interviews" });
  }
};

// Mentor marks an interview complete + submits feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { slotId } = req.params;
    const { mode, feedbackText, rating } = req.body;

    const slot = await InterviewSlot.findById(slotId);
    if (!slot) return res.status(404).json({ message: "Slot not found" });

    if (String(slot.mentor) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not your interview slot" });
    }

    slot.status = "completed";
    slot.mode = mode;
    slot.feedback = {
      text: feedbackText,
      rating,
      submittedAt: new Date(),
    };
    await slot.save();

    res.status(200).json({ message: "Feedback submitted", slot });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to submit feedback" });
  }
};
exports.setMeetLink = async (req, res) => {
  try {
    const { slotId } = req.params;
    const { meetLink } = req.body;
    if (!/^https:\/\/meet\.google\.com\//.test(meetLink || "")) {
      return res.status(400).json({ message: "Enter a valid Google Meet link" });
    }
    const slot = await InterviewSlot.findOneAndUpdate(
      { _id: slotId, mentor: req.user.id },
      { meetLink },
      { new: true }
    );
    if (!slot) return res.status(404).json({ message: "Slot not found" });
    res.status(200).json({ message: "Meet link saved", slot });
  } catch (err) {
    res.status(500).json({ message: "Failed to save meet link" });
  }
};