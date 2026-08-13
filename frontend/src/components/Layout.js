import { useState } from "react";
import Sidebar from "./Sidebar";

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <div className="topbar">
          <button
            className="topbar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="sidebar-brand-text" style={{ color: "var(--primary)" }}>
            LexTrack
          </div>
          <div style={{ width: 22 }}></div>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Layout;
