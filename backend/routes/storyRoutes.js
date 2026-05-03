const express = require('express');
const router = express.Router();
const { createStory, getStories, viewStory, deleteStory } = require('../controllers/storyController');
const { protect } = require('../middleware/authMiddleware');
const { uploadStory } = require('../config/cloudinary');

router.get('/', protect, getStories);
router.post('/', protect, uploadStory.single('media'), createStory);
router.put('/:id/view', protect, viewStory);
router.delete('/:id', protect, deleteStory);

module.exports = router;
