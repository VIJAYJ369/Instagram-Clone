const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// @desc    Add comment
// @route   POST /api/comments/:postId
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const comment = await Comment.create({ user: req.user._id, post: post._id, text });
    await Post.findByIdAndUpdate(post._id, { $push: { comments: comment._id } });

    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
        comment: comment._id,
        message: text,
      });
      const io = req.app.get('io');
      io.emit('notification', { recipient: post.user.toString() });
    }

    const populated = await Comment.findById(comment._id).populate('user', 'username profilePicture isVerified');
    res.status(201).json({ success: true, comment: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Post.findByIdAndUpdate(comment.post, { $pull: { comments: comment._id } });
    await Comment.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Like comment
// @route   POST /api/comments/:id/like
const likeComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    const isLiked = comment.likes.includes(req.user._id);

    if (isLiked) {
      await Comment.findByIdAndUpdate(req.params.id, { $pull: { likes: req.user._id } });
    } else {
      await Comment.findByIdAndUpdate(req.params.id, { $addToSet: { likes: req.user._id } });
    }

    res.json({ success: true, isLiked: !isLiked });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add reply to comment
// @route   POST /api/comments/:id/reply
const addReply = async (req, res) => {
  try {
    const { text } = req.body;
    const reply = { user: req.user._id, text, createdAt: new Date() };

    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { $push: { replies: reply } },
      { new: true }
    ).populate('replies.user', 'username profilePicture');

    res.json({ success: true, comment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .sort({ createdAt: -1 })
      .populate('user', 'username profilePicture isVerified')
      .populate('replies.user', 'username profilePicture');

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { addComment, deleteComment, likeComment, addReply, getComments };
