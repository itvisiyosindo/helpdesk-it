import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function toggleSidebar() {
    setSidebarOpen(function (prev) { return !prev; });
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="app-layout">
      <button className="mobile-menu-btn" onClick={toggleSidebar}>
        ☰
      </button>
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
