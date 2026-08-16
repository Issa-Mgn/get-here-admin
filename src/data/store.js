// ── Store localStorage ─────────────────────────────────────

const PRODUCTS_KEY   = "gh_admin_products";
const ORDERS_KEY     = "gh_admin_orders";
const CATEGORIES_KEY = "gh_admin_categories";

// ── Catégories ────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { id: "vetements",   label: "Vêtements" },
  { id: "chaussures",  label: "Chaussures" },
  { id: "perruques",   label: "Perruques & Mèches" },
  { id: "accessoires", label: "Bijoux & Accessoires" },
  { id: "cosmetiques", label: "Cosmétiques" },
  { id: "cuisine",     label: "Cuisine & Maison" },
];

export const getCategories = () => {
  const raw = localStorage.getItem(CATEGORIES_KEY);
  return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
};

export const saveCategories = (list) =>
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(list));

export const addCategory = (label) => {
  const cats = getCategories();
  // id = slug basique
  const id = label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
  if (cats.some(c => c.id === id)) return cats; // déjà existant
  const updated = [...cats, { id, label }];
  saveCategories(updated);
  return updated;
};

/** @deprecated use getCategories() */
export const CATEGORIES = DEFAULT_CATEGORIES;

// ── Produits ──────────────────────────────────────────────
const defaultProducts = [
  { id: 1,  name: "Robe Élégante Soirée",   category: "vetements",   price: 18500, oldPrice: 24000, stock: 12, badge: "Promo",   images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80"], views: 342, orders: 28, published: true },
  { id: 2,  name: "T-Shirt Premium Homme",  category: "vetements",   price: 7500,  oldPrice: null,  stock: 30, badge: null,      images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80"], views: 215, orders: 19, published: true },
  { id: 3,  name: "Sneakers Femme Blanc",   category: "chaussures",  price: 19500, oldPrice: 24000, stock: 8,  badge: "Promo",   images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80"], views: 489, orders: 41, published: true },
  { id: 4,  name: "Perruque Lisse Longue",  category: "perruques",   price: 35000, oldPrice: 45000, stock: 5,  badge: "Promo",   images: ["https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&q=80"], views: 612, orders: 53, published: true },
  { id: 5,  name: "Crème Éclat Visage",     category: "cosmetiques", price: 11000, oldPrice: 14000, stock: 24, badge: "Promo",   images: ["https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80"], views: 287, orders: 34, published: true },
  { id: 6,  name: "Set Casseroles Inox",    category: "cuisine",     price: 45000, oldPrice: 58000, stock: 7,  badge: "Promo",   images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80"], views: 198, orders: 15, published: true },
  { id: 7,  name: "Collier Perles Dorées",  category: "accessoires", price: 8500,  oldPrice: null,  stock: 18, badge: null,      images: ["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80"], views: 403, orders: 37, published: true },
  { id: 8,  name: "Sac à Main Cuir",        category: "accessoires", price: 32000, oldPrice: 40000, stock: 11, badge: "Promo",   images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80"], views: 528, orders: 44, published: true },
  { id: 9,  name: "Jean Skinny Femme",      category: "vetements",   price: 15000, oldPrice: 19000, stock: 16, badge: "Promo",   images: ["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&q=80"], views: 374, orders: 31, published: true },
  { id: 10, name: "Kit Maquillage Complet", category: "cosmetiques", price: 28000, oldPrice: 35000, stock: 9,  badge: "Nouveau", images: ["https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&q=80"], views: 445, orders: 38, published: false },
];

/** Compatibilité : expose .image (première image) si besoin */
const hydrate = (p) => ({ ...p, image: p.images?.[0] ?? p.image ?? "" });

export const getProducts = () => {
  const raw = localStorage.getItem(PRODUCTS_KEY);
  const list = raw ? JSON.parse(raw) : defaultProducts;
  return list.map(p => ({
    ...p,
    images: p.images ?? (p.image ? [p.image] : []),
    image:  p.images?.[0] ?? p.image ?? "",
  }));
};

export const saveProducts = (list) =>
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));

// ── Commandes ─────────────────────────────────────────────
const defaultOrders = [
  { id: "CMD-001", customer: "Afi Kodjovi",  phone: "+229 97 12 34 56", items: [{ name: "Robe Élégante Soirée", qty: 1, price: 18500 }], total: 18500, status: "livré",      date: "2026-08-10", city: "Porto-Novo" },
  { id: "CMD-002", customer: "Kofi Mensah",  phone: "+229 96 45 67 89", items: [{ name: "Sneakers Femme Blanc", qty: 1, price: 19500 }, { name: "T-Shirt Premium Homme", qty: 2, price: 15000 }], total: 34500, status: "en cours",   date: "2026-08-12", city: "Cotonou" },
  { id: "CMD-003", customer: "Séna Dossou",  phone: "+229 95 23 45 67", items: [{ name: "Perruque Lisse Longue", qty: 1, price: 35000 }], total: 35000, status: "confirmé",  date: "2026-08-13", city: "Porto-Novo" },
  { id: "CMD-004", customer: "Mawuli Agba",  phone: "+229 97 89 01 23", items: [{ name: "Crème Éclat Visage", qty: 2, price: 22000 }, { name: "Kit Maquillage Complet", qty: 1, price: 28000 }], total: 50000, status: "en attente", date: "2026-08-14", city: "Abomey-Calavi" },
  { id: "CMD-005", customer: "Ayaba Tchede", phone: "+229 96 34 56 78", items: [{ name: "Sac à Main Cuir", qty: 1, price: 32000 }], total: 32000, status: "livré",      date: "2026-08-08", city: "Porto-Novo" },
  { id: "CMD-006", customer: "Fiacre Kpodo", phone: "+229 95 67 89 01", items: [{ name: "Collier Perles Dorées", qty: 2, price: 17000 }, { name: "Boucles d'oreilles", qty: 1, price: 5500 }], total: 22500, status: "livré",      date: "2026-08-07", city: "Parakou" },
];

export const getOrders = () => {
  const raw = localStorage.getItem(ORDERS_KEY);
  return raw ? JSON.parse(raw) : defaultOrders;
};
export const saveOrders = (list) =>
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list));

// ── Activité ──────────────────────────────────────────────
export const getActivity = () => [
  { date: "Lun", visits: 120, orders: 8 },
  { date: "Mar", visits: 180, orders: 14 },
  { date: "Mer", visits: 145, orders: 11 },
  { date: "Jeu", visits: 220, orders: 18 },
  { date: "Ven", visits: 310, orders: 25 },
  { date: "Sam", visits: 280, orders: 22 },
  { date: "Dim", visits: 195, orders: 16 },
];

// ── Utils ─────────────────────────────────────────────────
export const formatPrice = (n) =>
  new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

export const STATUS_COLORS = {
  "livré":      { bg: "rgba(37,211,102,0.12)",  color: "#25d366" },
  "en cours":   { bg: "rgba(255,193,7,0.12)",   color: "#ffc107" },
  "confirmé":   { bg: "rgba(33,150,243,0.12)",  color: "#2196f3" },
  "en attente": { bg: "rgba(255,85,0,0.12)",    color: "#ff5500" },
  "annulé":     { bg: "rgba(244,67,54,0.12)",   color: "#f44336" },
};
