// ── Couche API — dashboard ─────────────────────────────────
// Tous les appels vers le backend Render.
// Le token JWT est stocké dans localStorage sous "gh_token".

export const API_URL = import.meta.env.VITE_API_URL || "https://get-here-server-nd17.onrender.com";

const TOKEN_KEY = "gh_token";

export const getToken  = ()      => localStorage.getItem(TOKEN_KEY);
export const setToken  = (t)     => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = ()     => localStorage.removeItem(TOKEN_KEY);

// ── Helper fetch ──────────────────────────────────────────
async function req(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erreur ${res.status}`);
  return json;
}

// ── Auth ──────────────────────────────────────────────────
export const apiLogin = (phone, password) =>
  req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });

export const apiGetMe = () => req("/api/auth/me");

export const apiUpdateProfile = (data) =>
  req("/api/auth/profile", { method: "PATCH", body: JSON.stringify(data) });

export const apiChangePassword = (currentPassword, newPassword) =>
  req("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

// ── Produits ──────────────────────────────────────────────
export const apiGetProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return req(`/api/products${qs ? `?${qs}` : ""}`);
};

export const apiGetProduct = (id) => req(`/api/products/${id}`);

export const apiCreateProduct = (data) =>
  req("/api/products", { method: "POST", body: JSON.stringify(data) });

export const apiUpdateProduct = (id, data) =>
  req(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const apiDeleteProduct = (id) =>
  req(`/api/products/${id}`, { method: "DELETE" });

// ── Catégories ────────────────────────────────────────────
export const apiGetCategories = () => req("/api/categories");

export const apiCreateCategory = (label, icon) =>
  req("/api/categories", { method: "POST", body: JSON.stringify({ label, icon }) });

// ── Commandes ─────────────────────────────────────────────
export const apiGetOrders = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return req(`/api/orders${qs ? `?${qs}` : ""}`);
};

export const apiUpdateOrderStatus = (id, status) =>
  req(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });

// ── Upload images ─────────────────────────────────────────
export const apiUploadImages = async (files) => {
  const token = getToken();
  const form  = new FormData();
  for (const file of files) form.append("images", file);

  const res = await fetch(`${API_URL}/api/upload/images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Upload échoué ${res.status}`);
  return json; // { urls: [...] }
};

export const apiDeleteImage = (url) =>
  req("/api/upload/image", { method: "DELETE", body: JSON.stringify({ url }) });

// ── Analytics ─────────────────────────────────────────────
export const apiGetOverview      = ()       => req("/api/analytics/overview");
export const apiGetTopProducts   = (params) => {
  const qs = new URLSearchParams(params).toString();
  return req(`/api/analytics/top-products${qs ? `?${qs}` : ""}`);
};
export const apiGetOrdersByStatus = () => req("/api/analytics/orders-by-status");
export const apiGetWeekly         = () => req("/api/analytics/weekly");
