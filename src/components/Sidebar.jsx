import { NavLink } from "react-router-dom";
import logo from "../assets/logo.webp";
import "./Sidebar.css";

const NAV = [
  { to: "/",          icon: "bi-grid",      label: "Dashboard" },
  { to: "/produits",  icon: "bi-box-seam",  label: "Produits" },
  { to: "/commandes", icon: "bi-bag-check", label: "Commandes" },
  { to: "/activite",  icon: "bi-bar-chart", label: "Activité" },
];

/* ── Sidebar latérale — desktop seulement ── */
export function Sidebar({ collapsed, setCollapsed }) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Logo */}
      <div className="sidebar__logo">
        <img src={logo} alt="GetHere" />
        {!collapsed && <span>Get<em>Here</em> <small>Admin</small></span>}
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `sidebar__link ${isActive ? "active" : ""}`}
            title={collapsed ? label : ""}
          >
            <i className={`bi ${icon}`} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar__footer">
        <a
          href="https://wa.me/2290191463965"
          target="_blank"
          rel="noreferrer"
          className="sidebar__wa"
          title={collapsed ? "WhatsApp" : ""}
        >
          <i className="bi bi-whatsapp" />
          {!collapsed && <span>+229 01 91 46 39 65</span>}
        </a>
        <button
          className="sidebar__toggle"
          onClick={() => setCollapsed(c => !c)}
          aria-label="Réduire sidebar"
        >
          <i className={`bi bi-chevron-${collapsed ? "right" : "left"}`} />
        </button>
      </div>
    </aside>
  );
}

/* ── Bottom Navigation — mobile seulement ── */
export function BottomNav() {
  return (
    <nav className="bottom-nav" role="navigation" aria-label="Navigation principale">
      {NAV.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) => `bottom-nav__item ${isActive ? "active" : ""}`}
        >
          <i className={`bi ${icon}`} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default Sidebar;
