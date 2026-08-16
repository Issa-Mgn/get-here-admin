// ── Auth store ─────────────────────────────────────────────
// Stockage simple en localStorage.
// En prod, remplacer par une vraie API + JWT.

const AUTH_KEY    = "gh_admin_auth";
const SESSION_KEY = "gh_admin_session";

const DEFAULT_CREDENTIALS = {
  phone:    "+229 01 29 14 01 43",
  password: "gethere2026",          // mot de passe par défaut
  name:     "Admin",
  boutique: "GetHere",
};

// ── Credentials ───────────────────────────────────────────
export const getCredentials = () => {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : DEFAULT_CREDENTIALS;
};

export const saveCredentials = (data) =>
  localStorage.setItem(AUTH_KEY, JSON.stringify({ ...getCredentials(), ...data }));

// ── Session ───────────────────────────────────────────────
export const isAuthenticated = () =>
  localStorage.getItem(SESSION_KEY) === "1";

export const login = (phone, password) => {
  const creds = getCredentials();
  // Compare numéro normalisé + mot de passe
  const normalizePhone = (p) => p.replace(/\s/g, "");
  if (
    normalizePhone(creds.phone) === normalizePhone(phone) &&
    creds.password === password
  ) {
    localStorage.setItem(SESSION_KEY, "1");
    return true;
  }
  return false;
};

export const logout = () => localStorage.removeItem(SESSION_KEY);
