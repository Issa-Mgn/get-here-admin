// ── Auth — dashboard ──────────────────────────────────────
// Utilise l'API backend. Le JWT est stocké dans localStorage.

import { apiLogin, apiGetMe, setToken, clearToken, getToken } from "./api";

// Session active si token présent
export const isAuthenticated = () => Boolean(getToken());

// Connexion → appel API → stocke le token
export const login = async (phone, password) => {
  const data = await apiLogin(phone, password); // lance une exception si échec
  setToken(data.token);
  // Stocke les infos admin pour affichage immédiat
  localStorage.setItem("gh_admin_info", JSON.stringify(data.admin));
  return data;
};

export const logout = () => {
  clearToken();
  localStorage.removeItem("gh_admin_info");
};

// Infos admin en cache local (évite un appel API à chaque render)
export const getAdminInfo = () => {
  const raw = localStorage.getItem("gh_admin_info");
  return raw ? JSON.parse(raw) : { name: "Admin", phone: "", boutique: "GetHere" };
};

// Rafraîchit les infos depuis l'API et met à jour le cache
export const refreshAdminInfo = async () => {
  try {
    const { admin } = await apiGetMe();
    localStorage.setItem("gh_admin_info", JSON.stringify(admin));
    return admin;
  } catch {
    return getAdminInfo();
  }
};
