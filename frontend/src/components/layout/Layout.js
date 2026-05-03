import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import './Layout.css';

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className={`layout__main ${collapsed ? 'layout__main--collapsed' : ''}`}>
        <Outlet />
      </main>
      <MobileNav />
    </div>
  );
};

export default Layout;
