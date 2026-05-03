const Story = require('../models/Story');
const User = require('../models/User');

// @desc    Create story
// @route   POST /api/stories
const createStory = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const mediaType = req.file.mimetype.startsWith('video') ? 'video' : 'image';

    const story = await Story.create({
      user: req.user._id,
      media: req.file.path,
      mediaType,
    });

    const populated = await Story.findById(story._id).populate('user', 'username profilePicture isVerified');
    res.status(201).json({ success: true, story: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stories from following
// @route   GET /api/stories
const getStories = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const stories = await Story.find({
      user: { $in: following },
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .populate('user', 'username profilePicture isVerified');

    // Group by user
    const grouped = {};
    stories.forEach(story => {
      const userId = story.user._id.toString();
      if (!grouped[userId]) {
        grouped[userId] = { user: story.user, stories: [], hasUnviewed: false };
      }
      grouped[userId].stories.push(story);
      if (!story.viewers.includes(req.user._id)) {
        grouped[userId].hasUnviewed = true;
      }
    });

    res.json({ success: true, stories: Object.values(grouped) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    View story
// @route   PUT /api/stories/:id/view
const viewStory = async (req, res) => {
  try {
    await Story.findByIdAndUpdate(req.params.id, { $addToSet: { viewers: req.user._id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete story
// @route   DELETE /api/stories/:id
const deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ success: false, message: 'Story not found' });

    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Story.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Story deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createStory, getStories, viewStory, deleteStory };
