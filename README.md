# GetHere Admin — Tableau de bord

Dashboard d'administration pour la boutique en ligne **GetHere** (Porto-Novo, Bénin).
Construit avec React + Vite.

---

## Stack

- **React 18** + **Vite**
- **React Router v6** — navigation SPA
- **Recharts** — graphiques (area, bar, pie)
- **Bootstrap Icons** — icônes
- **Google Fonts** — Outfit
- Stockage local via `localStorage` (pas de backend)

---

## Lancer le projet

```bash
cd dashboard
npm install
npm run dev
```

Le serveur démarre sur `http://localhost:5173`.

### Accès mobile (même réseau Wi-Fi)

Vite expose automatiquement le serveur sur le réseau local.  
L'adresse Network s'affiche dans le terminal au démarrage — tape-la sur ton téléphone.

---

## Connexion

| Champ     | Valeur par défaut         |
|-----------|---------------------------|
| Téléphone | `+229 01 29 14 01 43`     |
| Mot de passe | `gethere2026`          |

Les identifiants sont modifiables dans **Paramètres** une fois connecté.

---

## Structure

```
src/
├── assets/
│   └── logo.webp
├── components/
│   ├── Sidebar.jsx / .css      — Sidebar desktop + Bottom nav mobile
│   ├── Topbar.jsx / .css       — Barre supérieure + menu hamburger
│   ├── ProductPreview.jsx/.css — Modal aperçu produit
├── data/
│   ├── store.js                — Produits, commandes, catégories (localStorage)
│   └── auth.js                 — Session, login, logout
├── pages/
│   ├── Login.jsx / .css        — Page de connexion
│   ├── Overview.jsx / .css     — Tableau de bord (KPI, graphiques, commandes récentes)
│   ├── Products.jsx / .css     — Liste des produits avec aperçu
│   ├── ProductForm.jsx / .css  — Ajout / modification d'un produit
│   ├── Orders.jsx / .css       — Gestion des commandes
│   ├── Activity.jsx / .css     — Statistiques & analytiques
│   └── Settings.jsx / .css     — Paramètres (profil, mot de passe, reset)
├── App.jsx                     — Routing + protection des routes
├── App.css                     — Layout global + composants partagés
└── index.css                   — Variables CSS + reset
```

---

## Fonctionnalités

### Tableau de bord
- KPI : chiffre d'affaires, commandes, produits, visites
- Graphiques visites & commandes de la semaine
- Top produits par vues
- Commandes récentes
- **FAB +** sur mobile pour ajouter un produit rapidement

### Produits
- Liste avec filtres par catégorie et recherche
- Toggle publier / masquer
- **Aperçu produit** (modal fidèle au site client)
- Ajout / modification avec upload de 3 photos depuis la galerie
- Ajout de nouvelles catégories à la volée

### Commandes
- Filtres par statut
- Détail expandable par commande
- Changement de statut inline
- Lien WhatsApp direct vers le client

### Activité
- Revenu estimé par jour
- Répartition des vues par catégorie (pie chart)
- Top 8 articles les plus vus (barres horizontales)
- Répartition des commandes par statut
- Insights automatiques (stock faible, article populaire…)

### Paramètres
- Modifier nom, numéro de téléphone, nom de boutique
- Changer le mot de passe (avec indicateur de force)
- Réinitialiser toutes les données

---

## Navigation mobile

Sur mobile la sidebar est masquée.  
La navigation se fait via la **bottom bar** fixe en bas (style app native) :
`Dashboard · Produits · Commandes · Activité`

---

## Build production

```bash
npm run build
```

Les fichiers sont générés dans `dist/`.
