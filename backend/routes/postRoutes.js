const express = require('express');
const router = express.Router();
const {
  createPost,
  getFeedPosts,
  getPost,
  likePost,
  deletePost,
  explorePosts,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const { uploadPost } = require('../config/cloudinary');

router.get('/feed', protect, getFeedPosts);
router.get('/explore', protect, explorePosts);
router.post('/', protect, uploadPost.array('images', 10), createPost);
router.get('/:id', protect, getPost);
router.post('/:id/like', protect, likePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
