import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiSend, FiBookmark, FiMoreHorizontal } from 'react-icons/fi';
import { FaHeart, FaBookmark } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { likePost, addComment, savePost } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './PostCard.css';

const PostCard = ({ post, onDelete }) => {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likes.includes(user._id));
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [saved, setSaved] = useState(user.saved?.includes(post._id));
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [imgIndex, setImgIndex] = useState(0);
  const [showOptions, setShowOptions] = useState(false);

  const handleLike = async () => {
    try {
      setLiked(!liked);
      setLikesCount(liked ? likesCount - 1 : likesCount + 1);
      await likePost(post._id);
    } catch { setLiked(liked); setLikesCount(likesCount); }
  };

  const handleSave = async () => {
    try {
      setSaved(!saved);
      await savePost(post._id);
    } catch { setSaved(saved); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await addComment(post._id, { text: comment });
      setComments([data.comment, ...comments]);
      setComment('');
    } catch {}
  };

  const isOwner = post.user._id === user._id;

  return (
    <article className="post-card">
      {/* Header */}
      <div className="post-card__header">
        <Link to={`/${post.user.username}`} className="post-card__user">
          <img src={post.user.profilePicture} alt={post.user.username} className="avatar" width={32} height={32} />
          <div>
            <span className="post-card__username">{post.user.username}</span>
            {post.location && <span className="post-card__location">{post.location}</span>}
          </div>
        </Link>
        {isOwner && (
          <div className="post-card__options-wrapper">
            <button className="post-card__more" onClick={() => setShowOptions(!showOptions)}>
              <FiMoreHorizontal size={20} />
            </button>
            {showOptions && (
              <div className="post-card__dropdown">
                <button className="post-card__dropdown-item post-card__dropdown-item--danger" onClick={() => onDelete && onDelete(post._id)}>
                  Delete
                </button>
                <button className="post-card__dropdown-item" onClick={() => setShowOptions(false)}>Cancel</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Images */}
      <div className="post-card__media">
        <img src={post.images[imgIndex]} alt="post" className="post-card__image" />
        {post.images.length > 1 && (
          <>
            <div className="post-card__dots">
              {post.images.map((_, i) => (
                <span key={i} className={`post-card__dot ${i === imgIndex ? 'post-card__dot--active' : ''}`} onClick={() => setImgIndex(i)} />
              ))}
            </div>
            {imgIndex > 0 && (
              <button className="post-card__nav post-card__nav--prev" onClick={() => setImgIndex(imgIndex - 1)}>‹</button>
            )}
            {imgIndex < post.images.length - 1 && (
              <button className="post-card__nav post-card__nav--next" onClick={() => setImgIndex(imgIndex + 1)}>›</button>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      <div className="post-card__actions">
        <div className="post-card__actions-left">
          <button className={`post-card__action-btn ${liked ? 'post-card__action-btn--liked' : ''}`} onClick={handleLike}>
            {liked ? <FaHeart size={24} color="var(--danger)" /> : <FiHeart size={24} />}
          </button>
          <Link to={`/p/${post._id}`} className="post-card__action-btn">
            <FiMessageCircle size={24} />
          </Link>
          <button className="post-card__action-btn">
            <FiSend size={22} />
          </button>
        </div>
        <button className={`post-card__action-btn ${saved ? 'post-card__action-btn--saved' : ''}`} onClick={handleSave}>
          {saved ? <FaBookmark size={22} /> : <FiBookmark size={22} />}
        </button>
      </div>

      {/* Likes */}
      {likesCount > 0 && (
        <div className="post-card__likes">{likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}</div>
      )}

      {/* Caption */}
      {post.caption && (
        <div className="post-card__caption">
          <Link to={`/${post.user.username}`} className="post-card__caption-user">{post.user.username}</Link>
          {' '}{post.caption}
        </div>
      )}

      {/* Comments preview */}
      {comments.length > 0 && (
        <div className="post-card__comments">
          {comments.slice(0, 2).map((c) => (
            <div key={c._id} className="post-card__comment">
              <Link to={`/${c.user?.username}`} className="post-card__comment-user">{c.user?.username}</Link>
              {' '}{c.text}
            </div>
          ))}
          {comments.length > 2 && (
            <Link to={`/p/${post._id}`} className="post-card__view-all">
              View all {comments.length} comments
            </Link>
          )}
        </div>
      )}

      {/* Timestamp */}
      <div className="post-card__time">
        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
      </div>

      {/* Add comment */}
      <form className="post-card__add-comment" onSubmit={handleComment}>
        <input
          type="text"
          placeholder="Add a comment…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="post-card__comment-input"
          maxLength={300}
        />
        {comment.trim() && (
          <button type="submit" className="post-card__post-btn">Post</button>
        )}
      </form>
    </article>
  );
};

export default PostCard;
