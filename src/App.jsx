import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Link, Navigate } from "react-router-dom";
import Sidebar, { BottomNav } from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Overview from "./pages/Overview";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";
import Orders from "./pages/Orders";
import Activity from "./pages/Activity";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import { isAuthenticated, logout } from "./data/auth";
import "./App.css";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Layout({ onLogout }) {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const isOverview = pathname === "/";

  return (
    <div className="app-layout">
      {/* Sidebar — desktop uniquement */}
      <div className="sidebar-wrapper">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>

      {/* Main */}
      <div className="main-wrapper">
        <Topbar onLogout={onLogout} />
        <main className="page-area">
          <ScrollTop />
          <Routes>
            <Route path="/"                   element={<Overview />} />
            <Route path="/produits"           element={<Products />} />
            <Route path="/produits/nouveau"   element={<ProductForm />} />
            <Route path="/produits/:id/edit"  element={<ProductForm />} />
            <Route path="/commandes"          element={<Orders />} />
            <Route path="/activite"           element={<Activity />} />
            <Route path="/parametres"         element={<Settings />} />
            <Route path="*"                   element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* FAB + tableau de bord (mobile) */}
      {isOverview && (
        <Link to="/produits/nouveau" className="fab" aria-label="Ajouter un produit">
          <i className="bi bi-plus" />
        </Link>
      )}

      {/* Bottom nav — mobile */}
      <BottomNav />
    </div>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated());

  const handleLogin  = () => setAuthed(true);
  const handleLogout = () => { logout(); setAuthed(false); };

  return (
    <BrowserRouter>
      {authed
        ? <Layout onLogout={handleLogout} />
        : (
          <Routes>
            <Route path="*" element={<Login onLogin={handleLogin} />} />
          </Routes>
        )
      }
    </BrowserRouter>
  );
}
