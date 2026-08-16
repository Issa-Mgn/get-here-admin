import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { getProducts, getOrders, getActivity, formatPrice, getCategories } from "../data/store";
import "./Activity.css";

const COLORS = ["#ff5500", "#25d366", "#2196f3", "#9c27b0", "#ffc107", "#f44336"];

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

export default function Activity() {
  const products = getProducts();
  const orders   = getOrders();
  const weekly   = getActivity();

  // Répartition par catégorie — dynamique
  const catData = getCategories().map((c, i) => ({
    name: c.label,
    value: getProducts().filter(p => p.category === c.id).reduce((s, p) => s + p.views, 0),
    color: COLORS[i % COLORS.length],
  })).filter(d => d.value > 0);

  // Revenu par jour (simulé)
  const revenueData = weekly.map(d => ({
    date: d.date,
    revenu: d.orders * 18000,
    commandes: d.orders,
  }));

  // Top articles les plus vus
  const topViewed = [...products].sort((a, b) => b.views - a.views).slice(0, 8);

  // Répartition commandes par statut
  const statusData = [
    { name: "Livrées",      value: orders.filter(o => o.status === "livré").length,      color: "#25d366" },
    { name: "En cours",     value: orders.filter(o => o.status === "en cours").length,   color: "#ffc107" },
    { name: "Confirmées",   value: orders.filter(o => o.status === "confirmé").length,   color: "#2196f3" },
    { name: "En attente",   value: orders.filter(o => o.status === "en attente").length, color: "#ff5500" },
  ].filter(d => d.value > 0);

  // Insight : produit le plus populaire
  const mostViewed  = topViewed[0];
  const mostOrdered = [...products].sort((a, b) => b.orders - a.orders)[0];
  const lowStock    = products.filter(p => p.stock <= 5);

  return (
    <div className="activity-page">

      {/* ── Insights ── */}
      <section className="insights-section">
        <span className="label-sm">Insights automatiques</span>
        <div className="insights-grid">

          <div className="insight-card accent">
            <i className="bi bi-eye-fill" />
            <div>
              <span>Article le plus consulté</span>
              <strong>{mostViewed?.name}</strong>
              <small>{mostViewed?.views} vues · Publiez plus d'articles similaires !</small>
            </div>
          </div>

          <div className="insight-card green">
            <i className="bi bi-bag-check-fill" />
            <div>
              <span>Article le plus commandé</span>
              <strong>{mostOrdered?.name}</strong>
              <small>{mostOrdered?.orders} commandes · Assurez-vous d'avoir du stock</small>
            </div>
          </div>

          {lowStock.length > 0 ? (
            <div className="insight-card red">
              <i className="bi bi-exclamation-triangle-fill" />
              <div>
                <span>Stock faible ({lowStock.length} produit{lowStock.length > 1 ? "s" : ""})</span>
                <strong>{lowStock.map(p => p.name).join(", ")}</strong>
                <small>Réapprovisionnez ces articles rapidement</small>
              </div>
            </div>
          ) : (
            <div className="insight-card green">
              <i className="bi bi-check-circle-fill" />
              <div>
                <span>Stocks en bonne santé</span>
                <strong>Tous les produits ont un stock suffisant</strong>
                <small>Continuez à surveiller régulièrement</small>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* ── Charts ── */}
      <div className="activity-charts-row">

        {/* Revenu hebdo */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Semaine en cours</span>
              <h3>Revenu estimé par jour</h3>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff5500" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff5500" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenu" name="Revenu (FCFA)" stroke="#ff5500" strokeWidth={2} fill="url(#gradRev)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition par catégorie */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Vues par catégorie</span>
              <h3>Popularité des catégories</h3>
            </div>
          </div>
          <div className="pie-wrap">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={catData} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={3}>
                  {catData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {catData.map((d, i) => (
                <div key={i} className="legend-item">
                  <span className="legend-dot" style={{ background: d.color }} />
                  <span className="legend-name">{d.name}</span>
                  <span className="legend-val">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      <div className="activity-charts-row">

        {/* Top produits vues - barres horizontales */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Performance</span>
              <h3>Top 8 articles les plus vus</h3>
            </div>
          </div>
          <div className="hbar-list">
            {topViewed.map((p, i) => (
              <div key={p.id} className="hbar-item">
                <span className="hbar-rank">#{i+1}</span>
                <span className="hbar-name">{p.name}</span>
                <div className="hbar-track">
                  <div className="hbar-fill" style={{ width: `${(p.views / topViewed[0].views) * 100}%`, background: i === 0 ? "#ff5500" : "rgba(255,85,0,0.4)" }} />
                </div>
                <span className="hbar-val">{p.views}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Statut commandes */}
        <div className="card">
          <div className="chart-header">
            <div>
              <span className="label-sm">Commandes</span>
              <h3>Répartition par statut</h3>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              {statusData.map((d, i) => (
                <Bar key={i} dataKey="value" name={d.name} fill={d.color} radius={[4,4,0,0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          <div className="status-legend">
            {statusData.map((d, i) => (
              <div key={i} className="legend-item">
                <span className="legend-dot" style={{ background: d.color }} />
                <span className="legend-name">{d.name}</span>
                <span className="legend-val">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
