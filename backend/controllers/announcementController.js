const Announcement = require("../models/Announcement");

const createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: "Please provide title and message" });
    }

    const announcement = await Announcement.create({
      title,
      message,
      postedBy: req.user.id,
    });

    res.status(201).json({
      message: "Announcement posted successfully",
      announcement,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("postedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ announcements });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createAnnouncement, getAnnouncements };
