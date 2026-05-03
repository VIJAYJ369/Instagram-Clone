const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

// @desc    Create post
// @route   POST /api/posts
const createPost = async (req, res) => {
  try {
    const { caption, location, tags } = req.body;
    const images = req.files?.map(f => f.path) || [];

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one image is required' });
    }

    const post = await Post.create({
      user: req.user._id,
      images,
      caption,
      location,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
    });

    await User.findByIdAndUpdate(req.user._id, { $push: { posts: post._id } });

    const populatedPost = await Post.findById(post._id).populate('user', 'username profilePicture fullName isVerified');

    res.status(201).json({ success: true, post: populatedPost });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get feed posts
// @route   GET /api/posts/feed
const getFeedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const posts = await Post.find({ user: { $in: following }, isArchived: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username profilePicture fullName isVerified')
      .populate({
        path: 'comments',
        options: { sort: { createdAt: -1 }, limit: 2 },
        populate: { path: 'user', select: 'username profilePicture' },
      });

    const total = await Post.countDocuments({ user: { $in: following }, isArchived: false });

    res.json({
      success: true,
      posts,
      hasMore: total > skip + limit,
      page,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get post by ID
// @route   GET /api/posts/:id
const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'username profilePicture fullName isVerified')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'username profilePicture isVerified' },
      });

    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Like / Unlike post
// @route   POST /api/posts/:id/like
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: req.user._id } });
    } else {
      await Post.findByIdAndUpdate(req.params.id, { $addToSet: { likes: req.user._id } });

      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: 'like',
          post: post._id,
        });

        const io = req.app.get('io');
        io.emit('notification', { recipient: post.user.toString() });
      }
    }

    res.json({ success: true, isLiked: !isLiked });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Comment.deleteMany({ post: post._id });
    await User.findByIdAndUpdate(req.user._id, { $pull: { posts: post._id } });
    await Post.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Explore posts
// @route   GET /api/posts/explore
const explorePosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const posts = await Post.find({ user: { $nin: following }, isArchived: false })
      .sort({ likes: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username profilePicture isVerified');

    res.json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createPost, getFeedPosts, getPost, likePost, deletePost, explorePosts };
