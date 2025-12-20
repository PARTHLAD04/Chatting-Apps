const express = require('express');
const Chat = require('../models/Chat.js');
const router = express.Router();
const { authMiddleware, generateToken } = require('../middleware/authMiddleware.js');

router.post("/", authMiddleware, async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "User ID required" });
  }

  // Check if chat already exists
  let chat = await Chat.findOne({
    isGroupChat: false,
    users: { $all: [req.user.id, userId] },
  })
    .populate("users", "-password")
    .populate("latestMessage");

  if (chat) {
    return res.status(200).json(chat);
  }

  // Create new chat
  const newChat = await Chat.create({
    chatName: "sender",
    isGroupChat: false,
    users: [req.user.id, userId],
  });

  const fullChat = await Chat.findById(newChat._id)
    .populate("users", "-password");

  // 🔥 SOCKET EMIT TO BOTH USERS
  const io = req.app.get("io");
  fullChat.users.forEach(u => {
    io.to(u._id.toString()).emit("newChat", fullChat);
  });
  
  res.status(201).json(fullChat);
});


router.get("/", authMiddleware, async (req, res) => {
  const chats = await Chat.find({
    users: { $elemMatch: { $eq: req.user.id } }
  })
    .populate("users", "-password")
    .populate("admin", "-password")
    .populate("latestMessage")
    .sort({ updatedAt: -1 });

  res.status(200).json(chats);
});

router.post("/group", authMiddleware, async (req, res) => {
  try {
    let { users, name } = req.body;

    if (!Array.isArray(users) || !name) {
      return res.status(400).json({ message: "Users array & name required" });
    }

    if (users.length < 2) {
      return res.status(400).json({ message: "Minimum 3 users required" });
    }

    users = users.filter(Boolean).map(id => id.toString());

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!users.includes(req.user.id.toString())) {
      users.push(req.user.id.toString());
    }

    const groupChat = await Chat.create({
      chatName: name,
      users,
      isGroupChat: true,
      admin: req.user.id   // ✅ admin guaranteed
    });

    const fullGroupChat = await Chat.findById(groupChat._id)
      .populate("users", "-password")
      .populate("admin", "-password");

    res.status(201).json(fullGroupChat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



router.put("/group/remove", authMiddleware, async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // ✅ ADMIN CHECK (NO authMiddleware change)
    if (chat.admin.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Only admin can remove users" });
    }

    // ❌ Admin cannot remove himself
    if (userId === chat.admin.toString()) {
      return res.status(400).json({ message: "Admin cannot be removed" });
    }

    chat.users = chat.users.filter(
      id => id.toString() !== userId.toString()
    );

    await chat.save();

    const updatedChat = await Chat.findById(chatId)
      .populate("users", "-password")
      .populate("admin", "-password");

    res.status(200).json(updatedChat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.put("/group/add", authMiddleware, async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    if (chat.admin.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Only admin can add users" });
    }

    if (chat.users.includes(userId)) {
      return res.status(400).json({ message: "User already in group" });
    }

    chat.users.push(userId);
    await chat.save();

    const updatedChat = await Chat.findById(chatId)
      .populate("users", "-password")
      .populate("admin", "-password");

    res.status(200).json(updatedChat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/:chatId", authMiddleware, async (req, res) => {
  const chat = await Chat.findById(req.params.chatId)
    .populate("users", "-password")
    .populate("admin", "-password")
    .populate("latestMessage");

  if (!chat) {
    return res.status(404).json({ message: "Chat not found" });
  }

  res.status(200).json(chat);
});

router.delete("/:chatId", authMiddleware, async (req, res) => {
  await Chat.findByIdAndDelete(req.params.chatId);
  res.status(200).json({ message: "Chat deleted successfully" });
});

module.exports = router;
