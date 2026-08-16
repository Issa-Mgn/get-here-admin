import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../data/auth";
import logo from "../assets/logo.webp";
import "./Login.css";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [phone, setPhone]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) {
      setError("Remplis tous les champs.");
      return;
    }
    setLoading(true);
    setError("");

    // Petit délai pour simuler une requête (effet pro)
    await new Promise(r => setTimeout(r, 600));

    const ok = login(phone, password);
    setLoading(false);

    if (ok) {
      onLogin();
      navigate("/", { replace: true });
    } else {
      setError("Numéro ou mot de passe incorrect.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo */}
        <div className="login-logo">
          <img src={logo} alt="GetHere" />
          <div>
            <span className="login-logo__name">Get<em>Here</em></span>
            <span className="login-logo__badge">Admin</span>
          </div>
        </div>

        <div className="login-heading">
          <h1>Connexion</h1>
          <p>Accède à ton tableau de bord</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>

          {/* Numéro de téléphone */}
          <div className="login-field">
            <label htmlFor="phone">Numéro de téléphone</label>
            <div className="login-input-wrap">
              <i className="bi bi-phone" />
              <input
                id="phone"
                type="tel"
                placeholder="+229 01 00 00 00 00"
                value={phone}
                onChange={e => { setPhone(e.target.value); setError(""); }}
                autoComplete="tel"
                autoFocus
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="login-field">
            <label htmlFor="password">Mot de passe</label>
            <div className="login-input-wrap">
              <i className="bi bi-lock" />
              <input
                id="password"
                type={showPwd ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPwd(v => !v)}
                aria-label={showPwd ? "Masquer" : "Afficher"}
              >
                <i className={`bi bi-eye${showPwd ? "-slash" : ""}`} />
              </button>
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div className="login-error">
              <i className="bi bi-exclamation-circle" />
              {error}
            </div>
          )}

          {/* Submit */}
          <button type="submit" className="login-submit" disabled={loading}>
            {loading
              ? <><span className="login-spinner" /> Connexion…</>
              : <><i className="bi bi-arrow-right-circle" /> Se connecter</>
            }
          </button>

        </form>

        <p className="login-hint">
          <i className="bi bi-shield-lock" />
          Accès réservé aux administrateurs GetHere
        </p>
      </div>
    </div>
  );
}
