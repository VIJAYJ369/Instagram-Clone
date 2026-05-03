const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateProfile,
  updateProfilePicture,
  followUser,
  searchUsers,
  getSuggestedUsers,
  savePost,
  getSavedPosts,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../config/cloudinary');

router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestedUsers);
router.get('/saved', protect, getSavedPosts);
router.put('/profile', protect, updateProfile);
router.put('/profile-picture', protect, uploadAvatar.single('profilePicture'), updateProfilePicture);
router.post('/save/:postId', protect, savePost);
router.post('/:id/follow', protect, followUser);
router.get('/:username', protect, getUserProfile);

module.exports = router;
