import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome, FiSearch, FiCompass, FiFilm, FiMessageCircle,
  FiBell, FiPlusSquare, FiMenu, FiLogOut, FiBookmark, FiSettings
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getUnreadCount } from '../../utils/api';
import CreatePostModal from '../post/CreatePostModal';
import SearchModal from '../common/SearchModal';
import './Sidebar.css';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await getUnreadCount();
        setUnread(data.count);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: <FiHome size={24} />, label: 'Home', to: '/' },
    { icon: <FiSearch size={24} />, label: 'Search', onClick: () => { setShowSearch(true); setCollapsed(true); } },
    { icon: <FiCompass size={24} />, label: 'Explore', to: '/explore' },
    { icon: <FiFilm size={24} />, label: 'Reels', to: '/explore' },
    { icon: <FiMessageCircle size={24} />, label: 'Messages', to: '/messages' },
    {
      icon: <div className="sidebar__notif-icon"><FiBell size={24} />{unread > 0 && <span className="sidebar__badge">{unread > 9 ? '9+' : unread}</span>}</div>,
      label: 'Notifications', to: '/notifications'
    },
    { icon: <FiPlusSquare size={24} />, label: 'Create', onClick: () => setShowCreate(true) },
    {
      icon: <img src={user?.profilePicture} alt="profile" className="avatar sidebar__avatar" width={26} height={26} />,
      label: 'Profile', to: `/${user?.username}`
    },
  ];

  return (
    <>
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        <div className="sidebar__logo">
          {collapsed ? (
            <span className="sidebar__logo-icon">📷</span>
          ) : (
            <span className="sidebar__logo-text">Instagram</span>
          )}
        </div>

        <nav className="sidebar__nav">
          {navItems.map((item) =>
            item.to ? (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `sidebar__item ${isActive ? 'sidebar__item--active' : ''}`}
              >
                <span className="sidebar__icon">{item.icon}</span>
                {!collapsed && <span className="sidebar__label">{item.label}</span>}
              </NavLink>
            ) : (
              <button key={item.label} className="sidebar__item" onClick={item.onClick}>
                <span className="sidebar__icon">{item.icon}</span>
                {!collapsed && <span className="sidebar__label">{item.label}</span>}
              </button>
            )
          )}
        </nav>

        <div className="sidebar__footer">
          <button className="sidebar__item" onClick={() => navigate('/accounts/edit')}>
            <span className="sidebar__icon"><FiSettings size={24} /></span>
            {!collapsed && <span className="sidebar__label">Settings</span>}
          </button>
          <button className="sidebar__item" onClick={() => navigate(`/${user?.username}?tab=saved`)}>
            <span className="sidebar__icon"><FiBookmark size={24} /></span>
            {!collapsed && <span className="sidebar__label">Saved</span>}
          </button>
          <button className="sidebar__item sidebar__item--logout" onClick={handleLogout}>
            <span className="sidebar__icon"><FiLogOut size={24} /></span>
            {!collapsed && <span className="sidebar__label">Log out</span>}
          </button>
          <button className="sidebar__item sidebar__menu-btn" onClick={() => setCollapsed(!collapsed)}>
            <span className="sidebar__icon"><FiMenu size={24} /></span>
            {!collapsed && <span className="sidebar__label">More</span>}
          </button>
        </div>
      </aside>

      {showCreate && <CreatePostModal onClose={() => setShowCreate(false)} />}
      {showSearch && <SearchModal onClose={() => { setShowSearch(false); setCollapsed(false); }} />}
    </>
  );
};

export default Sidebar;
