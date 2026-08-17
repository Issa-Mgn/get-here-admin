import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { createProduct, updateProduct, normalizeProduct } from "../data/store";
import { apiGetProduct, apiUploadImages, apiDeleteImage, apiGetCategories, apiCreateCategory } from "../data/api";
import "./ProductForm.css";

const MAX_IMAGES = 3;

const empty = {
  name: "", category: "vetements", price: "", old_price: "",
  stock: "", badge: "", images: [], description: "",
  sizes: "", colors: "", published: true,
};

export default function ProductForm() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const isEdit   = Boolean(id);

  const [form,       setForm]     = useState(empty);
  const [errors,     setErrors]   = useState({});
  const [saved,      setSaved]    = useState(false);
  const [saving,     setSaving]   = useState(false);
  const [uploading,  setUploading]= useState(false);
  const [categories, setCats]     = useState([]);
  const [newCatInput, setNewCatInput] = useState("");
  const [showNewCat,  setShowNewCat]  = useState(false);
  const fileRef = useRef();

  /* ── Chargement catégories ── */
  useEffect(() => {
    apiGetCategories().then(r => setCats(r.categories ?? [])).catch(() => {});
  }, []);

  /* ── Chargement produit en édition ── */
  useEffect(() => {
    if (!isEdit) return;
    apiGetProduct(id).then(({ product: p }) => {
      const norm = normalizeProduct(p);
      setForm({
        ...norm,
        old_price: norm.oldPrice ?? "",
        badge:     norm.badge    ?? "",
        sizes:     Array.isArray(norm.sizes)  ? norm.sizes.join(", ")  : "",
        colors:    Array.isArray(norm.colors) ? norm.colors.join(", ") : "",
      });
    }).catch(console.error);
  }, [id, isEdit]);

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: null }));
  };

  /* ── Upload photos ── */
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files).slice(0, MAX_IMAGES - form.images.length);
    if (!files.length) return;
    e.target.value = "";
    setUploading(true);
    try {
      const { urls } = await apiUploadImages(files);
      setForm(f => ({ ...f, images: [...f.images, ...urls].slice(0, MAX_IMAGES) }));
      if (errors.images) setErrors(e => ({ ...e, images: null }));
    } catch (err) {
      alert("Upload échoué : " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (idx) => {
    const url = form.images[idx];
    // Supprime du Storage si c'est une URL Supabase
    if (url.includes("supabase")) {
      apiDeleteImage(url).catch(() => {});
    }
    setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  /* ── Nouvelle catégorie ── */
  const handleAddCat = async () => {
    const label = newCatInput.trim();
    if (!label) return;
    try {
      const { category } = await apiCreateCategory(label);
      setCats(prev => [...prev, category]);
      set("category", category.id);
    } catch (err) {
      alert(err.message);
    }
    setNewCatInput("");
    setShowNewCat(false);
  };

  /* ── Validation ── */
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name   = "Nom requis";
    if (!form.price)       e.price  = "Prix requis";
    if (!form.stock)       e.stock  = "Stock requis";
    if (!form.images.length) e.images = "Au moins une photo requise";
    return e;
  };

  /* ── Soumission ── */
  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const payload = {
        name:        form.name.trim(),
        description: form.description?.trim() || null,
        category:    form.category,
        price:       Number(form.price),
        old_price:   form.old_price ? Number(form.old_price) : null,
        stock:       Number(form.stock),
        badge:       form.badge || null,
        images:      form.images,
        sizes:       form.sizes  ? form.sizes.split(",").map(s => s.trim()).filter(Boolean)  : [],
        colors:      form.colors ? form.colors.split(",").map(s => s.trim()).filter(Boolean) : [],
        published:   form.published,
      };

      if (isEdit) await updateProduct(id, payload);
      else        await createProduct(payload);

      setSaved(true);
      setTimeout(() => navigate("/produits"), 1200);
    } catch (err) {
      alert("Erreur : " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const canAddMore = form.images.length < MAX_IMAGES;

  return (
    <div className="product-form-page">
      <div className="page-header">
        <div>
          <span className="label-sm">{isEdit ? "Modifier" : "Créer"}</span>
          <h2 style={{ color: "var(--text)", fontSize: "1.3rem", fontWeight: 800 }}>
            {isEdit ? "Modifier le produit" : "Nouveau produit"}
          </h2>
        </div>
        <Link to="/produits" className="btn-ghost"><i className="bi bi-arrow-left" /> Retour</Link>
      </div>

      {saved && (
        <div className="save-toast"><i className="bi bi-check-circle-fill" /> Produit enregistré !</div>
      )}

      <form onSubmit={handleSubmit} className="product-form-grid">

        {/* ── Colonne principale ── */}
        <div className="form-col-main">

          <div className="card form-section">
            <h4>Informations générales</h4>

            <div className="form-group">
              <label>Nom du produit *</label>
              <input type="text" placeholder="Ex: Robe Élégante Soirée"
                value={form.name} onChange={e => set("name", e.target.value)}
                className={errors.name ? "error" : ""} />
              {errors.name && <span className="err-msg">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea rows={4} placeholder="Description détaillée..."
                value={form.description} onChange={e => set("description", e.target.value)} />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Catégorie *</label>
                <div className="cat-select-wrap">
                  <select value={form.category} onChange={e => {
                    if (e.target.value === "__new__") setShowNewCat(true);
                    else set("category", e.target.value);
                  }}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    <option value="__new__">+ Nouvelle catégorie…</option>
                  </select>
                </div>
                {showNewCat && (
                  <div className="new-cat-row">
                    <input type="text" placeholder="Nom de la catégorie"
                      value={newCatInput} onChange={e => setNewCatInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddCat(); } }}
                      autoFocus />
                    <button type="button" className="new-cat-add" onClick={handleAddCat}><i className="bi bi-check-lg" /></button>
                    <button type="button" className="new-cat-cancel" onClick={() => { setShowNewCat(false); setNewCatInput(""); }}><i className="bi bi-x-lg" /></button>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Badge</label>
                <select value={form.badge} onChange={e => set("badge", e.target.value)}>
                  <option value="">Aucun</option>
                  <option value="Nouveau">Nouveau</option>
                  <option value="Promo">Promo</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card form-section">
            <h4>Prix & Stock</h4>
            <div className="form-row-3">
              <div className="form-group">
                <label>Prix (FCFA) *</label>
                <input type="number" placeholder="18500" min={0}
                  value={form.price} onChange={e => set("price", e.target.value)}
                  className={errors.price ? "error" : ""} />
                {errors.price && <span className="err-msg">{errors.price}</span>}
              </div>
              <div className="form-group">
                <label>Ancien prix</label>
                <input type="number" placeholder="24000" min={0}
                  value={form.old_price} onChange={e => set("old_price", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Stock *</label>
                <input type="number" placeholder="10" min={0}
                  value={form.stock} onChange={e => set("stock", e.target.value)}
                  className={errors.stock ? "error" : ""} />
                {errors.stock && <span className="err-msg">{errors.stock}</span>}
              </div>
            </div>
          </div>

          <div className="card form-section">
            <h4>Variantes</h4>
            <div className="form-group">
              <label>Tailles <span className="hint">(séparées par des virgules)</span></label>
              <input type="text" placeholder="S, M, L, XL ou 36, 37, 38…"
                value={form.sizes} onChange={e => set("sizes", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Couleurs <span className="hint">(séparées par des virgules)</span></label>
              <input type="text" placeholder="Noir, Blanc, Rouge…"
                value={form.colors} onChange={e => set("colors", e.target.value)} />
            </div>
          </div>
        </div>

        {/* ── Colonne droite ── */}
        <div className="form-col-side">

          <div className="card form-section">
            <h4>
              Photos du produit
              <span className="img-count">{form.images.length}/{MAX_IMAGES}</span>
            </h4>
            <div className="img-grid">
              {form.images.map((src, i) => (
                <div key={i} className="img-slot filled">
                  <img src={src} alt={`Photo ${i + 1}`} />
                  <button type="button" className="img-remove" onClick={() => removeImage(i)}>
                    <i className="bi bi-x" />
                  </button>
                  {i === 0 && <span className="img-main-badge">Principale</span>}
                </div>
              ))}
              {canAddMore && (
                <button type="button" className="img-slot add"
                  onClick={() => fileRef.current.click()}
                  disabled={uploading}>
                  {uploading
                    ? <span className="upload-spinner" />
                    : <><i className="bi bi-camera" /><span>Ajouter</span></>
                  }
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple
              onChange={handleFiles} style={{ display: "none" }} />
            {errors.images && (
              <span className="err-msg" style={{ display: "block", marginTop: "0.5rem" }}>
                {errors.images}
              </span>
            )}
            <p className="form-hint">
              <i className="bi bi-info-circle" />
              Jusqu'à {MAX_IMAGES} photos depuis ta galerie. La 1ère est l'image principale.
            </p>
          </div>

          <div className="card form-section">
            <h4>Publication</h4>
            <label className="toggle-row">
              <div className="toggle-info">
                <span>Publier sur le site</span>
                <small>Le produit sera visible par les clients</small>
              </div>
              <button type="button"
                className={`publish-btn ${form.published ? "on" : "off"}`}
                onClick={() => set("published", !form.published)}>
                <span className="toggle-track"><span className="toggle-thumb" /></span>
              </button>
            </label>
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={saving || uploading}>
            {saving
              ? <><span className="upload-spinner" /> Enregistrement…</>
              : <><i className={`bi bi-${isEdit ? "check-lg" : "plus-lg"}`} /> {isEdit ? "Enregistrer" : "Publier le produit"}</>
            }
          </button>
        </div>
      </form>
    </div>
  );
}
