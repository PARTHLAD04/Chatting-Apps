const express = require('express');
const User = require('../models/User.js');
const router = express.Router();
const { authMiddleware, generateToken } = require('../middleware/authMiddleware.js');

router.get("/", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select("-password");

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/online", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({ isOnline: true })
      .select("-password");

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/search", authMiddleware, async (req, res) => {
  try {
    const keyword = req.query.query
      ? {
          $or: [
            { name: { $regex: req.query.query, $options: "i" } },
            { email: { $regex: req.query.query, $options: "i" } }
          ]
        }
      : {};

    const users = await User.find(keyword)
      .find({ _id: { $ne: req.user._id } })
      .select("-password");

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});




router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
        req.user.id,
        { name, email },
        { new: true }
    ).select("-password");
    
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
}
});


router.put("/avatar", authMiddleware, async (req, res) => {
    try {
        const { avatar } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
      { avatar },
      { new: true }
    ).select("-password");

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
}
});

router.get("/:id", authMiddleware,async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
module.exports = router;
