import { useState, useEffect } from "react";
import { formatPrice } from "../data/store";
import { apiGetCategories } from "../data/api";
import "./ProductPreview.css";

export default function ProductPreview({ product, onClose }) {
  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize,  setSelectedSize]  = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [tab,      setTab]      = useState("description");
  const [categories, setCats]   = useState([]);

  // Ferme avec Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Charge les catégories pour afficher le label
  useEffect(() => {
    apiGetCategories()
      .then(r => setCats(r.categories ?? []))
      .catch(() => {});
  }, []);

  const gallery  = product.images?.length ? product.images : (product.image ? [product.image] : []);
  const catLabel = categories.find(c => c.id === product.category)?.label || product.category;
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : null;

  const prev = () => setActiveImg(i => (i - 1 + gallery.length) % gallery.length);
  const next = () => setActiveImg(i => (i + 1) % gallery.length);

  const waLink = () => {
    const sizeStr  = selectedSize  ? `\nTaille : *${selectedSize}*`  : "";
    const colorStr = selectedColor ? `\nCouleur : *${selectedColor}*` : "";
    const msg = encodeURIComponent(
      `Bonjour GetHere ! 👋\n\nJe veux commander :\n*${product.name}*${sizeStr}${colorStr}\n\nPrix : *${formatPrice(product.price)}*\n\nMerci de confirmer la disponibilité 🙏`
    );
    return `https://wa.me/2290191463965?text=${msg}`;
  };

  return (
    <div className="preview-overlay" onClick={onClose}>
      <div className="preview-modal" onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="preview-modal__header">
          <div className="preview-modal__title-wrap">
            <span className="label-sm">Aperçu produit</span>
            <span className="preview-modal__status">
              <span className={`preview-dot ${product.published ? "on" : "off"}`} />
              {product.published ? "Publié" : "Masqué"}
            </span>
          </div>
          <button className="preview-close" onClick={onClose} aria-label="Fermer">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="preview-modal__body">

          {/* Galerie */}
          <div className="preview-gallery">
            <div className="preview-gallery__main">
              {gallery.length > 0 ? (
                <img
                  key={activeImg}
                  src={gallery[activeImg]}
                  alt={product.name}
                  className="preview-gallery__img"
                />
              ) : (
                <div className="preview-gallery__empty">
                  <i className="bi bi-image" />
                </div>
              )}
              {discount && <span className="preview-badge promo">−{discount}%</span>}
              {product.badge === "Nouveau" && !discount && <span className="preview-badge new">Nouveau</span>}
              {product.badge === "Promo"   && !discount && <span className="preview-badge promo">Promo</span>}

              {gallery.length > 1 && (
                <>
                  <button className="preview-arrow prev" onClick={prev}><i className="bi bi-chevron-left" /></button>
                  <button className="preview-arrow next" onClick={next}><i className="bi bi-chevron-right" /></button>
                  <div className="preview-counter">{activeImg + 1}/{gallery.length}</div>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="preview-thumbs">
                {gallery.map((src, i) => (
                  <button
                    key={i}
                    className={`preview-thumb ${i === activeImg ? "active" : ""}`}
                    onClick={() => setActiveImg(i)}
                  >
                    <img src={src} alt={`${product.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="preview-info">
            <span className="preview-cat">{catLabel}</span>
            <h2 className="preview-name">{product.name}</h2>

            {/* Prix */}
            <div className="preview-price">
              <span className="preview-price__main">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <>
                  <span className="preview-price__old">{formatPrice(product.oldPrice)}</span>
                  <span className="preview-price__discount">−{discount}%</span>
                </>
              )}
            </div>

            {/* Tailles */}
            {product.sizes?.length > 0 && (
              <div className="preview-option">
                <label>Taille {selectedSize && <em>{selectedSize}</em>}</label>
                <div className="preview-sizes">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      className={`preview-size-btn ${selectedSize === s ? "active" : ""}`}
                      onClick={() => setSelectedSize(selectedSize === s ? null : s)}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Couleurs */}
            {product.colors?.length > 0 && (
              <div className="preview-option">
                <label>Couleur {selectedColor && <em>{selectedColor}</em>}</label>
                <div className="preview-colors">
                  {product.colors.map(c => (
                    <button
                      key={c}
                      className={`preview-color-btn ${selectedColor === c ? "active" : ""}`}
                      onClick={() => setSelectedColor(selectedColor === c ? null : c)}
                    >{c}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            <div className="preview-stock">
              <i className={`bi bi-${product.stock > 5 ? "check-circle" : "exclamation-circle"}`} />
              <span>
                {product.stock > 0
                  ? `${product.stock} en stock${product.stock <= 5 ? " — stock faible" : ""}`
                  : "Rupture de stock"}
              </span>
            </div>

            {/* CTA */}
            <div className="preview-cta">
              <button className="preview-btn-cart">
                <i className="bi bi-bag-plus" />
                Ajouter au panier
              </button>
              <a href={waLink()} className="preview-btn-wa" target="_blank" rel="noreferrer">
                <i className="bi bi-whatsapp" />
                Commander via WhatsApp
              </a>
            </div>

            {/* Trust badges */}
            <div className="preview-trust">
              <div><i className="bi bi-truck" /><span>Livraison rapide</span></div>
              <div><i className="bi bi-patch-check" /><span>Qualité vérifiée</span></div>
              <div><i className="bi bi-cash-coin" /><span>Paiement à la livraison</span></div>
            </div>

            {/* Tabs */}
            <div className="preview-tabs">
              <div className="preview-tabs__nav">
                {["description", "livraison"].map(t => (
                  <button
                    key={t}
                    className={tab === t ? "active" : ""}
                    onClick={() => setTab(t)}
                  >
                    {t === "description" ? "Description" : "Livraison"}
                  </button>
                ))}
              </div>
              <div className="preview-tabs__body">
                {tab === "description" && (
                  <div className="preview-tab-content">
                    <p>{product.description || "Aucune description renseignée."}</p>
                    {product.sizes?.length > 0 && (
                      <p><strong>Tailles :</strong> {product.sizes.join(", ")}</p>
                    )}
                    {product.colors?.length > 0 && (
                      <p><strong>Couleurs :</strong> {product.colors.join(", ")}</p>
                    )}
                  </div>
                )}
                {tab === "livraison" && (
                  <div className="preview-tab-content">
                    <p><strong><i className="bi bi-truck" /> Livraison</strong><br />
                    Porto-Novo en 24h, partout au Bénin en 48–72h.</p>
                    <p><strong><i className="bi bi-cash-coin" /> Paiement</strong><br />
                    À la livraison, MTN MoMo et Moov Money acceptés.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer avec actions admin ── */}
        <div className="preview-modal__footer">
          <p className="preview-footer-note">
            <i className="bi bi-eye" /> Ceci est un aperçu tel qu'il apparaît aux clients
          </p>
        </div>
      </div>
    </div>
  );
}
