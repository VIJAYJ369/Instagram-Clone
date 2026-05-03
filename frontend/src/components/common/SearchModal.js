import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiX } from 'react-icons/fi';
import { searchUsers } from '../../utils/api';
import './SearchModal.css';

const SearchModal = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await searchUsers(query);
        setResults(data.users);
      } catch {} finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="search-modal">
      <div className="search-modal__header">
        <h2 className="search-modal__title">Search</h2>
      </div>
      <div className="search-modal__input-wrap">
        <FiSearch size={16} color="var(--text-secondary)" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search"
          className="search-modal__input"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query && <button onClick={() => setQuery('')}><FiX size={16} /></button>}
      </div>
      <div className="search-modal__results">
        {loading && <p className="search-modal__loading">Searching…</p>}
        {!loading && results.map(user => (
          <Link key={user._id} to={`/${user.username}`} className="search-modal__user" onClick={onClose}>
            <img src={user.profilePicture} alt={user.username} className="avatar" width={44} height={44} />
            <div>
              <p className="search-modal__username">{user.username}</p>
              <p className="search-modal__fullname">{user.fullName} · {user.followers?.length || 0} followers</p>
            </div>
          </Link>
        ))}
        {!loading && query && results.length === 0 && (
          <p className="search-modal__empty">No results for "{query}"</p>
        )}
      </div>
    </div>
  );
};

export default SearchModal;
