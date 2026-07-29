const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const verifyToken = require('../middleware/authMiddleware');
const { getProfile, updateProfile } = require('../controllers/profileController');

// Multer setup for profile images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, 'profile_' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// GET /api/profile
router.get('/', verifyToken, getProfile);

// PUT /api/profile
router.put('/', verifyToken, upload.single('profile_image'), updateProfile);

module.exports = router;
