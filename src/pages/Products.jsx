import { useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, saveProducts, formatPrice, getCategories } from "../data/store";
import ProductPreview from "../components/ProductPreview";
import "./Products.css";

export default function Products() {
  const [products, setProducts] = useState(getProducts());
  const [search, setSearch]       = useState("");
  const [cat, setCat]             = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);
  const categories = getCategories();

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = cat === "all" || p.category === cat;
    return matchSearch && matchCat;
  });

  const togglePublish = (id) => {
    const updated = products.map(p => p.id === id ? { ...p, published: !p.published } : p);
    setProducts(updated);
    saveProducts(updated);
  };

  const deleteProduct = (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
    setConfirmId(null);
  };

  return (
    <div className="products-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <span className="label-sm">Catalogue</span>
          <h2 style={{ color: "var(--text)", fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.3px" }}>
            {products.length} produit{products.length > 1 ? "s" : ""}
          </h2>
        </div>
        <Link to="/produits/nouveau" className="btn-primary">
          <i className="bi bi-plus-lg" /> Nouveau produit
        </Link>
      </div>

      {/* Filters */}
      <div className="products-filters card">
        <div className="filter-search">
          <i className="bi bi-search" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch("")}><i className="bi bi-x" /></button>}
        </div>
        <div className="filter-cats">
          <button className={cat === "all" ? "active" : ""} onClick={() => setCat("all")}>
            Tout ({products.length})
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              className={cat === c.id ? "active" : ""}
              onClick={() => setCat(c.id)}
            >
              {c.label} ({products.filter(p => p.category === c.id).length})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card products-table-wrap">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-box-seam" />
            <p>Aucun produit trouvé</p>
          </div>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Vues</th>
                <th>Commandes</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  {/* Produit — cliquable pour aperçu */}
                  <td>
                    <div
                      className="product-cell product-cell--clickable"
                      onClick={() => setPreviewProduct(p)}
                      title="Voir l'aperçu"
                    >
                      <img src={p.image} alt={p.name} className="product-thumb" />
                      <div>
                        <span className="product-name">{p.name}</span>
                        {p.badge && <span className="product-badge">{p.badge}</span>}
                      </div>
                    </div>
                  </td>
                  <td><span className="cat-tag">{p.category}</span></td>
                  <td>
                    <div className="price-cell">
                      <span className="price-current">{formatPrice(p.price)}</span>
                      {p.oldPrice && <span className="price-old">{formatPrice(p.oldPrice)}</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`stock-badge ${p.stock <= 5 ? "low" : p.stock <= 10 ? "medium" : "ok"}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="num-cell">{p.views}</td>
                  <td className="num-cell">{p.orders}</td>
                  <td>
                    <button
                      className={`publish-btn ${p.published ? "on" : "off"}`}
                      onClick={() => togglePublish(p.id)}
                    >
                      <span className="toggle-track">
                        <span className="toggle-thumb" />
                      </span>
                      <span>{p.published ? "Publié" : "Masqué"}</span>
                    </button>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="action-btn preview"
                        title="Aperçu"
                        onClick={() => setPreviewProduct(p)}
                      >
                        <i className="bi bi-eye" />
                      </button>
                      <Link to={`/produits/${p.id}/edit`} className="action-btn edit" title="Modifier">
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        className="action-btn delete"
                        title="Supprimer"
                        onClick={() => setConfirmId(p.id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal aperçu produit */}
      {previewProduct && (
        <ProductPreview
          product={previewProduct}
          onClose={() => setPreviewProduct(null)}
        />
      )}

      {/* Modal confirmation suppression */}
      {confirmId !== null && (
        <div className="modal-overlay" onClick={() => setConfirmId(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <i className="bi bi-exclamation-triangle modal-icon" />
            <h3>Supprimer ce produit ?</h3>
            <p>Cette action est irréversible.</p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirmId(null)}>Annuler</button>
              <button className="btn-danger" onClick={() => deleteProduct(confirmId)}>
                <i className="bi bi-trash" /> Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
