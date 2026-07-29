const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const verifyToken = require('../middleware/authMiddleware');
const {
  createBlog,
  getAllPublicBlogs,
  getBlogById,
  getBlogByIdForManage,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
  updateBlogPrivacy,
  addComment,
  addLike
} = require('../controllers/blogController');

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Public Routes
router.get('/', getAllPublicBlogs);
router.get('/:slug', getBlogById);

// Protected Routes
router.get('/manage/:id', verifyToken, getBlogByIdForManage);
router.post('/', verifyToken, upload.single('cover_image'), createBlog);
router.put('/:id', verifyToken, upload.single('cover_image'), updateBlog);
router.delete('/:id', verifyToken, deleteBlog);

// Status and Privacy updates
router.patch('/:id/publish', verifyToken, updateBlogStatus('published'));
router.patch('/:id/archive', verifyToken, updateBlogStatus('archived'));
router.patch('/:id/privacy', verifyToken, updateBlogPrivacy);

// Comments and Likes
router.post('/:id/comments', addComment);
router.post('/:id/likes', addLike);

module.exports = router;
