import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getAdminInfo } from "../data/auth";
import "./Topbar.css";

const TITLES = {
  "/":                 "Tableau de bord",
  "/produits":         "Produits",
  "/commandes":        "Commandes",
  "/activite":         "Activité",
  "/produits/nouveau": "Nouveau produit",
  "/parametres":       "Paramètres",
};

export default function Topbar({ onLogout }) {
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const title = TITLES[pathname] || TITLES[pathname.replace(/\/\d+\/edit$/, "")] || "GetHere Admin";

  const creds = getAdminInfo();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const goTo = (path) => { setMenuOpen(false); navigate(path); };
  const handleLogout = () => { setMenuOpen(false); onLogout(); };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <h1 className="topbar__title">{title}</h1>
      </div>

      <div className="topbar__right">
        <a
          href="https://get-here.netlify.app"
          target="_blank"
          rel="noreferrer"
          className="topbar__site-link"
        >
          <i className="bi bi-box-arrow-up-right" />
          <span>Voir le site</span>
        </a>

        {/* Menu hamburger */}
        <div className="topbar__menu-wrap" ref={menuRef}>
          <button
            className={`topbar__hamburger ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            <span /><span /><span />
          </button>

          {menuOpen && (
            <div className="topbar__dropdown">
              {/* Profil */}
              <div className="topbar__dropdown-header">
                <div className="topbar__dropdown-avatar">
                  {(creds.name?.[0] ?? "A").toUpperCase()}
                </div>
                <div>
                  <strong>{creds.name ?? "Admin"}</strong>
                  <span>{creds.phone ?? ""}</span>
                </div>
              </div>

              <div className="topbar__dropdown-divider" />

              <button className="topbar__dropdown-item" onClick={() => goTo("/parametres")}>
                <i className="bi bi-gear" />
                Paramètres
              </button>

              <div className="topbar__dropdown-divider" />

              <button className="topbar__dropdown-item danger" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right" />
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
