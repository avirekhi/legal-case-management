import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", icon: "grid", label: "Dashboard" },
  { to: "/cases", icon: "folder", label: "Cases" },
  { to: "/clients", icon: "users", label: "Clients" },
  { to: "/lawyers", icon: "scale", label: "Lawyers" },
  { to: "/hearings", icon: "calendar", label: "Hearings" },
];

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">LT</div>
          <div className="sidebar-brand-text">LexTrack</div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="sidebar-icon"><Icon name={item.icon} /></span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>
      <div
        className={`sidebar-overlay ${open ? "open" : ""}`}
        onClick={onClose}
      ></div>
    </>
  );
};

export default Sidebar;
