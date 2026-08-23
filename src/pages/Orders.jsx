import { useState, useEffect } from "react";
import { fetchOrders, updateOrderStatus, formatPrice, STATUS_COLORS, normalizeOrder } from "../data/store";
import "./Orders.css";

const ALL_STATUS = ["tous", "en attente", "confirmé", "en cours", "livré", "annulé"];

export default function Orders() {
  const [orders,   setOrders]   = useState([]);
  const [filter,   setFilter]   = useState("tous");
  const [search,   setSearch]   = useState("");
  const [expanded, setExpanded] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");

  /* ── Chargement ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchOrders({ limit: 100 });
        if (!cancelled) setOrders((res.orders ?? []).map(normalizeOrder));
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = orders.filter(o => {
    const matchStatus = filter === "tous" || o.status === filter;
    const matchSearch =
      o.customer.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  /* ── Changement de statut ── */
  const changeStatus = async (id, status) => {
    // Optimistic UI
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    try {
      await updateOrderStatus(id, status);
    } catch (e) {
      alert(e.message);
      // Rollback
      const res = await fetchOrders({ limit: 100 });
      setOrders((res.orders ?? []).map(normalizeOrder));
    }
  };

  const totalRevenue = orders
    .filter(o => o.status === "livré")
    .reduce((s, o) => s + o.total, 0);

  if (loading) return <div className="page-loading"><span className="page-spinner" /></div>;
  if (error)   return <div className="page-error"><i className="bi bi-wifi-off" /> {error}</div>;

  return (
    <div className="orders-page">

      {/* Stats */}
      <div className="orders-stats">
        {[
          { label: "Total commandes", value: orders.length,                                          color: "#2196f3" },
          { label: "En attente",      value: orders.filter(o => o.status === "en attente").length,   color: "#ff5500" },
          { label: "En cours",        value: orders.filter(o => o.status === "en cours").length,     color: "#ffc107" },
          { label: "Livrées",         value: orders.filter(o => o.status === "livré").length,        color: "#25d366" },
          { label: "Revenu livré",    value: formatPrice(totalRevenue),                              color: "#ff5500" },
        ].map((s, i) => (
          <div key={i} className="orders-stat-card">
            <span style={{ color: s.color }} className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="orders-filters card">
        <div className="filter-search">
          <i className="bi bi-search" />
          <input type="text" placeholder="Rechercher client, référence..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch("")}><i className="bi bi-x" /></button>}
        </div>
        <div className="status-tabs">
          {ALL_STATUS.map(s => (
            <button key={s} className={filter === s ? "active" : ""} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
              <span>{s === "tous" ? orders.length : orders.filter(o => o.status === s).length}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Liste */}
      <div className="orders-list">
        {filtered.length === 0 ? (
          <div className="card empty-state">
            <i className="bi bi-bag-x" /><p>Aucune commande trouvée</p>
          </div>
        ) : filtered.map(order => {
          const st     = STATUS_COLORS[order.status] || {};
          const isOpen = expanded === order.id;
          return (
            <div key={order.id} className={`order-card card ${isOpen ? "is-open" : ""}`}>
              <div className="order-card__header" onClick={() => setExpanded(isOpen ? null : order.id)}>
                <div className="order-card__left">
                  <span className="order-id">{order.id}</span>
                  <div className="order-customer">
                    <strong>{order.customer}</strong>
                    <span>{order.city} · {order.phone}</span>
                  </div>
                </div>
                <div className="order-card__right">
                  <span className="order-total">{formatPrice(order.total)}</span>
                  <span className="badge" style={{ background: st.bg, color: st.color }}>{order.status}</span>
                  <span className="order-date">{order.date}</span>
                  <i className={`bi bi-chevron-${isOpen ? "up" : "down"} order-chevron`} />
                </div>
              </div>

              {isOpen && (
                <div className="order-card__detail">
                  <div className="order-items">
                    <h5>Articles commandés</h5>
                    <table className="items-table">
                      <thead>
                        <tr><th>Produit</th><th>Qté</th><th>Prix unitaire</th><th>Sous-total</th></tr>
                      </thead>
                      <tbody>
                        {(order.items ?? []).map((item, i) => (
                          <tr key={i}>
                            <td>{item.name}</td>
                            <td>×{item.qty}</td>
                            <td>{formatPrice(item.price)}</td>
                            <td className="item-subtotal">{formatPrice(item.price * item.qty)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={3} className="total-label">Total</td>
                          <td className="item-subtotal total-val">{formatPrice(order.total)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="order-actions-row">
                    <div className="status-change">
                      <label>Changer le statut :</label>
                      <select value={order.status} onChange={e => changeStatus(order.id, e.target.value)}>
                        {ALL_STATUS.filter(s => s !== "tous").map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <a
                      href={`https://wa.me/${String(order.phone).replace(/\s/g, "")}?text=${encodeURIComponent(`Bonjour ${order.customer} ! Votre commande GetHere ${order.id} est ${order.status}.`)}`}
                      target="_blank" rel="noreferrer" className="btn-wa-order"
                    >
                      <i className="bi bi-whatsapp" /> Contacter le client
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
