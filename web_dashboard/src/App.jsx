import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, ReferenceLine, Cell
} from 'recharts';
import { BarChart3, Code2, Sliders, Sparkles, AlertTriangle, TrendingUp, Clock, Database } from 'lucide-react';

const STORE_DATA = [
  { zone: 'HSR Layout', orders: 12257, stockoutPct: 15.7, gmvL: 29.28, cm1PerOrder: 8.33, netProfit: -155931 },
  { zone: 'Indiranagar', orders: 9767, stockoutPct: 2.9, gmvL: 34.74, cm1PerOrder: 43.35, netProfit: 123795 },
  { zone: 'Koramangala', orders: 9749, stockoutPct: 3.0, gmvL: 34.45, cm1PerOrder: 43.26, netProfit: 121324 },
  { zone: 'RR Nagar', orders: 6200, stockoutPct: 2.7, gmvL: 21.93, cm1PerOrder: 44.46, netProfit: 92876 },
  { zone: 'Whitefield', orders: 6965, stockoutPct: 4.0, gmvL: 24.67, cm1PerOrder: 39.08, netProfit: 65931 },
  { zone: 'Jayanagar', orders: 5062, stockoutPct: 2.9, gmvL: 17.93, cm1PerOrder: 44.73, netProfit: 65914 },
];

const MOM_DATA = [
  { month: 'Jan', gmvL: 3.62, cm1Order: 40.87, cm1Pct: 11.32 },
  { month: 'Feb', gmvL: 5.94, cm1Order: 39.66, cm1Pct: 11.24 },
  { month: 'Mar', gmvL: 8.71, cm1Order: 37.78, cm1Pct: 10.61 },
  { month: 'Apr', gmvL: 11.99, cm1Order: 36.97, cm1Pct: 10.48 },
  { month: 'May', gmvL: 14.49, cm1Order: 36.82, cm1Pct: 10.34 },
  { month: 'Jun', gmvL: 17.38, cm1Order: 36.78, cm1Pct: 10.34 },
  { month: 'Jul', gmvL: 21.64, cm1Order: 35.59, cm1Pct: 10.02 },
  { month: 'Aug', gmvL: 24.16, cm1Order: 34.07, cm1Pct: 9.66 },
  { month: 'Sep', gmvL: 26.65, cm1Order: 33.49, cm1Pct: 9.48 },
  { month: 'Oct', gmvL: 28.41, cm1Order: 33.23, cm1Pct: 9.35 },
];

const SLA_DATA = [
  { bucket: '<=10m (Fast)', share: 35.5, rating: 4.63, badReviewPct: 3.0 },
  { bucket: '10-15m (On-Time)', share: 49.8, rating: 4.30, badReviewPct: 6.0 },
  { bucket: '15-20m (Late)', share: 11.8, rating: 3.35, badReviewPct: 25.6 },
  { bucket: '>20m (Breach)', share: 2.9, rating: 2.48, badReviewPct: 55.5 },
];

const CHANNEL_DATA = [
  { channel: 'Referral', repeatPct: 76.6, ltvCm1: 209.82, totalCm1L: 3.85 },
  { channel: 'Organic', repeatPct: 71.7, ltvCm1: 174.06, totalCm1L: 6.17 },
  { channel: 'Search Ad', repeatPct: 56.0, ltvCm1: 125.18, totalCm1L: 3.54 },
  { channel: 'Instagram Ad', repeatPct: 41.2, ltvCm1: 70.64, totalCm1L: 2.68 },
];

const PROMO_DATA = [
  { tier: '< Rs 199', hsrAvgDisc: 38.7, hsrCm1: -16.05, peerCm1: 17.36, hsrLossPct: 75.5 },
  { tier: 'Rs 199 - 299', hsrAvgDisc: 25.5, hsrCm1: -8.73, peerCm1: 33.43, hsrLossPct: 56.5 },
  { tier: 'Rs 300 - 499', hsrAvgDisc: 12.5, hsrCm1: 31.35, peerCm1: 32.66, hsrLossPct: 11.0 },
  { tier: 'Rs 500+', hsrAvgDisc: 15.3, hsrCm1: 78.36, peerCm1: 93.97, hsrLossPct: 0.0 },
];

const ALL_QUERIES = [
  {
    id: '01',
    title: '01_store_unit_economics.sql — Store P&L & CM1',
    pattern: 'CTEs + Conditional Aggregation (FILTER) + Unit Economics',
    insight: 'HSR Layout leads in orders (12,257) but is the only loss-making store (-Rs 1,55,931) due to Rs 8.33 CM1/order and 15.7% stockouts.',
    sql: `WITH order_agg AS (
  SELECT store_id,
    COUNT(*) FILTER (WHERE order_status = 'delivered') AS delivered_orders,
    ROUND(100.0 * COUNT(*) FILTER (WHERE order_status = 'cancelled_stockout') / COUNT(*), 1) AS stockout_pct,
    SUM(product_margin + delivery_fee_collected - discount_amount) FILTER (WHERE order_status = 'delivered') AS margin_before_rider
  FROM orders GROUP BY store_id
)
SELECT s.zone, o.delivered_orders, o.stockout_pct,
  (o.margin_before_rider - o.delivered_orders * s.rider_cost_per_order) AS cm1,
  (o.margin_before_rider - o.delivered_orders * s.rider_cost_per_order - s.monthly_fixed_cost * 10) AS store_net_profit
FROM dark_stores s JOIN order_agg o ON s.store_id = o.store_id;`
  },
  {
    id: '02',
    title: '02_mom_gmv_and_margin_trend.sql — Growth vs. Margin Compression',
    pattern: 'DATE_TRUNC + LAG() Window Function',
    insight: 'GMV scaled 7.8x (Rs 3.62L to Rs 28.41L), while CM1/order eroded 19% (Rs 40.87 -> Rs 33.23) due to discount-led acquisition.',
    sql: `WITH monthly AS (
  SELECT DATE_TRUNC('month', CAST(order_timestamp AS TIMESTAMP)) AS month,
    SUM(basket_value) AS gmv,
    SUM(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order) AS cm1
  FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered' GROUP BY 1
)
SELECT month, gmv, cm1,
  ROUND(100.0 * (gmv - LAG(gmv) OVER (ORDER BY month)) / LAG(gmv) OVER (ORDER BY month), 1) AS gmv_mom_pct
FROM monthly ORDER BY month;`
  },
  {
    id: '03',
    title: '03_sla_breach_rating_impact.sql — The 15-Minute Rating Cliff',
    pattern: 'CASE WHEN Bucketing + FILTER Aggregation',
    insight: '1-2 star reviews jump 4x once delivery crosses 15 minutes (6.0% -> 25.6%) and hit 55.5% past 20 minutes.',
    sql: `SELECT CASE
    WHEN delivery_time_mins <= 10 THEN '<=10 mins (Fast)'
    WHEN delivery_time_mins <= 15 THEN '10-15 mins (On-Time)'
    WHEN delivery_time_mins <= 20 THEN '15-20 mins (Late)'
    ELSE '>20 mins (Severe Breach)' END AS sla_bucket,
  ROUND(AVG(rating), 2) AS avg_rating,
  ROUND(100.0 * COUNT(*) FILTER (WHERE rating <= 2) / COUNT(*), 1) AS pct_1_to_2_star
FROM orders WHERE order_status = 'delivered' GROUP BY 1;`
  },
  {
    id: '04',
    title: '04_promo_cannibalization_buckets.sql — Small-Cart Burn Matrix',
    pattern: 'Cohort Comparison + Contribution Margin Isolation',
    insight: 'HSR loses -Rs 73,498 on <Rs 300 carts because flat promos average Rs 25-39 vs Rs 5-8 in profitable stores.',
    sql: `SELECT CASE WHEN basket_value < 199 THEN '< Rs 199' WHEN basket_value < 300 THEN 'Rs 199-299'
              WHEN basket_value < 500 THEN 'Rs 300-499' ELSE 'Rs 500+' END AS basket_tier,
  CASE WHEN store_id = 102 THEN 'HSR Layout' ELSE 'Other 5 Stores' END AS store_group,
  ROUND(AVG(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order), 2) AS avg_cm1
FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered' GROUP BY 1, 2;`
  },
  {
    id: '05',
    title: '05_customer_cohort_retention.sql — First-Order SLA Retention Matrix',
    pattern: 'FIRST() OVER + DATEDIFF Cohort Matrix',
    insight: 'Tracks M0-M3 repeat retention split by whether a user’s very first order breached the 12-min SLA.',
    sql: `WITH first_orders AS (
  SELECT user_id, DATE_TRUNC('month', MIN(CAST(order_timestamp AS TIMESTAMP))) AS cohort_month,
    FIRST(delivery_time_mins ORDER BY CAST(order_timestamp AS TIMESTAMP)) AS first_mins
  FROM orders WHERE order_status = 'delivered' GROUP BY user_id
)
SELECT CASE WHEN first_mins > 12 THEN 'Breached (>12m)' ELSE 'On-Time (<=12m)' END AS sla_group,
  COUNT(DISTINCT user_id) AS cohort_users
FROM first_orders GROUP BY 1;`
  },
  {
    id: '06',
    title: '06_peak_hour_bottleneck_ranking.sql — Top-3 Worst Hours per Zone',
    pattern: 'EXTRACT(HOUR) + DENSE_RANK() OVER PARTITION BY',
    insight: 'Whitefield and HSR suffer 78-80% SLA breach rates during the 7 PM - 10 PM dinner rush.',
    sql: `WITH hourly AS (
  SELECT s.zone, EXTRACT(HOUR FROM CAST(o.order_timestamp AS TIMESTAMP)) AS hr,
    ROUND(100.0 * COUNT(*) FILTER (WHERE o.delivery_time_mins > 12) / COUNT(*), 1) AS breach_pct
  FROM orders o JOIN dark_stores s USING (store_id) WHERE o.order_status = 'delivered' GROUP BY 1, 2
)
SELECT * FROM (SELECT *, DENSE_RANK() OVER (PARTITION BY zone ORDER BY breach_pct DESC) AS rnk FROM hourly) WHERE rnk <= 3;`
  },
  {
    id: '07',
    title: '07_customer_pareto_concentration.sql — Profit Deciles & Drag',
    pattern: 'NTILE(10) + Cumulative Window Sum',
    insight: 'Top 30% of users generate 75.1% of total CM1, while Decile 10 (1,200 promo abusers) actively drains -Rs 39,578.',
    sql: `WITH user_pnl AS (
  SELECT user_id, SUM(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order) AS cm1
  FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered' GROUP BY 1
)
SELECT NTILE(10) OVER (ORDER BY cm1 DESC) AS decile, ROUND(SUM(cm1), 0) AS decile_cm1
FROM user_pnl GROUP BY 1 ORDER BY 1;`
  },
  {
    id: '08',
    title: '08_channel_cac_payback_funnel.sql — Channel LTV & Repeat Rate',
    pattern: 'LEFT JOIN Funnel + LTV/User Comparison',
    insight: 'Referral users generate 3x higher lifetime CM1 (Rs 209.82) than Instagram Ads (Rs 70.64).',
    sql: `SELECT c.acquisition_channel,
  ROUND(AVG(COALESCE(o.cm1, 0)), 2) AS avg_ltv_cm1
FROM customers c LEFT JOIN (
  SELECT user_id, SUM(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order) AS cm1
  FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered' GROUP BY 1
) o USING (user_id) GROUP BY 1 ORDER BY 2 DESC;`
  }
];

export default function App() {
  const [selectedQuery, setSelectedQuery] = useState(ALL_QUERIES[0]);
  const [freeDelivMin, setFreeDelivMin] = useState(199);
  const [promoCap, setPromoCap] = useState(50);
  const [targetStockout, setTargetStockout] = useState(15.7);

  const promoSavings = (50 - promoCap) * 1470 + (freeDelivMin > 199 ? ((freeDelivMin - 199) / 100) * 48500 : 0);
  const recoveredOrders = Math.round(((15.7 - targetStockout) / 100) * 12257);
  const stockoutRecovery = recoveredOrders * 34;
  const simulatedHsrProfit = Math.round(-155931 + promoSavings + stockoutRecovery);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#090d16', color: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '20px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ background: '#0ea5e920', color: '#38bdf8', border: '1px solid #38bdf840', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                DUCKDB SQL + PYTHON + AI PIPELINE
              </span>
              <span style={{ color: '#64748b', fontSize: '12px' }}>50,000 Orders • 12,000 Users • 6 Bengaluru Dark Stores</span>
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '8px 0 4px', letterSpacing: '-0.02em' }}>
              Quick-Commerce Unit Economics & SLA Leakage Audit
            </h1>
            <p style={{ color: '#94a3b8', margin: 0, fontSize: '14px' }}>
              Isolating dark-store P&L burn, small-basket promo cannibalization, and 15-minute retention cliffs
            </p>
          </div>
          <a href="https://github.com/gowtham20052705-oss/qcommerce-unit-economics-audit" target="_blank" rel="noreferrer"
             style={{ background: '#38bdf8', color: '#090d16', padding: '10px 18px', borderRadius: '8px', fontWeight: 700, fontSize: '13px', textDecoration: 'none' }}>
            GitHub Repository (8 SQL Scripts) →
          </a>
        </div>

        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Gross GMV (Jan–Oct 2026)', val: 'Rs 1.63 Cr', sub: '7.8x growth; CM1/ord down 19%', icon: TrendingUp, color: '#38bdf8' },
            { label: 'HSR Layout Net Profit', val: '-Rs 1,55,931', sub: '#1 volume (12,257), only loss-maker', icon: AlertTriangle, color: '#f87171' },
            { label: 'HSR Sub-Rs 300 Promo Burn', val: '-Rs 73,498', sub: '75.5% of <Rs 199 carts lose money', icon: BarChart3, color: '#fbbf24' },
            { label: 'SLA Cliff (>15 Mins)', val: '25.6% → 55.5%', sub: '1–2 star review spike vs 6.0% on-time', icon: Clock, color: '#a78bfa' },
          ].map((k, i) => (
            <div key={i} style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
                <span>{k.label}</span>
                <k.icon size={16} color={k.color} />
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: k.color }}>{k.val}</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts Row 1: Store Net Profit & MoM Margin Compression */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Store Net Profit by Dark Store (Rs)</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>HSR Layout generates highest orders yet loses -Rs 1.56L after fixed costs</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={STORE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="zone" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                <ReferenceLine y={0} stroke="#64748b" />
                <Bar dataKey="netProfit" name="Net Profit (Rs)" radius={[4, 4, 0, 0]}>
                  {STORE_DATA.map((entry, idx) => (
                    <Cell key={idx} fill={entry.netProfit < 0 ? '#f87171' : '#34d399'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Top-Line Growth vs. Unit Margin Erosion</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Monthly GMV (Rs Lakhs) vs. CM1 per Delivered Order (Rs)</p>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={MOM_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis yAxisId="left" stroke="#38bdf8" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#fbbf24" domain={[30, 44]} fontSize={11} />
                <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                <Line yAxisId="left" type="monotone" dataKey="gmvL" name="GMV (Rs Lakhs)" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="cm1Order" name="CM1/Order (Rs)" stroke="#fbbf24" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2: SLA Cliff & Channel LTV */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>The 15-Minute SLA Cliff (1–2 Star Review %)</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Bad reviews quadruple past 15 mins (6.0% → 25.6% → 55.5%)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={SLA_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="bucket" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                <Bar dataKey="badReviewPct" name="1-2 Star Review %" radius={[4, 4, 0, 0]}>
                  {SLA_DATA.map((entry, idx) => (
                    <Cell key={idx} fill={entry.badReviewPct > 20 ? '#f87171' : '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Acquisition Channel LTV (Avg CM1 per User in Rs)</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Referral users generate 3x higher lifetime contribution margin than Instagram Ads</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={CHANNEL_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="channel" type="category" stroke="#94a3b8" fontSize={11} width={90} />
                <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                <Bar dataKey="ltvCm1" name="Lifetime CM1/User (Rs)" fill="#a78bfa" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive What-If Simulator */}
        <div style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)', border: '1px solid #38bdf8', borderRadius: '14px', padding: '22px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders size={20} color="#38bdf8" />
              <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0 }}>HSR Layout Turnaround Simulator (What-If Sensitivity)</h2>
            </div>
            <div style={{ background: simulatedHsrProfit >= 0 ? '#064e3b' : '#7f1d1d', border: `1px solid ${simulatedHsrProfit >= 0 ? '#10b981' : '#f87171'}`, padding: '8px 16px', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', color: '#cbd5e1', marginRight: '8px' }}>Projected HSR Net Profit:</span>
              <strong style={{ fontSize: '18px', color: simulatedHsrProfit >= 0 ? '#34d399' : '#fca5a5' }}>
                {simulatedHsrProfit >= 0 ? `+Rs ${simulatedHsrProfit.toLocaleString('en-IN')}` : `-Rs ${Math.abs(simulatedHsrProfit).toLocaleString('en-IN')}`}
              </strong>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span>Free Delivery Minimum</span>
                <strong style={{ color: '#38bdf8' }}>Rs {freeDelivMin}</strong>
              </label>
              <input type="range" min="199" max="349" step="50" value={freeDelivMin} onChange={(e) => setFreeDelivMin(Number(e.target.value))} style={{ width: '100%' }} />
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Baseline: Rs 199 (Raise to Rs 299 to cut small-basket burn)</div>
            </div>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span>Max Sub-Rs 300 Flat Promo</span>
                <strong style={{ color: '#38bdf8' }}>Rs {promoCap}</strong>
              </label>
              <input type="range" min="0" max="50" step="10" value={promoCap} onChange={(e) => setPromoCap(Number(e.target.value))} style={{ width: '100%' }} />
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Baseline: Rs 50 (Cap at Rs 10–20 on small carts)</div>
            </div>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span>Target Stockout Cancellation %</span>
                <strong style={{ color: '#38bdf8' }}>{targetStockout.toFixed(1)}%</strong>
              </label>
              <input type="range" min="3.0" max="15.7" step="0.7" value={targetStockout} onChange={(e) => setTargetStockout(Number(e.target.value))} style={{ width: '100%' }} />
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Baseline: 15.7% (Peer benchmark: 3.0%)</div>
            </div>
          </div>
        </div>

        {/* Full 8-Query Interactive SQL Explorer */}
        <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', marginBottom: '24px', border: '1px solid #1f2937' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Database size={18} color="#38bdf8" />
            <h3 style={{ margin: 0, fontSize: '16px' }}>Interactive DuckDB SQL Audit Explorer (All 8 Queries)</h3>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {ALL_QUERIES.map((q) => (
              <button
                key={q.id}
                onClick={() => setSelectedQuery(q)}
                style={{
                  background: selectedQuery.id === q.id ? '#38bdf8' : '#1f2937',
                  color: selectedQuery.id === q.id ? '#090d16' : '#cbd5e1',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Query {q.id}
              </button>
            ))}
          </div>
          <div style={{ background: '#090d16', padding: '16px', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <strong style={{ color: '#f8fafc', fontSize: '14px' }}>{selectedQuery.title}</strong>
              <span style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 600 }}>{selectedQuery.pattern}</span>
            </div>
            <p style={{ color: '#34d399', fontSize: '13px', margin: '0 0 12px' }}>Finding: {selectedQuery.insight}</p>
            <pre style={{ margin: 0, fontSize: '12px', color: '#a5f3fc', overflowX: 'auto', lineHeight: 1.5 }}>{selectedQuery.sql}</pre>
          </div>
        </div>

        {/* Promo Cannibalization Matrix + AI Executive Brief */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px' }}>
          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '15px' }}>HSR vs. Peers Basket Unit Economics (Query 04)</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
                  <th style={{ padding: '8px 4px' }}>Basket Tier</th>
                  <th style={{ padding: '8px 4px' }}>HSR Avg Disc</th>
                  <th style={{ padding: '8px 4px' }}>HSR CM1/Ord</th>
                  <th style={{ padding: '8px 4px' }}>Peer CM1/Ord</th>
                  <th style={{ padding: '8px 4px' }}>HSR Loss %</th>
                </tr>
              </thead>
              <tbody>
                {PROMO_DATA.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #1f2937' }}>
                    <td style={{ padding: '10px 4px', fontWeight: 600 }}>{p.tier}</td>
                    <td style={{ padding: '10px 4px' }}>Rs {p.hsrAvgDisc}</td>
                    <td style={{ padding: '10px 4px', fontWeight: 700, color: p.hsrCm1 < 0 ? '#f87171' : '#34d399' }}>Rs {p.hsrCm1}</td>
                    <td style={{ padding: '10px 4px', color: '#34d399' }}>+Rs {p.peerCm1}</td>
                    <td style={{ padding: '10px 4px', color: p.hsrLossPct > 50 ? '#f87171' : '#94a3b8' }}>{p.hsrLossPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Sparkles size={18} color="#a78bfa" />
              <h3 style={{ margin: 0, fontSize: '15px' }}>Automated VP Operations Brief (`ai_briefer.py`)</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#cbd5e1' }}>
              <div style={{ background: '#090d16', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #f87171' }}>
                <strong>1. Gate Small-Cart Promos:</strong> Raise HSR free delivery to Rs 299 and cap sub-Rs 300 promos → recovers ~Rs 73,500 in direct CM1 leakage.
              </div>
              <div style={{ background: '#090d16', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #fbbf24' }}>
                <strong>2. Fix Dark-Store SKU Sync:</strong> Cutting HSR stockouts from 15.7% to peer benchmark (3.0%) captures ~Rs 4.5L lost GMV (~Rs 65,000+ CM1).
              </div>
              <div style={{ background: '#090d16', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #34d399' }}>
                <strong>3. Flex Riders at Dinner Peak:</strong> Adding 2 riders during top-3 evening hours prevents 15-min SLA breaches and protects Month-2 retention.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
