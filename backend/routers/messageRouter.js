const express = require('express');
const router = express.Router();
const Message = require('../models/Message.js');
const { authMiddleware } = require('../middleware/authMiddleware.js');

// 1️⃣ Send / Save a message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { chatId, content, messageType, mediaUrl } = req.body;

    if (!chatId || (!content && !mediaUrl)) {
      return res.status(400).json({ message: "chatId and content or mediaUrl required" });
    }

    const message = await Message.create({
      sender: req.user.id,
      chat: chatId,
      content: content || "",       // text content if any
      messageType: messageType || "text",
      mediaUrl: mediaUrl || "",     // url for media if any
      readBy: [req.user.id]        // sender has already "read" the message
    });

    const fullMessage = await Message.findById(message.id)
      .populate('sender', '-password')
      .populate('chat');

    const io = req.app.get("io");
    io.emit("message received", fullMessage);

    res.status(201).json(fullMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2️⃣ Get all messages of a chat
router.get('/:chatId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate('sender', '-password')
      .populate('chat')
      .sort({ createdAt: 1 }); // chronological order

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3️⃣ Delete a message (sender only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Only sender can delete this message" });
    }

    await message.deleteOne();
    res.status(200).json({ message: "Message deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4️⃣ Mark all messages in a chat as read
router.put('/read/:chatId', authMiddleware, async (req, res) => {
  try {
    const updated = await Message.updateMany(
      { chat: req.params.chatId, readBy: { $ne: req.user.id } },
      { $push: { readBy: req.user.id } }
    );

    res.status(200).json({
      message: "Messages marked as read",
      updatedCount: updated.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
