import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { getProducts, getOrders, getActivity, formatPrice, STATUS_COLORS } from "../data/store";
import "./Overview.css";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name} : <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function Overview() {
  const products = getProducts();
  const orders   = getOrders();
  const activity = getActivity();

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter(o => o.status === "livré")
      .reduce((s, o) => s + o.total, 0);
    const pending = orders.filter(o => o.status === "en attente" || o.status === "confirmé").length;
    const totalViews = products.reduce((s, p) => s + p.views, 0);
    return { totalRevenue, pending, totalViews, totalOrders: orders.length, totalProducts: products.length };
  }, [products, orders]);

  // Top 5 produits par vues
  const topProducts = [...products].sort((a, b) => b.views - a.views).slice(0, 5);

  // Top 5 par commandes
  const topOrdered = [...products].sort((a, b) => b.orders - a.orders).slice(0, 5);

  // Commandes récentes
  const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const STATS = [
    { label: "Chiffre d'affaires", value: formatPrice(stats.totalRevenue), icon: "bi-currency-dollar", color: "#ff5500", sub: "Commandes livrées" },
    { label: "Total commandes", value: stats.totalOrders, icon: "bi-bag-check", color: "#2196f3", sub: `${stats.pending} en attente` },
    { label: "Produits publiés", value: products.filter(p => p.published).length, icon: "bi-box-seam", color: "#9c27b0", sub: `${products.length} au total` },
    { label: "Visites totales", value: stats.totalViews.toLocaleString("fr-FR"), icon: "bi-eye", color: "#25d366", sub: "Cette semaine" },
  ];

  return (
    <div className="overview">

      {/* ── KPI Cards ── */}
      <div className="kpi-grid">
        {STATS.map((s, i) => (
          <div key={i} className="kpi-card">
            <div className="kpi-card__icon" style={{ background: `${s.color}18`, color: s.color }}>
              <i className={`bi ${s.icon}`} />
            </div>
            <div className="kpi-card__body">
              <span className="kpi-card__label">{s.label}</span>
              <strong className="kpi-card__value">{s.value}</strong>
              <span className="kpi-card__sub">{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts row ── */}
      <div className="charts-row">

        {/* Visites & commandes */}
        <div className="card chart-card chart-card--wide">
          <div className="chart-header">
            <div>
              <span className="label-sm">Cette semaine</span>
              <h3>Visites & Commandes</h3>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activity} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradVisits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff5500" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ff5500" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#25d366" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#25d366" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="visits" name="Visites" stroke="#ff5500" strokeWidth={2} fill="url(#gradVisits)" dot={false} />
              <Area type="monotone" dataKey="orders" name="Commandes" stroke="#25d366" strokeWidth={2} fill="url(#gradOrders)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top produits vues */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Analytics</span>
              <h3>Top vues</h3>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProducts.map(p => ({ name: p.name.split(" ").slice(0,2).join(" "), views: p.views }))}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="views" name="Vues" fill="#ff5500" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Bottom row ── */}
      <div className="bottom-row">

        {/* Commandes récentes */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Dernières</span>
              <h3>Commandes récentes</h3>
            </div>
            <Link to="/commandes" className="see-all">Tout voir <i className="bi bi-arrow-right" /></Link>
          </div>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Réf</th><th>Client</th><th>Total</th><th>Statut</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => {
                const st = STATUS_COLORS[o.status] || {};
                return (
                  <tr key={o.id}>
                    <td className="cmd-id">{o.id}</td>
                    <td>{o.customer}</td>
                    <td className="cmd-price">{formatPrice(o.total)}</td>
                    <td>
                      <span className="badge" style={{ background: st.bg, color: st.color }}>
                        {o.status}
                      </span>
                    </td>
                    <td className="cmd-date">{o.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Top commandés */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Performance</span>
              <h3>Produits les plus commandés</h3>
            </div>
            <Link to="/produits" className="see-all">Tout voir <i className="bi bi-arrow-right" /></Link>
          </div>
          <div className="top-products-list">
            {topOrdered.map((p, i) => (
              <div key={p.id} className="top-product-item">
                <span className="top-product-rank">#{i + 1}</span>
                <img src={p.image} alt={p.name} className="top-product-img" />
                <div className="top-product-info">
                  <span className="top-product-name">{p.name}</span>
                  <span className="top-product-cat">{p.category}</span>
                </div>
                <div className="top-product-stats">
                  <span className="top-product-orders">{p.orders} cmd</span>
                  <div className="top-product-bar">
                    <div style={{ width: `${(p.orders / topOrdered[0].orders) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
