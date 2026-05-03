const express = require('express');
const router = express.Router();
const { addComment, deleteComment, likeComment, addReply, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:postId', protect, getComments);
router.post('/:postId', protect, addComment);
router.delete('/:id', protect, deleteComment);
router.post('/:id/like', protect, likeComment);
router.post('/:id/reply', protect, addReply);

module.exports = router;
