import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isAdmin } from "../utils/permissions";

const navItems = [
  { to: "/dashboard", icon: "📊", label: "Dashboard" },
  { to: "/cases", icon: "📁", label: "Cases" },
  { to: "/clients", icon: "👥", label: "Clients" },
  { to: "/lawyers", icon: "⚖️", label: "Lawyers" },
  { to: "/hearings", icon: "📅", label: "Hearings" },
];

const adminOnlyNavItems = [{ to: "/users", icon: "🔐", label: "Users" }];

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

  const items = isAdmin(user) ? [...navItems, ...adminOnlyNavItems] : navItems;

  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">LT</div>
          <div className="sidebar-brand-text">LexTrack</div>
        </div>

        <nav className="sidebar-nav">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="sidebar-icon">{item.icon}</span>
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