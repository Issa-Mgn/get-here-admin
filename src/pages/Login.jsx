import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../data/auth";
import logo from "../assets/logo.webp";
import "./Login.css";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [phone,    setPhone]    = useState("");
  const [password, setPassword] = useState("");
  const [showPwd,  setShowPwd]  = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) { setError("Champs requis."); return; }
    setLoading(true);
    setError("");
    try {
      await login(phone, password);
      onLogin();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Numéro ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp">

      {/* ── Panneau gauche ── */}
      <div className="lp__left">
        <div className="lp__brand">
          <img src={logo} alt="GetHere" className="lp__logo" />
          <span className="lp__name">Get<em>Here</em></span>
        </div>
        <p className="lp__tagline">
          Tableau de bord<br />administrateur
        </p>
        <div className="lp__deco" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>

      {/* ── Panneau droit ── */}
      <div className="lp__right">
        <form className="lp__form" onSubmit={handleSubmit} noValidate>

          <div className="lp__form-header">
            <span className="lp__tag">ADMIN</span>
            <h1>Connexion</h1>
          </div>

          {/* Téléphone */}
          <div className="lp__field">
            <label htmlFor="lp-phone">Téléphone</label>
            <input
              id="lp-phone"
              type="tel"
              placeholder="+229 01 00 00 00 00"
              value={phone}
              onChange={e => { setPhone(e.target.value); setError(""); }}
              autoComplete="tel"
              autoFocus
            />
          </div>

          {/* Mot de passe */}
          <div className="lp__field">
            <label htmlFor="lp-pwd">Mot de passe</label>
            <div className="lp__pwd-wrap">
              <input
                id="lp-pwd"
                type={showPwd ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="lp__eye"
                onClick={() => setShowPwd(v => !v)}
                tabIndex={-1}
                aria-label={showPwd ? "Masquer" : "Voir"}
              >
                <i className={`bi bi-eye${showPwd ? "-slash" : ""}`} />
              </button>
            </div>
          </div>

          {error && <p className="lp__error">{error}</p>}

          <button type="submit" className="lp__submit" disabled={loading}>
            {loading
              ? <span className="lp__spinner" />
              : "Entrer"
            }
          </button>

        </form>
      </div>
    </div>
  );
}
