import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiSearch, FiPlusSquare, FiBell, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './MobileNav.css';

const MobileNav = () => {
  const { user } = useAuth();
  return (
    <nav className="mobile-nav">
      <NavLink to="/" end className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}>
        <FiHome size={24} />
      </NavLink>
      <NavLink to="/explore" className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}>
        <FiSearch size={24} />
      </NavLink>
      <NavLink to="/" className="mobile-nav__item mobile-nav__create">
        <FiPlusSquare size={28} />
      </NavLink>
      <NavLink to="/notifications" className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}>
        <FiBell size={24} />
      </NavLink>
      <NavLink to={`/${user?.username}`} className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}>
        {user?.profilePicture
          ? <img src={user.profilePicture} alt="profile" className="avatar" width={28} height={28} />
          : <FiUser size={24} />}
      </NavLink>
    </nav>
  );
};

export default MobileNav;
