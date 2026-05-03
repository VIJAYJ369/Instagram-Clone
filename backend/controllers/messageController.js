const Message = require('../models/Message');
const User = require('../models/User');

const getRoomId = (id1, id2) => [id1, id2].sort().join('_');

// @desc    Get conversations list
// @route   GET /api/messages/conversations
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const conversations = await Message.aggregate([
      { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$roomId', lastMessage: { $first: '$$ROOT' } } },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);

    const populated = await Promise.all(
      conversations.map(async (conv) => {
        const otherId = conv.lastMessage.sender.toString() === userId
          ? conv.lastMessage.receiver
          : conv.lastMessage.sender;

        const user = await User.findById(otherId).select('username fullName profilePicture isVerified');
        const unread = await Message.countDocuments({ roomId: conv._id, receiver: req.user._id, isRead: false });

        return { ...conv.lastMessage, otherUser: user, unreadCount: unread };
      })
    );

    res.json({ success: true, conversations: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get messages in a conversation
// @route   GET /api/messages/:userId
const getMessages = async (req, res) => {
  try {
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);
    const page = parseInt(req.query.page) || 1;
    const limit = 30;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ roomId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('sender', 'username profilePicture');

    await Message.updateMany({ roomId, receiver: req.user._id, isRead: false }, { isRead: true });

    res.json({ success: true, messages: messages.reverse() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send message
// @route   POST /api/messages/:userId
const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);

    const message = await Message.create({
      sender: req.user._id,
      receiver: req.params.userId,
      text,
      roomId,
    });

    const populated = await Message.findById(message._id).populate('sender', 'username profilePicture');

    const io = req.app.get('io');
    io.to(roomId).emit('receiveMessage', populated);

    res.status(201).json({ success: true, message: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getConversations, getMessages, sendMessage };
