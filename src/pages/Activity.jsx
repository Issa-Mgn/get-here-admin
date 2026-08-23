import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { apiGetOverview, apiGetTopProducts, apiGetWeekly, apiGetOrdersByStatus } from "../data/api";
import { apiGetCategories, apiGetProducts } from "../data/api";
import { formatPrice, normalizeProduct } from "../data/store";
import "./Activity.css";

const COLORS = ["#ff5500", "#25d366", "#2196f3", "#9c27b0", "#ffc107", "#f44336"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name} : <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

export default function Activity() {
  const [weekly,     setWeekly]     = useState([]);
  const [catData,    setCatData]    = useState([]);
  const [topViewed,  setTopViewed]  = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [insights,   setInsights]   = useState({});
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [weeklyRes, topViewRes, topOrdRes, statusRes, catsRes, prodsRes] = await Promise.all([
          apiGetWeekly(),
          apiGetTopProducts({ by: "views",  limit: 8 }),
          apiGetTopProducts({ by: "orders", limit: 1 }),
          apiGetOrdersByStatus(),
          apiGetCategories(),
          apiGetProducts({ published: "true" }),
        ]);
        if (cancelled) return;

        // Weekly
        setWeekly((weeklyRes.weekly ?? []).map(d => ({
          ...d,
          revenu: d.orders * 18000,
        })));

        // Top vus
        const tv = (topViewRes.products ?? []).map(normalizeProduct);
        setTopViewed(tv);

        // Insights
        const mostOrdered = (topOrdRes.products ?? [])[0];
        const allProds    = (prodsRes.products  ?? []).map(normalizeProduct);
        const lowStock    = allProds.filter(p => p.stock <= 5);
        setInsights({ mostViewed: tv[0], mostOrdered: normalizeProduct(mostOrdered ?? {}), lowStock });

        // Catégories
        const cats = catsRes.categories ?? [];
        setCatData(cats.map((c, i) => ({
          name:  c.label,
          value: allProds.filter(p => p.category === c.id).reduce((s, p) => s + (p.views ?? 0), 0),
          color: COLORS[i % COLORS.length],
        })).filter(d => d.value > 0));

        // Statuts commandes
        const sc = statusRes.statusCounts ?? {};
        const STATUS_LABELS = { "livré": "Livrées", "en cours": "En cours", "confirmé": "Confirmées", "en attente": "En attente", "annulé": "Annulées" };
        const STATUS_CLR    = { "livré": "#25d366", "en cours": "#ffc107", "confirmé": "#2196f3", "en attente": "#ff5500", "annulé": "#f44336" };
        setStatusData(
          Object.entries(sc)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => ({ name: STATUS_LABELS[k] ?? k, value: v, color: STATUS_CLR[k] ?? "#aaa" }))
        );

      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="page-loading"><span className="page-spinner" /></div>;
  if (error)   return <div className="page-error"><i className="bi bi-wifi-off" /> {error}</div>;

  const { mostViewed, mostOrdered, lowStock = [] } = insights;

  return (
    <div className="activity-page">

      {/* Insights */}
      <section className="insights-section">
        <span className="label-sm">Insights automatiques</span>
        <div className="insights-grid">
          <div className="insight-card accent">
            <i className="bi bi-eye-fill" />
            <div>
              <span>Article le plus consulté</span>
              <strong>{mostViewed?.name ?? "—"}</strong>
              <small>{mostViewed?.views ?? 0} vues · Publiez plus d'articles similaires !</small>
            </div>
          </div>
          <div className="insight-card green">
            <i className="bi bi-bag-check-fill" />
            <div>
              <span>Article le plus commandé</span>
              <strong>{mostOrdered?.name ?? "—"}</strong>
              <small>{mostOrdered?.orders ?? 0} commandes · Assurez-vous d'avoir du stock</small>
            </div>
          </div>
          {lowStock.length > 0 ? (
            <div className="insight-card red">
              <i className="bi bi-exclamation-triangle-fill" />
              <div>
                <span>Stock faible ({lowStock.length} produit{lowStock.length > 1 ? "s" : ""})</span>
                <strong>{lowStock.map(p => p.name).join(", ")}</strong>
                <small>Réapprovisionnez rapidement</small>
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

      {/* Charts */}
      <div className="activity-charts-row">
        <div className="card">
          <div className="chart-header">
            <div><span className="label-sm">Semaine en cours</span><h3>Revenu estimé par jour</h3></div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={weekly} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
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

        <div className="card">
          <div className="chart-header">
            <div><span className="label-sm">Vues par catégorie</span><h3>Popularité des catégories</h3></div>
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
        <div className="card">
          <div className="chart-header">
            <div><span className="label-sm">Performance</span><h3>Top 8 articles les plus vus</h3></div>
          </div>
          <div className="hbar-list">
            {topViewed.map((p, i) => (
              <div key={p.id} className="hbar-item">
                <span className="hbar-rank">#{i + 1}</span>
                <span className="hbar-name">{p.name}</span>
                <div className="hbar-track">
                  <div className="hbar-fill" style={{
                    width: topViewed[0]?.views ? `${(p.views / topViewed[0].views) * 100}%` : "0%",
                    background: i === 0 ? "#ff5500" : "rgba(255,85,0,0.4)",
                  }} />
                </div>
                <span className="hbar-val">{p.views}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="chart-header">
            <div><span className="label-sm">Commandes</span><h3>Répartition par statut</h3></div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,235,227,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Commandes" radius={[4, 4, 0, 0]}>
                {statusData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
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
