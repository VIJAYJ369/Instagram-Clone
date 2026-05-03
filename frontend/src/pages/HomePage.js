import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getFeedPosts, deletePost, getSuggestedUsers, followUser } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/post/PostCard';
import Stories from '../components/story/Stories';
import './HomePage.css';

const HomePage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [suggested, setSuggested] = useState([]);

  const fetchPosts = useCallback(async (p = 1) => {
    try {
      const { data } = await getFeedPosts(p);
      if (p === 1) {
        setPosts(data.posts);
      } else {
        setPosts(prev => [...prev, ...data.posts]);
      }
      setHasMore(data.hasMore);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1);
    getSuggestedUsers().then(({ data }) => setSuggested(data.users)).catch(() => {});
  }, [fetchPosts]);

  const handleDelete = async (postId) => {
    try {
      await deletePost(postId);
      setPosts(posts.filter(p => p._id !== postId));
    } catch {}
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  const handleFollow = async (userId) => {
    try {
      await followUser(userId);
      setSuggested(suggested.filter(u => u._id !== userId));
    } catch {}
  };

  if (loading) {
    return (
      <div className="home-page">
        <div className="home-page__feed">
          {[1,2,3].map(i => (
            <div key={i} className="post-skeleton">
              <div className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 468, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 80, borderRadius: 8 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="home-page__feed">
        <Stories />
        {posts.length === 0 ? (
          <div className="home-page__empty">
            <h2>No posts yet</h2>
            <p>Follow some people to see their posts here.</p>
            <Link to="/explore" className="btn-primary" style={{ marginTop: 16, display: 'inline-block', padding: '10px 24px' }}>
              Explore
            </Link>
          </div>
        ) : (
          <>
            {posts.map(post => (
              <PostCard key={post._id} post={post} onDelete={handleDelete} />
            ))}
            {hasMore && (
              <button className="home-page__load-more btn-secondary" onClick={handleLoadMore}>
                Load more
              </button>
            )}
          </>
        )}
      </div>

      <aside className="home-page__sidebar">
        <div className="home-page__profile-widget">
          <Link to={`/${user.username}`} className="home-page__profile-link">
            <img src={user.profilePicture} alt={user.username} className="avatar" width={56} height={56} />
            <div>
              <p className="home-page__profile-username">{user.username}</p>
              <p className="home-page__profile-name">{user.fullName}</p>
            </div>
          </Link>
        </div>

        {suggested.length > 0 && (
          <div className="home-page__suggestions">
            <div className="home-page__suggestions-header">
              <span>Suggested for you</span>
              <Link to="/explore">See all</Link>
            </div>
            {suggested.map(u => (
              <div key={u._id} className="home-page__suggested-user">
                <Link to={`/${u.username}`} className="home-page__suggested-info">
                  <img src={u.profilePicture} alt={u.username} className="avatar" width={32} height={32} />
                  <div>
                    <p className="home-page__suggested-username">{u.username}</p>
                    <p className="home-page__suggested-sub">Suggested for you</p>
                  </div>
                </Link>
                <button className="home-page__follow-btn" onClick={() => handleFollow(u._id)}>Follow</button>
              </div>
            ))}
          </div>
        )}

        <p className="home-page__footer">
          © 2024 Instagram Clone
        </p>
      </aside>
    </div>
  );
};

export default HomePage;
