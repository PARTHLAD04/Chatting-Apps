const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// ----------------- Storage & file filter -----------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, 'uploads/images');
    } else if (file.mimetype.startsWith('video/')) {
      cb(null, 'uploads/videos');
    } else {
      cb(null, 'uploads/files');
    }
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

// Filter files by mimetype for each route
const fileFilter = (type) => (req, file, cb) => {
  if (type === 'image' && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else if (type === 'video' && file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else if (type === 'file') {
    cb(null, true); // allow all other files
  } else {
    cb(new Error(`Only ${type} files allowed!`));
  }
};

const upload = multer({ storage });

// ----------------- Routes -----------------

// 1️⃣ Upload Image
router.post('/image', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
  res.status(201).json({ message: 'Image uploaded successfully', fileUrl: `/uploads/images/${req.file.filename}` });
});

// 2️⃣ Upload Video
router.post('/video', upload.single('file'), fileFilter('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No video uploaded' });
  res.status(201).json({ message: 'Video uploaded successfully', fileUrl: `/uploads/videos/${req.file.filename}` });
});

// 3️⃣ Upload Other Files
router.post('/file', upload.single('file'), fileFilter('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.status(201).json({ message: 'File uploaded successfully', fileUrl: `/uploads/files/${req.file.filename}` });
});

module.exports = router;
