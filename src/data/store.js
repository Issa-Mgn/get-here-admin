// ── Store — dashboard ─────────────────────────────────────
// Toutes les données viennent de l'API.
// Les fonctions retournent des Promises.
// Les composants existants (synchrones) gardent un cache localStorage
// le temps de la migration complète.

import {
  apiGetProducts, apiCreateProduct, apiUpdateProduct, apiDeleteProduct,
  apiGetCategories, apiCreateCategory,
  apiGetOrders, apiUpdateOrderStatus,
  apiGetWeekly,
} from "./api";

// ── Utilitaires ───────────────────────────────────────────
export const formatPrice = (n) =>
  new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

export const STATUS_COLORS = {
  "livré":      { bg: "rgba(37,211,102,0.12)",  color: "#25d366" },
  "en cours":   { bg: "rgba(255,193,7,0.12)",   color: "#ffc107" },
  "confirmé":   { bg: "rgba(33,150,243,0.12)",  color: "#2196f3" },
  "en attente": { bg: "rgba(255,85,0,0.12)",    color: "#ff5500" },
  "annulé":     { bg: "rgba(244,67,54,0.12)",   color: "#f44336" },
};

// ── Catégories par défaut (fallback si API indisponible) ──
export const DEFAULT_CATEGORIES = [
  { id: "vetements",   label: "Vêtements" },
  { id: "chaussures",  label: "Chaussures" },
  { id: "perruques",   label: "Perruques & Mèches" },
  { id: "accessoires", label: "Bijoux & Accessoires" },
  { id: "cosmetiques", label: "Cosmétiques" },
  { id: "cuisine",     label: "Cuisine & Maison" },
];
/** @deprecated — utiliser useCategoriesData() */
export const CATEGORIES = DEFAULT_CATEGORIES;

// ── Fonctions async (API) ─────────────────────────────────

export const fetchProducts   = ()       => apiGetProducts();
export const fetchCategories = ()       => apiGetCategories();
export const fetchOrders     = (params) => apiGetOrders(params);
export const fetchActivity   = ()       => apiGetWeekly();

export const createProduct = (data)     => apiCreateProduct(data);
export const updateProduct = (id, data) => apiUpdateProduct(id, data);
export const deleteProduct = (id)       => apiDeleteProduct(id);

export const createCategory = (label)   => apiCreateCategory(label);

export const updateOrderStatus = (id, status) => apiUpdateOrderStatus(id, status);

// ── Helpers de normalisation ──────────────────────────────
// L'API retourne old_price, orders_count — on normalise pour le dashboard

export const normalizeProduct = (p) => ({
  ...p,
  oldPrice:    p.old_price     ?? p.oldPrice    ?? null,
  orders:      p.orders_count  ?? p.orders      ?? 0,
  image:       p.images?.[0]   ?? p.image       ?? "",
  images:      p.images        ?? (p.image ? [p.image] : []),
});

export const normalizeOrder = (o) => ({
  ...o,
  id:       o.ref        ?? o.id,
  date:     o.created_at ? o.created_at.slice(0, 10) : o.date,
  total:    o.total,
});
