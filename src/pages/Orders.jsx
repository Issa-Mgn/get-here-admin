import { useState } from "react";
import { getOrders, saveOrders, formatPrice, STATUS_COLORS } from "../data/store";
import "./Orders.css";

const ALL_STATUS = ["tous", "en attente", "confirmé", "en cours", "livré", "annulé"];

export default function Orders() {
  const [orders, setOrders]   = useState(getOrders());
  const [filter, setFilter]   = useState("tous");
  const [search, setSearch]   = useState("");
  const [expanded, setExpanded] = useState(null);

  const filtered = orders.filter(o => {
    const matchStatus = filter === "tous" || o.status === filter;
    const matchSearch = o.customer.toLowerCase().includes(search.toLowerCase()) ||
                        o.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const changeStatus = (id, status) => {
    const updated = orders.map(o => o.id === id ? { ...o, status } : o);
    setOrders(updated);
    saveOrders(updated);
  };

  const totalRevenue = orders.filter(o => o.status === "livré").reduce((s, o) => s + o.total, 0);

  return (
    <div className="orders-page">

      {/* Stats rapides */}
      <div className="orders-stats">
        {[
          { label: "Total commandes",  value: orders.length,                                        color: "#2196f3" },
          { label: "En attente",       value: orders.filter(o => o.status === "en attente").length, color: "#ff5500" },
          { label: "En cours",         value: orders.filter(o => o.status === "en cours").length,   color: "#ffc107" },
          { label: "Livrées",          value: orders.filter(o => o.status === "livré").length,      color: "#25d366" },
          { label: "Revenu livré",     value: formatPrice(totalRevenue),                            color: "#ff5500" },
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
          <input
            type="text"
            placeholder="Rechercher client, référence..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch("")}><i className="bi bi-x" /></button>}
        </div>
        <div className="status-tabs">
          {ALL_STATUS.map(s => (
            <button
              key={s}
              className={filter === s ? "active" : ""}
              onClick={() => setFilter(s)}
            >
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
            <i className="bi bi-bag-x" />
            <p>Aucune commande trouvée</p>
          </div>
        ) : filtered.map(order => {
          const st = STATUS_COLORS[order.status] || {};
          const isOpen = expanded === order.id;
          return (
            <div key={order.id} className={`order-card card ${isOpen ? "is-open" : ""}`}>
              {/* Header */}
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
                  <span className="badge" style={{ background: st.bg, color: st.color }}>
                    {order.status}
                  </span>
                  <span className="order-date">{order.date}</span>
                  <i className={`bi bi-chevron-${isOpen ? "up" : "down"} order-chevron`} />
                </div>
              </div>

              {/* Détails expandables */}
              {isOpen && (
                <div className="order-card__detail">
                  <div className="order-items">
                    <h5>Articles commandés</h5>
                    <table className="items-table">
                      <thead>
                        <tr><th>Produit</th><th>Qté</th><th>Prix unitaire</th><th>Sous-total</th></tr>
                      </thead>
                      <tbody>
                        {order.items.map((item, i) => (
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
                      <select
                        value={order.status}
                        onChange={e => changeStatus(order.id, e.target.value)}
                      >
                        {ALL_STATUS.filter(s => s !== "tous").map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <a
                      href={`https://wa.me/${order.phone.replace(/\s/g, "")}?text=Bonjour%20${encodeURIComponent(order.customer)}%20!%20Votre%20commande%20GetHere%20${order.id}%20est%20${encodeURIComponent(order.status)}.`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-wa-order"
                    >
                      <i className="bi bi-whatsapp" />
                      Contacter le client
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
