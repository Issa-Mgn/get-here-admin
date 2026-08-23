import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import {
  apiGetOverview, apiGetTopProducts, apiGetWeekly,
} from "../data/api";
import { formatPrice, STATUS_COLORS, normalizeProduct, normalizeOrder } from "../data/store";
import { apiGetOrders } from "../data/api";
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
  const [stats,        setStats]        = useState(null);
  const [topByViews,   setTopByViews]   = useState([]);
  const [topByOrders,  setTopByOrders]  = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [activity,     setActivity]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [overview, byViews, byOrders, ordersData, weekly] = await Promise.all([
          apiGetOverview(),
          apiGetTopProducts({ by: "views",  limit: 5 }),
          apiGetTopProducts({ by: "orders", limit: 5 }),
          apiGetOrders({ limit: 5 }),
          apiGetWeekly(),
        ]);
        if (cancelled) return;
        setStats(overview);
        setTopByViews((byViews.products  ?? []).map(normalizeProduct));
        setTopByOrders((byOrders.products ?? []).map(normalizeProduct));
        setRecentOrders((ordersData.orders ?? []).map(normalizeOrder));
        setActivity(weekly.weekly ?? []);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="overview-loading"><span className="ov-spinner" /></div>;
  if (error)   return <div className="overview-error"><i className="bi bi-wifi-off" /> {error}</div>;

  const STATS_CARDS = [
    { label: "Chiffre d'affaires", value: formatPrice(stats?.totalRevenue ?? 0), icon: "bi-currency-dollar", color: "#ff5500", sub: "Commandes livrées" },
    { label: "Total commandes",    value: stats?.totalOrders   ?? 0, icon: "bi-bag-check",  color: "#2196f3", sub: `${stats?.pendingOrders ?? 0} en attente` },
    { label: "Produits publiés",   value: stats?.publishedCount ?? 0, icon: "bi-box-seam",   color: "#9c27b0", sub: `${stats?.totalProducts ?? 0} au total` },
    { label: "Visites totales",    value: (stats?.totalViews ?? 0).toLocaleString("fr-FR"), icon: "bi-eye", color: "#25d366", sub: "Cette semaine" },
  ];

  return (
    <div className="overview">

      {/* KPI Cards */}
      <div className="kpi-grid">
        {STATS_CARDS.map((s, i) => (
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

      {/* Charts */}
      <div className="charts-row">
        <div className="card chart-card chart-card--wide">
          <div className="chart-header">
            <div><span className="label-sm">Cette semaine</span><h3>Visites & Commandes</h3></div>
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
              <Area type="monotone" dataKey="visits" name="Ventes"    stroke="#ff5500" strokeWidth={2} fill="url(#gradVisits)" dot={false} />
              <Area type="monotone" dataKey="orders"  name="Commandes" stroke="#25d366" strokeWidth={2} fill="url(#gradOrders)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <div className="chart-header">
            <div><span className="label-sm">Analytics</span><h3>Top vues</h3></div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={topByViews.map(p => ({ name: p.name.split(" ").slice(0, 2).join(" "), views: p.views }))}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="views" name="Vues" fill="#ff5500" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="bottom-row">

        {/* Commandes récentes */}
        <div className="card">
          <div className="chart-header">
            <div><span className="label-sm">Dernières</span><h3>Commandes récentes</h3></div>
            <Link to="/commandes" className="see-all">Tout voir <i className="bi bi-arrow-right" /></Link>
          </div>
          <table className="dash-table">
            <thead>
              <tr><th>Réf</th><th>Client</th><th>Total</th><th>Statut</th><th>Date</th></tr>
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
            <div><span className="label-sm">Performance</span><h3>Produits les plus commandés</h3></div>
            <Link to="/produits" className="see-all">Tout voir <i className="bi bi-arrow-right" /></Link>
          </div>
          <div className="top-products-list">
            {topByOrders.map((p, i) => (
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
                    <div style={{ width: topByOrders[0]?.orders ? `${(p.orders / topByOrders[0].orders) * 100}%` : "0%" }} />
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
