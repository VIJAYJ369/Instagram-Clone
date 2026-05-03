import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { FiGrid, FiBookmark, FiSettings } from 'react-icons/fi';
import { getUserProfile, followUser, getSavedPosts } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

const ProfilePage = () => {
  const { username } = useParams();
  const [searchParams] = useSearchParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(searchParams.get('tab') || 'posts');
  const [following, setFollowing] = useState(false);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await getUserProfile(username);
        setProfile(data.user);
        setPosts(data.posts);
        setFollowing(data.user.followers.some(f => f._id === currentUser._id));
        if (isOwnProfile) {
          const { data: saved } = await getSavedPosts();
          setSavedPosts(saved.posts);
        }
      } catch {} finally {
        setLoading(false);
      }
    };
    fetch();
  }, [username, currentUser._id, isOwnProfile]);

  const handleFollow = async () => {
    try {
      setFollowing(!following);
      setProfile(prev => ({
        ...prev,
        followers: following
          ? prev.followers.filter(f => f._id !== currentUser._id)
          : [...prev.followers, { _id: currentUser._id }],
      }));
      await followUser(profile._id);
    } catch {}
  };

  if (loading) return (
    <div className="profile-page">
      <div className="profile-page__loading">
        <div className="spinner dark" />
      </div>
    </div>
  );

  if (!profile) return (
    <div className="profile-page">
      <div className="profile-page__not-found">
        <h2>User not found</h2>
      </div>
    </div>
  );

  const displayPosts = tab === 'saved' ? savedPosts : posts;

  return (
    <div className="profile-page">
      <div className="profile-page__container">
        {/* Header */}
        <header className="profile-header">
          <div className="profile-header__avatar-wrap">
            <img src={profile.profilePicture} alt={profile.username} className="profile-header__avatar avatar" width={150} height={150} />
          </div>

          <div className="profile-header__info">
            <div className="profile-header__top">
              <h1 className="profile-header__username">{profile.username}</h1>
              {isOwnProfile ? (
                <>
                  <Link to="/accounts/edit" className="btn-secondary profile-header__btn">Edit profile</Link>
                  <Link to="/accounts/edit" className="profile-header__settings"><FiSettings size={22} /></Link>
                </>
              ) : (
                <>
                  <button
                    className={following ? 'btn-secondary profile-header__btn' : 'btn-primary profile-header__btn'}
                    onClick={handleFollow}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                  <Link to={`/messages`} className="btn-secondary profile-header__btn">Message</Link>
                </>
              )}
            </div>

            <div className="profile-header__stats">
              <span><strong>{profile.posts?.length || posts.length}</strong> posts</span>
              <span><strong>{profile.followers.length}</strong> followers</span>
              <span><strong>{profile.following.length}</strong> following</span>
            </div>

            <div className="profile-header__bio">
              <p className="profile-header__name">{profile.fullName}</p>
              {profile.bio && <p className="profile-header__bio-text">{profile.bio}</p>}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="profile-header__website">
                  {profile.website}
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`profile-tabs__tab ${tab === 'posts' ? 'profile-tabs__tab--active' : ''}`}
            onClick={() => setTab('posts')}
          >
            <FiGrid size={12} /> POSTS
          </button>
          {isOwnProfile && (
            <button
              className={`profile-tabs__tab ${tab === 'saved' ? 'profile-tabs__tab--active' : ''}`}
              onClick={() => setTab('saved')}
            >
              <FiBookmark size={12} /> SAVED
            </button>
          )}
        </div>

        {/* Grid */}
        {displayPosts.length === 0 ? (
          <div className="profile-page__empty">
            <p>No posts yet</p>
          </div>
        ) : (
          <div className="profile-grid">
            {displayPosts.map(post => (
              <Link key={post._id} to={`/p/${post._id}`} className="profile-grid__item">
                <img src={post.images?.[0]} alt="post" className="profile-grid__img" />
                <div className="profile-grid__overlay">
                  <span>❤️ {post.likes?.length || 0}</span>
                  <span>💬 {post.comments?.length || 0}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
