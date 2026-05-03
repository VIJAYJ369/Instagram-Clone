const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { uploadAvatar } = require('../config/cloudinary');

// @desc    Get user profile
// @route   GET /api/users/:username
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'username profilePicture fullName isVerified')
      .populate('following', 'username profilePicture fullName isVerified');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const posts = await Post.find({ user: user._id, isArchived: false })
      .sort({ createdAt: -1 })
      .populate('user', 'username profilePicture isVerified');

    res.json({ success: true, user, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { fullName, bio, website, isPrivate } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, bio, website, isPrivate },
      { new: true, runValidators: true }
    );

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update profile picture
// @route   PUT /api/users/profile-picture
const updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePicture: req.file.path },
      { new: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Follow / Unfollow user
// @route   POST /api/users/:id/follow
const followUser = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow) return res.status(404).json({ success: false, message: 'User not found' });

    const isFollowing = currentUser.following.includes(req.params.id);

    if (isFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user._id } });

      await Notification.create({
        recipient: req.params.id,
        sender: req.user._id,
        type: 'follow',
      });

      const io = req.app.get('io');
      io.emit('notification', { recipient: req.params.id });
    }

    res.json({ success: true, isFollowing: !isFollowing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Search users
// @route   GET /api/users/search?q=query
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, users: [] });

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
      ],
    })
      .limit(10)
      .select('username fullName profilePicture isVerified followers');

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get suggested users
// @route   GET /api/users/suggestions
const getSuggestedUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const users = await User.find({ _id: { $nin: following } })
      .limit(5)
      .select('username fullName profilePicture isVerified followers');

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Save / Unsave post
// @route   POST /api/users/save/:postId
const savePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.saved.includes(req.params.postId);

    if (isSaved) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { saved: req.params.postId } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { saved: req.params.postId } });
    }

    res.json({ success: true, isSaved: !isSaved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get saved posts
// @route   GET /api/users/saved
const getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'saved',
      populate: { path: 'user', select: 'username profilePicture isVerified' },
    });

    res.json({ success: true, posts: user.saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  updateProfilePicture,
  followUser,
  searchUsers,
  getSuggestedUsers,
  savePost,
  getSavedPosts,
};
