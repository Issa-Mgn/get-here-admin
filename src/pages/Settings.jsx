import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCredentials, saveCredentials } from "../data/auth";
import "./Settings.css";

const Section = ({ title, children }) => (
  <div className="settings-section card">
    <h3 className="settings-section__title">{title}</h3>
    {children}
  </div>
);

export default function Settings() {
  const navigate  = useNavigate();
  const creds     = getCredentials();

  // ── Profil ──
  const [name,    setName]    = useState(creds.name    ?? "Admin");
  const [boutique, setBoutique] = useState(creds.boutique ?? "GetHere");
  const [phone,   setPhone]   = useState(creds.phone   ?? "");
  const [profileSaved, setProfileSaved] = useState(false);

  // ── Mot de passe ──
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd,     setNewPwd]     = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const [pwdError,    setPwdError]    = useState("");
  const [pwdSaved,    setPwdSaved]    = useState(false);

  /* ── Sauvegarde profil ── */
  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!phone.trim() || !name.trim()) return;
    saveCredentials({ name: name.trim(), boutique: boutique.trim(), phone: phone.trim() });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  /* ── Changement mot de passe ── */
  const handleSavePwd = (e) => {
    e.preventDefault();
    setPwdError("");
    if (!currentPwd) { setPwdError("Remplis le mot de passe actuel."); return; }
    if (currentPwd !== creds.password) { setPwdError("Mot de passe actuel incorrect."); return; }
    if (newPwd.length < 6) { setPwdError("Le nouveau mot de passe doit faire au moins 6 caractères."); return; }
    if (newPwd !== confirmPwd) { setPwdError("Les mots de passe ne correspondent pas."); return; }
    saveCredentials({ password: newPwd });
    setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
    setPwdSaved(true);
    setTimeout(() => setPwdSaved(false), 2500);
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <span className="label-sm">Configuration</span>
          <h2 style={{ color: "var(--text)", fontSize: "1.3rem", fontWeight: 800 }}>
            Paramètres
          </h2>
        </div>
      </div>

      <div className="settings-grid">

        {/* ── Profil ── */}
        <Section title="Profil & Boutique">
          <form onSubmit={handleSaveProfile} className="settings-form">

            <div className="settings-field">
              <label>Nom d'affichage</label>
              <div className="settings-input-wrap">
                <i className="bi bi-person" />
                <input
                  type="text"
                  placeholder="Admin"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="settings-field">
              <label>Nom de la boutique</label>
              <div className="settings-input-wrap">
                <i className="bi bi-shop" />
                <input
                  type="text"
                  placeholder="GetHere"
                  value={boutique}
                  onChange={e => setBoutique(e.target.value)}
                />
              </div>
            </div>

            <div className="settings-field">
              <label>Numéro de téléphone (connexion)</label>
              <div className="settings-input-wrap">
                <i className="bi bi-phone" />
                <input
                  type="tel"
                  placeholder="+229 01 00 00 00 00"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />
              </div>
              <span className="settings-hint">Ce numéro sert à la connexion et aux liens WhatsApp.</span>
            </div>

            {profileSaved && <Toast text="Profil mis à jour !" />}

            <button type="submit" className="btn-primary settings-save-btn">
              <i className="bi bi-check-lg" /> Enregistrer
            </button>
          </form>
        </Section>

        {/* ── Mot de passe ── */}
        <Section title="Changer le mot de passe">
          <form onSubmit={handleSavePwd} className="settings-form">

            <div className="settings-field">
              <label>Mot de passe actuel</label>
              <div className="settings-input-wrap">
                <i className="bi bi-lock" />
                <input
                  type={showCurrent ? "text" : "password"}
                  placeholder="••••••••"
                  value={currentPwd}
                  onChange={e => { setCurrentPwd(e.target.value); setPwdError(""); }}
                  autoComplete="current-password"
                />
                <button type="button" className="settings-eye" onClick={() => setShowCurrent(v => !v)}>
                  <i className={`bi bi-eye${showCurrent ? "-slash" : ""}`} />
                </button>
              </div>
            </div>

            <div className="settings-field">
              <label>Nouveau mot de passe</label>
              <div className="settings-input-wrap">
                <i className="bi bi-lock-fill" />
                <input
                  type={showNew ? "text" : "password"}
                  placeholder="Minimum 6 caractères"
                  value={newPwd}
                  onChange={e => { setNewPwd(e.target.value); setPwdError(""); }}
                  autoComplete="new-password"
                />
                <button type="button" className="settings-eye" onClick={() => setShowNew(v => !v)}>
                  <i className={`bi bi-eye${showNew ? "-slash" : ""}`} />
                </button>
              </div>
            </div>

            <div className="settings-field">
              <label>Confirmer le nouveau mot de passe</label>
              <div className="settings-input-wrap">
                <i className="bi bi-lock-fill" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPwd}
                  onChange={e => { setConfirmPwd(e.target.value); setPwdError(""); }}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Indicateur force */}
            {newPwd && <PasswordStrength pwd={newPwd} />}

            {pwdError && (
              <div className="settings-error">
                <i className="bi bi-exclamation-circle" /> {pwdError}
              </div>
            )}
            {pwdSaved && <Toast text="Mot de passe modifié !" />}

            <button type="submit" className="btn-primary settings-save-btn">
              <i className="bi bi-shield-check" /> Changer le mot de passe
            </button>
          </form>
        </Section>

        {/* ── Infos app ── */}
        <Section title="À propos">
          <div className="settings-about">
            <div className="settings-about__row">
              <span>Version</span>
              <strong>1.0.0</strong>
            </div>
            <div className="settings-about__row">
              <span>Environnement</span>
              <strong>Développement</strong>
            </div>
            <div className="settings-about__row">
              <span>Données</span>
              <strong>Stockage local (localStorage)</strong>
            </div>
            <div className="settings-about__row">
              <span>Site principal</span>
              <a href="https://get-here.netlify.app" target="_blank" rel="noreferrer">
                get-here.netlify.app <i className="bi bi-box-arrow-up-right" />
              </a>
            </div>
          </div>

          {/* Reset données */}
          <div className="settings-danger-zone">
            <span className="label-sm" style={{ color: "#f44336" }}>Zone dangereuse</span>
            <p>Réinitialiser toutes les données (produits, commandes) aux valeurs par défaut.</p>
            <button
              className="btn-danger"
              onClick={() => {
                if (window.confirm("Réinitialiser toutes les données ? Cette action est irréversible.")) {
                  localStorage.removeItem("gh_admin_products");
                  localStorage.removeItem("gh_admin_orders");
                  localStorage.removeItem("gh_admin_categories");
                  window.location.reload();
                }
              }}
            >
              <i className="bi bi-arrow-counterclockwise" /> Réinitialiser les données
            </button>
          </div>
        </Section>

      </div>
    </div>
  );
}

/* ── Sous-composants ── */

function Toast({ text }) {
  return (
    <div className="settings-toast">
      <i className="bi bi-check-circle-fill" /> {text}
    </div>
  );
}

function PasswordStrength({ pwd }) {
  const score = [
    pwd.length >= 8,
    /[A-Z]/.test(pwd),
    /[0-9]/.test(pwd),
    /[^A-Za-z0-9]/.test(pwd),
  ].filter(Boolean).length;

  const labels = ["Très faible", "Faible", "Moyen", "Fort", "Très fort"];
  const colors = ["#f44336", "#ff5500", "#ffc107", "#4caf50", "#25d366"];

  return (
    <div className="pwd-strength">
      <div className="pwd-strength__bars">
        {[0,1,2,3].map(i => (
          <div
            key={i}
            className="pwd-strength__bar"
            style={{ background: i < score ? colors[score] : "rgba(255,255,255,0.08)" }}
          />
        ))}
      </div>
      <span style={{ color: colors[score] }}>{labels[score]}</span>
    </div>
  );
}
