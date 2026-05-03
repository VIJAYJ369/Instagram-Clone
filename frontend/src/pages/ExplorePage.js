import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExplorePosts, searchUsers } from '../utils/api';
import { FiSearch } from 'react-icons/fi';
import './ExplorePage.css';

const ExplorePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    getExplorePosts().then(({ data }) => { setPosts(data.posts); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!query.trim()) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await searchUsers(query);
        setSearchResults(data.users);
      } catch {} finally { setSearching(false); }
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div className="explore-page">
      <div className="explore-page__search-bar">
        <FiSearch size={16} color="var(--text-secondary)" />
        <input
          type="text"
          placeholder="Search"
          className="explore-page__search-input"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {query ? (
        <div className="explore-page__search-results">
          {searching && <p className="explore-page__loading">Searching…</p>}
          {!searching && searchResults.map(u => (
            <Link key={u._id} to={`/${u.username}`} className="explore-page__user" onClick={() => setQuery('')}>
              <img src={u.profilePicture} alt={u.username} className="avatar" width={44} height={44} />
              <div>
                <p className="explore-page__username">{u.username}</p>
                <p className="explore-page__fullname">{u.fullName}</p>
              </div>
            </Link>
          ))}
          {!searching && query && searchResults.length === 0 && (
            <p className="explore-page__empty">No results for "{query}"</p>
          )}
        </div>
      ) : (
        <>
          {loading ? (
            <div className="explore-grid">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="skeleton explore-grid__skeleton" />
              ))}
            </div>
          ) : (
            <div className="explore-grid">
              {posts.map((post, i) => (
                <Link
                  key={post._id}
                  to={`/p/${post._id}`}
                  className={`explore-grid__item ${i % 7 === 0 ? 'explore-grid__item--featured' : ''}`}
                >
                  <img src={post.images[0]} alt="explore" className="explore-grid__img" />
                  <div className="explore-grid__overlay">
                    <span>❤️ {post.likes?.length || 0}</span>
                    <span>💬 {post.comments?.length || 0}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExplorePage;
