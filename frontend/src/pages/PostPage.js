import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiSend, FiBookmark, FiMoreHorizontal, FiArrowLeft } from 'react-icons/fi';
import { FaHeart, FaBookmark } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { getPost, likePost, addComment, deleteComment, savePost, deletePost } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './PostPage.css';

const PostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [imgIndex, setImgIndex] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getPost(id);
        setPost(data.post);
        setLiked(data.post.likes.includes(user._id));
        setLikesCount(data.post.likes.length);
        setSaved(user.saved?.includes(data.post._id));
        setComments(data.post.comments || []);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, [id, user._id, user.saved]);

  const handleLike = async () => {
    setLiked(!liked); setLikesCount(liked ? likesCount - 1 : likesCount + 1);
    try { await likePost(id); } catch { setLiked(liked); setLikesCount(likesCount); }
  };

  const handleSave = async () => {
    setSaved(!saved);
    try { await savePost(id); } catch { setSaved(saved); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await addComment(id, { text: comment });
      setComments([...comments, data.comment]);
      setComment('');
    } catch {}
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments(comments.filter(c => c._id !== commentId));
    } catch {}
  };

  const handleDeletePost = async () => {
    try { await deletePost(id); navigate(-1); } catch {}
  };

  if (loading) return (
    <div className="post-page__loading"><div className="spinner dark" /></div>
  );

  if (!post) return (
    <div className="post-page__loading"><p>Post not found</p></div>
  );

  return (
    <div className="post-page">
      <button className="post-page__back" onClick={() => navigate(-1)}>
        <FiArrowLeft size={22} />
      </button>

      <div className="post-page__container">
        {/* Media */}
        <div className="post-page__media">
          <img src={post.images[imgIndex]} alt="post" className="post-page__image" />
          {post.images.length > 1 && (
            <div className="post-page__img-nav">
              {post.images.map((_, i) => (
                <button key={i} className={`post-page__img-dot ${i === imgIndex ? 'active' : ''}`} onClick={() => setImgIndex(i)} />
              ))}
            </div>
          )}
        </div>

        {/* Details panel */}
        <div className="post-page__details">
          {/* Header */}
          <div className="post-page__header">
            <Link to={`/${post.user.username}`} className="post-page__user">
              <img src={post.user.profilePicture} alt={post.user.username} className="avatar" width={32} height={32} />
              <span className="post-page__username">{post.user.username}</span>
            </Link>
            {post.user._id === user._id && (
              <button className="post-page__delete" onClick={handleDeletePost}>
                <FiMoreHorizontal size={20} />
              </button>
            )}
          </div>

          {/* Comments list */}
          <div className="post-page__comments">
            {post.caption && (
              <div className="post-page__caption-item">
                <img src={post.user.profilePicture} alt="" className="avatar" width={32} height={32} />
                <div>
                  <Link to={`/${post.user.username}`} className="post-page__comment-user">{post.user.username}</Link>
                  {' '}{post.caption}
                  <p className="post-page__comment-time">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</p>
                </div>
              </div>
            )}

            {comments.map(c => (
              <div key={c._id} className="post-page__comment-item">
                <img src={c.user?.profilePicture} alt="" className="avatar" width={32} height={32} />
                <div className="post-page__comment-body">
                  <p>
                    <Link to={`/${c.user?.username}`} className="post-page__comment-user">{c.user?.username}</Link>
                    {' '}{c.text}
                  </p>
                  <p className="post-page__comment-time">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</p>
                </div>
                {c.user?._id === user._id && (
                  <button className="post-page__del-comment" onClick={() => handleDeleteComment(c._id)}>✕</button>
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="post-page__actions">
            <div className="post-page__action-row">
              <button className={`post-card__action-btn ${liked ? 'post-card__action-btn--liked' : ''}`} onClick={handleLike}>
                {liked ? <FaHeart size={24} color="var(--danger)" /> : <FiHeart size={24} />}
              </button>
              <button className="post-card__action-btn"><FiMessageCircle size={24} /></button>
              <button className="post-card__action-btn"><FiSend size={22} /></button>
              <button className="post-card__action-btn" onClick={handleSave} style={{ marginLeft: 'auto' }}>
                {saved ? <FaBookmark size={22} /> : <FiBookmark size={22} />}
              </button>
            </div>
            {likesCount > 0 && (
              <p className="post-page__likes">{likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}</p>
            )}
            <p className="post-page__time">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</p>
          </div>

          {/* Add comment */}
          <form className="post-page__add-comment" onSubmit={handleComment}>
            <input
              type="text"
              className="post-page__comment-input"
              placeholder="Add a comment…"
              value={comment}
              onChange={e => setComment(e.target.value)}
              maxLength={300}
            />
            {comment.trim() && (
              <button type="submit" className="post-page__post-btn">Post</button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostPage;
