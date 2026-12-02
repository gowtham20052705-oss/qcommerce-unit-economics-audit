import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, ReferenceLine, Cell, ComposedChart
} from 'recharts';
import {
  BarChart3, Sliders, AlertTriangle, TrendingUp, Clock,
  Database, FileText, Filter, Download, Flame
} from 'lucide-react';
import auditData from './data/auditData.json';
import SimulatorAndAB from './SimulatorAndAB';
import WarehouseTab from './WarehouseTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('command');
  const [selectedZone, setSelectedZone] = useState('ALL');

  const { stores, mom, sla, promo, cohorts, heatmap, pareto, channels, sampleOrders } = auditData;
  const activeStore = selectedZone === 'ALL' ? null : stores.find((s) => s.zone === selectedZone);

  // Waterfall Data (Network or Selected Zone)
  const wfSource = activeStore || {
    product_margin: stores.reduce((a, b) => a + b.product_margin, 0),
    delivery_fees: stores.reduce((a, b) => a + b.delivery_fees, 0),
    discounts: stores.reduce((a, b) => a + b.discounts, 0),
    rider_costs: stores.reduce((a, b) => a + b.rider_costs, 0),
    fixed_costs: stores.reduce((a, b) => a + b.fixed_costs, 0),
    net_profit: stores.reduce((a, b) => a + b.net_profit, 0),
  };

  const waterfallData = [
    { name: 'Product Margin', val: Math.round(wfSource.product_margin / 1000), color: '#38bdf8' },
    { name: '+ Delivery Fees', val: Math.round(wfSource.delivery_fees / 1000), color: '#34d399' },
    { name: '- Promo Burn', val: -Math.round(wfSource.discounts / 1000), color: '#fbbf24' },
    { name: '- Rider Cost', val: -Math.round(wfSource.rider_costs / 1000), color: '#f97316' },
    { name: '- Fixed Rent', val: -Math.round(wfSource.fixed_costs / 1000), color: '#f87171' },
    { name: '= Net Profit', val: Math.round(wfSource.net_profit / 1000), color: wfSource.net_profit >= 0 ? '#10b981' : '#ef4444' },
  ];

  // Build 24x6 Peak-Hour Heatmap Grid (Hours 7 to 23)
  const zonesList = ['HSR Layout', 'Whitefield', 'Indiranagar', 'Koramangala', 'RR Nagar', 'Jayanagar'];
  const hoursList = [8, 10, 12, 14, 16, 18, 19, 20, 21, 22];
  const getCellBreach = (zone, hr) => {
    const found = heatmap.find((h) => h.zone === zone && h.hr === hr);
    return found ? found.breach_pct : 0;
  };
  const getHeatBg = (pct) => {
    if (pct >= 70) return '#991b1b';
    if (pct >= 45) return '#b45309';
    if (pct >= 25) return '#1d4ed8';
    return '#065f46';
  };

  const downloadBrief = () => {
    const text = `# VP OPERATIONS EXECUTIVE BRIEF: BENGALURU QUICK-COMMERCE UNIT ECONOMICS AUDIT\n\n` +
      `1. HSR LAYOUT VOLUME TRAP: #1 in orders (12,257) yet sole loss-maker (-Rs 1,55,931 net profit; Rs 8.33 CM1/order vs Rs 39-45 peers).\n` +
      `2. PROMO CANNIBALIZATION: -Rs 73,498 burned on <Rs 300 carts due to un-gated Rs 50 coupons.\n` +
      `3. STOCKOUT LOSSES: 15.7% stockout cancellation rate burns Rs 5.67L captured GMV.\n` +
      `4. 15-MIN SLA & RETENTION CLIFF: First-order >12m breaches drop M1 retention by 9.0 pp (48.0% -> 39.0%).\n` +
      `5. ACTION & A/B TEST: 14-day HSR test raising free delivery to Rs 299 (Primary: Net CM1/User; Guardrails: Checkout Conversion & D14 Repeat).`;
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'VP_Operations_Unit_Economics_Brief.md';
    a.click();
  };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#090d16', color: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1220px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '18px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ background: '#0ea5e920', color: '#38bdf8', border: '1px solid #38bdf840', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                LIVE DUCKDB ETL → JSON → REACT BI PIPELINE
              </span>
              <span style={{ color: '#64748b', fontSize: '12px' }}>50,000 Orders • 12,000 Customers • 6 Bengaluru Dark Stores</span>
            </div>
            <h1 style={{ fontSize: '25px', fontWeight: 800, margin: '8px 0 4px', letterSpacing: '-0.02em' }}>
              Quick-Commerce Unit Economics, SLA & Experimentation Engine
            </h1>
            <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>
              Full-stack diagnostic audit isolating dark-store P&L waterfalls, peak-hour SLA cliffs, cohort decay, and A/B test sizing
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={downloadBrief} style={{ background: '#1e293b', color: '#34d399', border: '1px solid #334155', padding: '10px 14px', borderRadius: '8px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Download size={14} /> Download VP Brief
            </button>
            <a href="https://github.com/gowtham20052705-oss/qcommerce-unit-economics-audit" target="_blank" rel="noreferrer"
               style={{ background: '#38bdf8', color: '#090d16', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, fontSize: '12px', textDecoration: 'none' }}>
              GitHub Repo →
            </a>
          </div>
        </div>

        {/* 5-Module Navigation Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'command', label: '1. P&L Waterfall & Growth', icon: BarChart3 },
              { id: 'ops', label: '2. Ops Heatmap & Cohorts', icon: Flame },
              { id: 'sim', label: '3. Simulator & A/B Power', icon: Sliders },
              { id: 'warehouse', label: '4. SQL & Live Warehouse', icon: Database },
              { id: 'memo', label: '5. VP Case Study Memo', icon: FileText },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  background: activeTab === t.id ? '#38bdf8' : '#111827',
                  color: activeTab === t.id ? '#090d16' : '#cbd5e1',
                  border: activeTab === t.id ? '1px solid #38bdf8' : '1px solid #1f2937',
                  padding: '8px 13px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'command' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#111827', padding: '6px 12px', borderRadius: '8px', border: '1px solid #1f2937' }}>
              <Filter size={14} color="#38bdf8" />
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                style={{ background: '#090d16', color: '#f8fafc', border: '1px solid #334155', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', fontWeight: 600 }}
              >
                <option value="ALL">All 6 Stores (Network View)</option>
                {stores.map((s) => (
                  <option key={s.store_id} value={s.zone}>{s.zone} ({s.orders.toLocaleString('en-IN')} orders)</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* MODULE 1: COMMAND CENTER & P&L WATERFALL */}
        {activeTab === 'command' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>{activeStore ? `${activeStore.zone} GMV` : 'Network Gross GMV'}</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>
                  {activeStore ? `Rs ${activeStore.gmv.toLocaleString('en-IN')}` : 'Rs 1.63 Cr'}
                </div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                  {activeStore ? `${activeStore.delivered_orders.toLocaleString('en-IN')} delivered orders` : '7.8x Jan–Oct volume growth'}
                </div>
              </div>

              <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>{activeStore ? 'Store Net Profit' : 'HSR Layout Net Profit'}</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: (activeStore ? activeStore.net_profit : -155931) < 0 ? '#f87171' : '#34d399', marginTop: '6px' }}>
                  {activeStore
                    ? (activeStore.net_profit < 0 ? `-Rs ${Math.abs(activeStore.net_profit).toLocaleString('en-IN')}` : `+Rs ${activeStore.net_profit.toLocaleString('en-IN')}`)
                    : '-Rs 1,55,931'}
                </div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                  {activeStore ? `CM1/Order: Rs ${activeStore.cm1_per_order}` : 'Sole loss-making store (#1 volume)'}
                </div>
              </div>

              <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Stockout Cancellation %</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: (activeStore ? activeStore.stockout_pct : 15.7) > 10 ? '#fbbf24' : '#34d399', marginTop: '6px' }}>
                  {activeStore ? `${activeStore.stockout_pct}%` : '15.7% (HSR)'}
                </div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                  {activeStore ? `Lost GMV: Rs ${activeStore.lost_gmv.toLocaleString('en-IN')}` : 'Rs 5,66,774 lost GMV vs 3.0% peers'}
                </div>
              </div>

              <div style={{ background: '#111827', padding: '18px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Top 30% Customer Pareto</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#a78bfa', marginTop: '6px' }}>75.1% of CM1</div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Decile 10 drains -Rs 39,578</div>
              </div>
            </div>

            {/* Unit Economics Waterfall + Store Net Profit */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>
                  Unit Economics Waterfall Bridge ({selectedZone === 'ALL' ? 'Network Total' : selectedZone}, Rs K)
                </h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>From Gross Product Margin down to Bottom-Line Net Profit after Promo, Rider & Rent</p>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={waterfallData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <ReferenceLine y={0} stroke="#64748b" />
                    <Bar dataKey="val" name="Rs Thousands" radius={[4, 4, 0, 0]}>
                      {waterfallData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Top-Line GMV Growth vs. Unit Margin Compression</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>Monthly GMV (Rs Lakhs) grew 7.8x while CM1/Order fell 19% (Rs 40.87 → Rs 33.23)</p>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={mom}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#38bdf8" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="#fbbf24" domain={[30, 44]} fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <Line yAxisId="left" type="monotone" dataKey="gmv_lakhs" name="GMV (Rs Lakhs)" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line yAxisId="right" type="monotone" dataKey="cm1_per_order" name="CM1/Order (Rs)" stroke="#fbbf24" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Promo Cannibalization & Pareto */}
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
                    {promo.map((p, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ padding: '10px 4px', fontWeight: 600 }}>{p.tier}</td>
                        <td style={{ padding: '10px 4px' }}>Rs {p.hsr_avg_disc}</td>
                        <td style={{ padding: '10px 4px', fontWeight: 700, color: p.hsr_cm1 < 0 ? '#f87171' : '#34d399' }}>Rs {p.hsr_cm1}</td>
                        <td style={{ padding: '10px 4px', color: '#34d399' }}>+Rs {p.peer_cm1}</td>
                        <td style={{ padding: '10px 4px', color: p.hsr_loss_pct > 50 ? '#f87171' : '#94a3b8' }}>{p.hsr_loss_pct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Customer Profit Pareto Curve (Query 07 — NTILE(10))</h3>
                <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#94a3b8' }}>Top 30% drive 75.1% of CM1; Decile 10 burns -Rs 39.6k</p>
                <ResponsiveContainer width="100%" height={190}>
                  <ComposedChart data={pareto}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="profit_decile" stroke="#94a3b8" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#a78bfa" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="#34d399" domain={[0, 110]} fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <Bar yAxisId="left" dataKey="decile_total_cm1" name="Decile CM1 (Rs)" radius={[4, 4, 0, 0]}>
                      {pareto.map((d, i) => <Cell key={i} fill={d.decile_total_cm1 < 0 ? '#f87171' : '#a78bfa'} />)}
                    </Bar>
                    <Line yAxisId="right" type="monotone" dataKey="cumulative_cm1_pct" name="Cumulative CM1 %" stroke="#34d399" strokeWidth={2.5} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* MODULE 2: OPS HEATMAP, SLA CLIFF & COHORT RETENTION */}
        {activeTab === 'ops' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* 24x6 Peak-Hour Bottleneck Heatmap */}
            <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
              <h3 style={{ margin: '0 0 4px', fontSize: '16px' }}>24-Hour × 6-Zone SLA Breach Heatmap (% Orders Exceeding 12 Mins — Query 06)</h3>
              <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>
                Dinner rush (19:00–21:00) triggers severe SLA collapse in Whitefield (80.1%) and HSR Layout (79.1%)
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ color: '#94a3b8' }}>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Dark Store</th>
                      {hoursList.map((hr) => <th key={hr} style={{ padding: '8px' }}>{hr}:00</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {zonesList.map((zone) => (
                      <tr key={zone} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ textAlign: 'left', padding: '10px 8px', fontWeight: 700 }}>{zone}</td>
                        {hoursList.map((hr) => {
                          const pct = getCellBreach(zone, hr);
                          return (
                            <td key={hr} style={{ padding: '4px' }}>
                              <div style={{ background: getHeatBg(pct), padding: '8px 4px', borderRadius: '6px', fontWeight: 700 }}>
                                {pct}%
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cohort Matrix & SLA Rating Cliff */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>First-Order SLA Cohort Retention Matrix (Query 05)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>A late first order (>12m) causes an immediate -9.0 pp Month-1 retention drop</p>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Cohort Segment</th>
                      <th style={{ padding: '8px' }}>M0 Users</th>
                      <th style={{ padding: '8px' }}>M1</th>
                      <th style={{ padding: '8px' }}>M2</th>
                      <th style={{ padding: '8px' }}>M3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cohorts.map((c, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ textAlign: 'left', padding: '12px 8px', fontWeight: 600 }}>{c.first_order_sla}</td>
                        <td style={{ padding: '12px 8px' }}>{c.m0_users.toLocaleString('en-IN')}</td>
                        {[c.m1_retention_pct, c.m2_retention_pct, c.m3_retention_pct].map((v, i) => (
                          <td key={i} style={{ padding: '6px' }}>
                            <div style={{ background: v >= 45 ? '#065f46' : v >= 38 ? '#0f766e' : '#7f1d1d', padding: '8px 4px', borderRadius: '6px', fontWeight: 700 }}>
                              {v}%
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>The 15-Minute Rating Collapse (Query 03)</h3>
                <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#94a3b8' }}>1–2 star reviews jump 4x past 15 mins (6.0% → 25.6% → 55.5%)</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={sla}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="bucket" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#090d16', border: '1px solid #334155', fontSize: '12px' }} />
                    <Bar dataKey="bad_review_pct" name="1-2 Star Review %" radius={[4, 4, 0, 0]}>
                      {sla.map((entry, idx) => <Cell key={idx} fill={entry.bad_review_pct > 20 ? '#f87171' : '#38bdf8'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* MODULE 3: SIMULATOR & STATISTICAL A/B POWER CALCULATOR */}
        {activeTab === 'sim' && <SimulatorAndAB />}

        {/* MODULE 4: SQL WORKBENCH & LIVE WAREHOUSE EXPLORER */}
        {activeTab === 'warehouse' && <WarehouseTab sampleOrders={sampleOrders} />}

        {/* MODULE 5: VP CASE STUDY MEMO */}
        {activeTab === 'memo' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: '#111827', borderRadius: '12px', padding: '24px', border: '1px solid #1f2937' }}>
              <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: 700 }}>EXECUTIVE DECISION MEMO • VP OPERATIONS & GROWTH</span>
              <h2 style={{ margin: '6px 0 12px', fontSize: '20px' }}>Turning Around HSR Layout Dark-Store Unit Economics Without Killing Growth</h2>
              <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.65, margin: 0 }}>
                <strong>Situation & Complication:</strong> Between Jan and Oct 2026, network GMV grew 7.8x (Rs 3.62L → Rs 28.41L/mo), but contribution margin per order compressed 19% (Rs 40.87 → Rs 33.23). Store-level P&L decomposition isolated HSR Layout as the sole loss-making store (-Rs 1,55,931 net loss) despite leading the city in volume (12,257 orders).
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #f87171' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#f87171' }}>1. Eliminate Sub-Rs 300 Promo Burn</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
                  HSR burns -Rs 73,498 across &lt;Rs 300 carts because flat Rs 50 coupons are un-gated. Raising free delivery to Rs 299 and restricting flat promos to carts ≥ Rs 349 eliminates negative-CM1 orders immediately.
                </p>
              </div>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #fbbf24' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#fbbf24' }}>2. Sync Top-200 Evening SKU Safety Stock</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
                  HSR’s 15.7% stockout rate destroys Rs 5.67L in captured demand. Re-indexing safety stock to the 3.0% peer benchmark recovers ~Rs 65,000+ in pure CM1 without additional customer acquisition spend.
                </p>
              </div>
              <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #34d399' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#34d399' }}>3. Controlled 14-Day A/B Rollout</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
                  <strong>Primary Metric:</strong> Net CM1 per Active User.<br />
                  <strong>Guardrail Metrics:</strong> Cart-to-Order Conversion Rate (max tolerated drop: -1.2 pp) and Day-14 Repeat Order Rate.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
