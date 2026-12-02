import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, ReferenceLine, Cell, ComposedChart, Area
} from 'recharts';
import {
  BarChart3, Sliders, Sparkles, AlertTriangle, TrendingUp, Clock,
  Database, FileText, Layers, CheckCircle2, Filter
} from 'lucide-react';

const STORE_DATA = [
  { id: 102, zone: 'HSR Layout', orders: 12257, delivered: 10087, stockoutPct: 15.7, gmv: 2928085, gmvL: 29.28, cm1PerOrder: 8.33, netProfit: -155931, lostGmv: 566774, topPeakHr: '20:00 (79.1% SLA breach)' },
  { id: 103, zone: 'Indiranagar', orders: 9767, delivered: 9315, stockoutPct: 2.9, gmv: 3474075, gmvL: 34.74, cm1PerOrder: 43.35, netProfit: 123795, lostGmv: 104325, topPeakHr: '20:00 (46.2% SLA breach)' },
  { id: 101, zone: 'Koramangala', orders: 9749, delivered: 9276, stockoutPct: 3.0, gmv: 3445148, gmvL: 34.45, cm1PerOrder: 43.26, netProfit: 121324, lostGmv: 105934, topPeakHr: '20:00 (46.8% SLA breach)' },
  { id: 105, zone: 'RR Nagar', orders: 6200, delivered: 5913, stockoutPct: 2.7, gmv: 2192736, gmvL: 21.93, cm1PerOrder: 44.46, netProfit: 92876, lostGmv: 68646, topPeakHr: '19:00 (45.8% SLA breach)' },
  { id: 104, zone: 'Whitefield', orders: 6965, delivered: 6549, stockoutPct: 4.0, gmv: 2466931, gmvL: 24.67, cm1PerOrder: 39.08, netProfit: 65931, lostGmv: 107079, topPeakHr: '19:00 (80.1% SLA breach)' },
  { id: 106, zone: 'Jayanagar', orders: 5062, delivered: 4827, stockoutPct: 2.9, gmv: 1792823, gmvL: 17.93, cm1PerOrder: 44.73, netProfit: 65914, lostGmv: 48730, topPeakHr: '20:00 (44.1% SLA breach)' },
];

const MOM_DATA = [
  { month: 'Jan', gmvL: 3.62, cm1Order: 40.87 },
  { month: 'Feb', gmvL: 5.94, cm1Order: 39.66 },
  { month: 'Mar', gmvL: 8.71, cm1Order: 37.78 },
  { month: 'Apr', gmvL: 11.99, cm1Order: 36.97 },
  { month: 'May', gmvL: 14.49, cm1Order: 36.82 },
  { month: 'Jun', gmvL: 17.38, cm1Order: 36.78 },
  { month: 'Jul', gmvL: 21.64, cm1Order: 35.59 },
  { month: 'Aug', gmvL: 24.16, cm1Order: 34.07 },
  { month: 'Sep', gmvL: 26.65, cm1Order: 33.49 },
  { month: 'Oct', gmvL: 28.41, cm1Order: 33.23 },
];

const SLA_DATA = [
  { bucket: '<=10m (Fast)', share: 35.5, rating: 4.63, badReviewPct: 3.0 },
  { bucket: '10-15m (On-Time)', share: 49.8, rating: 4.30, badReviewPct: 6.0 },
  { bucket: '15-20m (Late)', share: 11.8, rating: 3.35, badReviewPct: 25.6 },
  { bucket: '>20m (Breach)', share: 2.9, rating: 2.48, badReviewPct: 55.5 },
];

const COHORT_DATA = [
  { segment: 'On-Time First Order (<=12m)', users: 4358, m0: 100.0, m1: 48.0, m2: 45.4, m3: 39.0 },
  { segment: 'SLA-Breached First Order (>12m)', users: 2930, m0: 100.0, m1: 39.0, m2: 36.4, m3: 31.7 },
];

const PARETO_DATA = [
  { decile: 'D1 (Top 10%)', decileCm1K: 602.9, cumPct: 37.1, avgOrders: 9.6 },
  { decile: 'D2', decileCm1K: 366.4, cumPct: 59.7, avgOrders: 6.9 },
  { decile: 'D3', decileCm1K: 251.0, cumPct: 75.1, avgOrders: 5.4 },
  { decile: 'D4', decileCm1K: 172.3, cumPct: 85.8, avgOrders: 4.2 },
  { decile: 'D5', decileCm1K: 111.6, cumPct: 92.6, avgOrders: 3.2 },
  { decile: 'D6', decileCm1K: 71.4, cumPct: 97.0, avgOrders: 2.1 },
  { decile: 'D7', decileCm1K: 48.2, cumPct: 100.0, avgOrders: 1.5 },
  { decile: 'D8', decileCm1K: 29.8, cumPct: 101.8, avgOrders: 1.5 },
  { decile: 'D9', decileCm1K: 9.9, cumPct: 102.4, avgOrders: 1.5 },
  { decile: 'D10 (Bottom 10%)', decileCm1K: -39.6, cumPct: 100.0, avgOrders: 2.4 },
];

const CHANNEL_DATA = [
  { channel: 'Referral', repeatPct: 76.6, ltvCm1: 209.82 },
  { channel: 'Organic', repeatPct: 71.7, ltvCm1: 174.06 },
  { channel: 'Search Ad', repeatPct: 56.0, ltvCm1: 125.18 },
  { channel: 'Instagram Ad', repeatPct: 41.2, ltvCm1: 70.64 },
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
    insight: 'HSR Layout leads in orders (12,257) but is the sole loss-maker (-Rs 1,55,931 net profit) due to Rs 8.33 CM1/order and 15.7% stockouts.',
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
    insight: 'Users whose first order breaches 12 mins drop from 48.0% to 39.0% M1 retention (-9.0 pp permanent retention gap).',
    sql: `WITH first_orders AS (
  SELECT user_id, DATE_TRUNC('month', MIN(CAST(order_timestamp AS TIMESTAMP))) AS cohort_month,
    FIRST(delivery_time_mins ORDER BY CAST(order_timestamp AS TIMESTAMP)) AS first_mins
  FROM orders WHERE order_status = 'delivered' GROUP BY user_id
)
SELECT CASE WHEN first_mins > 12 THEN 'Breached (>12m)' ELSE 'On-Time (<=12m)' END AS sla_group,
  COUNT(DISTINCT user_id) AS m0_users
FROM first_orders GROUP BY 1;`
  },
  {
    id: '06',
    title: '06_peak_hour_bottleneck_ranking.sql — Top-3 Worst Hours per Zone',
    pattern: 'EXTRACT(HOUR) + DENSE_RANK() OVER PARTITION BY',
    insight: 'Whitefield (80.1%) and HSR (79.1%) suffer severe SLA collapse during the 7 PM - 10 PM dinner rush.',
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
    insight: 'Top 30% of users (Deciles 1-3) generate 75.1% of total CM1, while Decile 10 (1,200 promo abusers) drains -Rs 39,578.',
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
    insight: 'Referral users generate 3x higher lifetime CM1 (Rs 209.82; 76.6% repeat) than Instagram Ads (Rs 70.64; 41.2% repeat).',
    sql: `SELECT c.acquisition_channel,
  ROUND(AVG(COALESCE(o.cm1, 0)), 2) AS avg_ltv_cm1
FROM customers c LEFT JOIN (
  SELECT user_id, SUM(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order) AS cm1
  FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered' GROUP BY 1
) o USING (user_id) GROUP BY 1 ORDER BY 2 DESC;`
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [selectedQuery, setSelectedQuery] = useState(ALL_QUERIES[0]);
  const [freeDelivMin, setFreeDelivMin] = useState(199);
  const [promoCap, setPromoCap] = useState(50);
  const [targetStockout, setTargetStockout] = useState(15.7);

  const activeStore = selectedZone === 'ALL' ? null : STORE_DATA.find((s) => s.zone === selectedZone);

  const promoSavings = (50 - promoCap) * 1470 + (freeDelivMin > 199 ? ((freeDelivMin - 199) / 100) * 48500 : 0);
  const recoveredOrders = Math.round(((15.7 - targetStockout) / 100) * 12257);
  const stockoutRecovery = recoveredOrders * 34;
  const simulatedHsrProfit = Math.round(-155931 + promoSavings + stockoutRecovery);

  const getHeatColor = (val) => {
    if (val >= 45) return '#065f46';
    if (val >= 38) return '#0f766e';
    if (val >= 35) return '#1e3a8a';
    return '#7f1d1d';
  };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#090d16', color: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '18px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ background: '#0ea5e920', color: '#38bdf8', border: '1px solid #38bdf840', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                DUCKDB SQL + PYTHON + AI PIPELINE
              </span>
              <span style={{ color: '#64748b', fontSize: '12px' }}>50,000 Orders • 12,000 Users • 6 Bengaluru Dark Stores</span>
            </div>
            <h1 style={{ fontSize: '25px', fontWeight: 800, margin: '8px 0 4px', letterSpacing: '-0.02em' }}>
              Quick-Commerce Unit Economics & SLA Leakage Audit
            </h1>
            <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>
              Diagnostic P&L, Promo Cannibalization, Cohort Retention & A/B Turnaround Simulator
            </p>
          </div>
          <a href="https://github.com/gowtham20052705-oss/qcommerce-unit-economics-audit" target="_blank" rel="noreferrer"
             style={{ background: '#38bdf8', color: '#090d16', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, fontSize: '13px', textDecoration: 'none' }}>
            GitHub Repository →
          </a>
        </div>

        {/* Navigation Tabs + Zone Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'dashboard', label: '1. Executive BI & Simulator', icon: BarChart3 },
              { id: 'sql', label: '2. Relational Schema & 8 SQL Queries', icon: Database },
              { id: 'case', label: '3. VP Case Study & A/B Test Memo', icon: FileText },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  background: activeTab === t.id ? '#38bdf8' : '#111827',
                  color: activeTab === t.id ? '#090d16' : '#cbd5e1',
                  border: activeTab === t.id ? '1px solid #38bdf8' : '1px solid #1f2937',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#111827', padding: '6px 12px', borderRadius: '8px', border: '1px solid #1f2937' }}>
              <Filter size={14} color="#38bdf8" />
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Dark Store Slice:</span>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                style={{ background: '#090d16', color: '#f8fafc', border: '1px solid #334155', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', fontWeight: 600 }}
              >
                <option value="ALL">All 6 Bengaluru Zones (50,000 Orders)</option>
                {STORE_DATA.map((s) => (
                  <option key={s.id} value={s.zone}>{s.zone} ({s.orders.toLocaleString('en-IN')} orders)</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* TAB 1: EXECUTIVE BI DASHBOARD & SIMULATOR */}
        {activeTab === 'dashboard' && (
          <>
            {/* Dynamic KPI Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {activeStore ? (
                <>
                  <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>{activeStore.zone} Gross GMV</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>Rs {activeStore.gmv.toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{activeStore.orders.toLocaleString('en-IN')} total orders</div>
                  </div>
                  <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Store Net Profit (10-Mo)</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: activeStore.netProfit < 0 ? '#f87171' : '#34d399', marginTop: '6px' }}>
                      {activeStore.netProfit < 0 ? `-Rs ${Math.abs(activeStore.netProfit).toLocaleString('en-IN')}` : `+Rs ${activeStore.netProfit.toLocaleString('en-IN')}`}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>CM1/Order: Rs {activeStore.cm1PerOrder.toFixed(2)}</div>
                  </div>
                  <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Stockout Cancellation %</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: activeStore.stockoutPct > 10 ? '#f87171' : '#34d399', marginTop: '6px' }}>{activeStore.stockoutPct}%</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Unfulfilled GMV: Rs {activeStore.lostGmv.toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Worst Peak Bottleneck</div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#fbbf24', marginTop: '8px' }}>{activeStore.topPeakHr}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '6px' }}>Identified via DENSE_RANK()</div>
                  </div>
                </>
              ) : (
                [
                  { label: 'Network Gross GMV (Jan–Oct)', val: 'Rs 1.63 Cr', sub: '7.8x growth; CM1/ord down 19%', icon: TrendingUp, color: '#38bdf8' },
                  { label: 'HSR Layout Net Profit', val: '-Rs 1,55,931', sub: '#1 volume (12,257), only loss-maker', icon: AlertTriangle, color: '#f87171' },
                  { label: 'First-Order SLA Retention Gap', val: '-9.0 pp M1', sub: '48.0% On-Time vs 39.0% Breached', icon: Clock, color: '#fbbf24' },
                  { label: 'Top 30% Pareto Concentration', val: '75.1% CM1', sub: 'Decile 10 drains -Rs 39,578', icon: BarChart3, color: '#a78bfa' },
                ].map((k, i) => (
                  <div key={i} style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
                      <span>{k.label}</span>
                      <k.icon size={16} color={k.color} />
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: k.color }}>{k.val}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{k.sub}</div>
                  </div>
                ))
              )}
            </div>

            {/* Charts Row 1: Store Net Profit & MoM Margin Compression */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Store Net Profit by Dark Store (Rs)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>HSR Layout generates highest orders yet loses -Rs 1.56L after fixed costs</p>
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={STORE_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="zone" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <ReferenceLine y={0} stroke="#64748b" />
                    <Bar dataKey="netProfit" name="Net Profit (Rs)" radius={[4, 4, 0, 0]}>
                      {STORE_DATA.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={entry.netProfit < 0 ? '#f87171' : '#34d399'}
                          fillOpacity={selectedZone === 'ALL' || selectedZone === entry.zone ? 1 : 0.25}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Top-Line Growth vs. Unit Margin Erosion (Query 02)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Monthly GMV (Rs Lakhs) grew 7.8x while CM1/Order fell 19% (Rs 40.87 → Rs 33.23)</p>
                <ResponsiveContainer width="100%" height={230}>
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

            {/* Charts Row 2: Cohort Retention Heatmap & Customer Pareto Curve */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>First-Order SLA Cohort Retention Matrix (Query 05)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Users experiencing a >12m first delivery lose 9.0 percentage points in M1 retention</p>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                      <th style={{ textAlign: 'left', padding: '8px' }}>First-Order Experience</th>
                      <th style={{ padding: '8px' }}>Users</th>
                      <th style={{ padding: '8px' }}>M0</th>
                      <th style={{ padding: '8px' }}>M1</th>
                      <th style={{ padding: '8px' }}>M2</th>
                      <th style={{ padding: '8px' }}>M3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COHORT_DATA.map((c, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ textAlign: 'left', padding: '12px 8px', fontWeight: 600 }}>{c.segment}</td>
                        <td style={{ padding: '12px 8px', color: '#cbd5e1' }}>{c.users.toLocaleString('en-IN')}</td>
                        {[c.m0, c.m1, c.m2, c.m3].map((val, i) => (
                          <td key={i} style={{ padding: '6px' }}>
                            <div style={{ background: i === 0 ? '#1e293b' : getHeatColor(val), padding: '8px 4px', borderRadius: '6px', fontWeight: 700 }}>
                              {val.toFixed(1)}%
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ marginTop: '14px', fontSize: '12px', color: '#94a3b8', background: '#090d16', padding: '10px 12px', borderRadius: '8px' }}>
                  <strong style={{ color: '#38bdf8' }}>Takeaway:</strong> Protecting first-order SLA under 12 mins preserves +7.3 pp higher retention even 90 days later (39.0% vs 31.7%).
                </div>
              </div>

              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Customer Profit Pareto Curve (Query 07 — NTILE(10))</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Top 30% drive 75.1% of profit; Decile 10 (1,200 promo abusers) burns -Rs 39.6k</p>
                <ResponsiveContainer width="100%" height={210}>
                  <ComposedChart data={PARETO_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="decile" stroke="#94a3b8" fontSize={10} />
                    <YAxis yAxisId="left" stroke="#a78bfa" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="#34d399" domain={[0, 110]} fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <Bar yAxisId="left" dataKey="decileCm1K" name="Decile CM1 (Rs K)" radius={[4, 4, 0, 0]}>
                      {PARETO_DATA.map((d, i) => (
                        <Cell key={i} fill={d.decileCm1K < 0 ? '#f87171' : '#a78bfa'} />
                      ))}
                    </Bar>
                    <Line yAxisId="right" type="monotone" dataKey="cumPct" name="Cumulative CM1 %" stroke="#34d399" strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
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

            {/* Charts Row 3: SLA Cliff & Channel LTV */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>The 15-Minute SLA Cliff (1–2 Star Review %)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Bad reviews quadruple past 15 mins (6.0% → 25.6% → 55.5%)</p>
                <ResponsiveContainer width="100%" height={200}>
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
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={CHANNEL_DATA} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                    <YAxis dataKey="channel" type="category" stroke="#94a3b8" fontSize={11} width={90} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <Bar dataKey="ltvCm1" name="Lifetime CM1/User (Rs)" fill="#38bdf8" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: RELATIONAL SCHEMA & ALL 8 SQL QUERIES */}
        {activeTab === 'sql' && (
          <>
            <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', marginBottom: '24px', border: '1px solid #1f2937' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Layers size={18} color="#38bdf8" />
                <h3 style={{ margin: 0, fontSize: '16px' }}>3-Table Relational Warehouse Schema (DuckDB)</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', fontSize: '12px' }}>
                <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
                  <strong style={{ color: '#38bdf8', fontSize: '13px', display: 'block', marginBottom: '6px' }}>1. dark_stores (6 rows)</strong>
                  <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
                    store_id (PK), zone, target_sla_mins, rider_cost_per_order, monthly_fixed_cost
                  </code>
                </div>
                <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
                  <strong style={{ color: '#a78bfa', fontSize: '13px', display: 'block', marginBottom: '6px' }}>2. customers (12,000 rows)</strong>
                  <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
                    user_id (PK), signup_date, acquisition_channel, home_store_id (FK)
                  </code>
                </div>
                <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
                  <strong style={{ color: '#34d399', fontSize: '13px', display: 'block', marginBottom: '6px' }}>3. orders (50,000 rows)</strong>
                  <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
                    order_id (PK), user_id (FK), store_id (FK), order_timestamp, basket_value, product_margin, delivery_fee_collected, discount_amount, delivery_time_mins, order_status, rating
                  </code>
                </div>
              </div>
            </div>

            <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Database size={18} color="#38bdf8" />
                <h3 style={{ margin: 0, fontSize: '16px' }}>Production DuckDB SQL Scripts (Click to Inspect)</h3>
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
                      padding: '7px 14px',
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
              <div style={{ background: '#090d16', padding: '18px', borderRadius: '8px', border: '1px solid #1f2937' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <strong style={{ color: '#f8fafc', fontSize: '15px' }}>{selectedQuery.title}</strong>
                  <span style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 600 }}>{selectedQuery.pattern}</span>
                </div>
                <p style={{ color: '#34d399', fontSize: '13px', margin: '0 0 14px' }}>Audit Finding: {selectedQuery.insight}</p>
                <pre style={{ margin: 0, fontSize: '12px', color: '#a5f3fc', overflowX: 'auto', lineHeight: 1.55 }}>{selectedQuery.sql}</pre>
              </div>
            </div>
          </>
        )}

        {/* TAB 3: VP CASE STUDY & A/B TEST DESIGN MEMO */}
        {activeTab === 'case' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            <div style={{ background: '#111827', borderRadius: '12px', padding: '24px', border: '1px solid #1f2937' }}>
              <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: 700 }}>EXECUTIVE DECISION MEMO</span>
              <h2 style={{ margin: '6px 0 12px', fontSize: '20px' }}>Diagnosing & Turning Around HSR Layout Dark Store Profitability</h2>
              <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
                <strong>Business Problem:</strong> Across Jan–Oct 2026, top-line GMV scaled 7.8x (Rs 3.62L → Rs 28.41L/month), yet network CM1 per order compressed 19% (Rs 40.87 → Rs 33.23). Store-level P&L decomposition revealed that HSR Layout—despite ranking #1 in order volume (12,257 orders)—was the sole loss-making store at <strong>-Rs 1,55,931 net profit</strong>.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #f87171' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#f87171' }}>1. Promo Cannibalization (-Rs 73,498)</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                  75.5% of sub-Rs 199 orders and 56.5% of Rs 199–299 orders in HSR lost money because flat discounts averaged Rs 25.5–38.7 vs. Rs 5–8 in peer stores. Moving free delivery to Rs 299 and gating flat coupons recovers ~Rs 73,500 immediately.
                </p>
              </div>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #fbbf24' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#fbbf24' }}>2. Stockout Demand Burn (15.7%)</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                  HSR cancelled 15.7% of orders due to stockouts (vs. 2.7–4.0% across peers), burning Rs 5,66,774 in captured demand. Re-indexing safety stock on top-200 evening SKUs to hit the 3.0% benchmark adds ~Rs 65,000+ in net CM1.
                </p>
              </div>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #34d399' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#34d399' }}>3. A/B Experiment & Guardrails</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                  <strong>Experiment:</strong> 14-day user-level randomized test in HSR (Control: Rs 199 free delivery; Treatment: Rs 299 threshold).<br />
                  <strong>Primary Metric:</strong> Net CM1 per Active User.<br />
                  <strong>Guardrails:</strong> Cart-to-Order Conversion & Day-14 Repeat Rate.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
