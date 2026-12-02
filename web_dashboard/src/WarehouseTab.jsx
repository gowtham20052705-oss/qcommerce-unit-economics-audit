import React, { useState } from 'react';
import { Database, Layers, Copy, Check, Search, Table } from 'lucide-react';
import { ALL_QUERIES } from './sqlQueries';

export default function WarehouseTab({ sampleOrders }) {
  const [selectedQuery, setSelectedQuery] = useState(ALL_QUERIES[0]);
  const [copied, setCopied] = useState(false);
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const copySql = () => {
    navigator.clipboard.writeText(selectedQuery.sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const filteredRows = sampleOrders.filter((r) => {
    if (zoneFilter !== 'ALL' && r.zone !== zoneFilter) return false;
    if (statusFilter !== 'ALL' && r.order_status !== statusFilter) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 3-Table Relational Schema */}
      <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Layers size={18} color="#38bdf8" />
          <h3 style={{ margin: 0, fontSize: '16px' }}>3-Table DuckDB Relational Schema (50,000 Orders)</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', fontSize: '12px' }}>
          <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <strong style={{ color: '#38bdf8', fontSize: '13px', display: 'block', marginBottom: '6px' }}>1. dark_stores (6 rows)</strong>
            <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>store_id (PK), zone, target_sla_mins, rider_cost_per_order, monthly_fixed_cost</code>
          </div>
          <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <strong style={{ color: '#a78bfa', fontSize: '13px', display: 'block', marginBottom: '6px' }}>2. customers (12,000 rows)</strong>
            <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>user_id (PK), signup_date, acquisition_channel, home_store_id (FK)</code>
          </div>
          <div style={{ background: '#090d16', padding: '14px', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <strong style={{ color: '#34d399', fontSize: '13px', display: 'block', marginBottom: '6px' }}>3. orders (50,000 rows)</strong>
            <code style={{ color: '#cbd5e1', lineHeight: 1.6 }}>order_id (PK), user_id (FK), store_id (FK), order_timestamp, basket_value, product_margin, delivery_fee_collected, discount_amount, delivery_time_mins, order_status, rating</code>
          </div>
        </div>
      </div>

      {/* 8-Query SQL Workbench */}
      <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Database size={18} color="#38bdf8" />
          <h3 style={{ margin: 0, fontSize: '16px' }}>Production DuckDB SQL Workbench (All 8 Queries)</h3>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            <div>
              <strong style={{ color: '#f8fafc', fontSize: '15px', display: 'block' }}>{selectedQuery.title}</strong>
              <span style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 600 }}>{selectedQuery.pattern}</span>
            </div>
            <button onClick={copySql} style={{ background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied!' : 'Copy SQL'}
            </button>
          </div>
          <p style={{ color: '#34d399', fontSize: '13px', margin: '0 0 14px' }}>Audit Finding: {selectedQuery.insight}</p>
          <pre style={{ margin: 0, fontSize: '12px', color: '#a5f3fc', overflowX: 'auto', lineHeight: 1.55 }}>{selectedQuery.sql}</pre>
        </div>
      </div>

      {/* Live Transaction Warehouse Explorer */}
      <div style={{ background: '#111827', borderRadius: '12px', padding: '20px', border: '1px solid #1f2937' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Table size={18} color="#34d399" />
            <h3 style={{ margin: 0, fontSize: '16px' }}>Live `orders.csv` Transaction Explorer ({filteredRows.length} sampled rows)</h3>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} style={{ background: '#090d16', color: '#f8fafc', border: '1px solid #334155', borderRadius: '6px', padding: '6px 10px', fontSize: '12px' }}>
              <option value="ALL">All Zones</option>
              <option value="HSR Layout">HSR Layout</option>
              <option value="Indiranagar">Indiranagar</option>
              <option value="Koramangala">Koramangala</option>
              <option value="Whitefield">Whitefield</option>
              <option value="RR Nagar">RR Nagar</option>
              <option value="Jayanagar">Jayanagar</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ background: '#090d16', color: '#f8fafc', border: '1px solid #334155', borderRadius: '6px', padding: '6px 10px', fontSize: '12px' }}>
              <option value="ALL">All Statuses</option>
              <option value="delivered">delivered</option>
              <option value="cancelled_stockout">cancelled_stockout</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto', maxHeight: '340px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', position: 'sticky', top: 0, background: '#111827' }}>
                <th style={{ padding: '8px' }}>Order ID</th>
                <th style={{ padding: '8px' }}>Zone</th>
                <th style={{ padding: '8px' }}>Status</th>
                <th style={{ padding: '8px' }}>Basket (Rs)</th>
                <th style={{ padding: '8px' }}>Margin (Rs)</th>
                <th style={{ padding: '8px' }}>Promo (Rs)</th>
                <th style={{ padding: '8px' }}>SLA (Mins)</th>
                <th style={{ padding: '8px' }}>Order CM1</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.slice(0, 40).map((r) => (
                <tr key={r.order_id} style={{ borderBottom: '1px solid #1f2937' }}>
                  <td style={{ padding: '8px', fontFamily: 'monospace', color: '#38bdf8' }}>{r.order_id}</td>
                  <td style={{ padding: '8px', fontWeight: 600 }}>{r.zone}</td>
                  <td style={{ padding: '8px', color: r.order_status === 'delivered' ? '#34d399' : '#f87171' }}>{r.order_status}</td>
                  <td style={{ padding: '8px' }}>Rs {r.basket_value}</td>
                  <td style={{ padding: '8px' }}>Rs {r.product_margin}</td>
                  <td style={{ padding: '8px', color: r.discount_amount > 25 ? '#fbbf24' : '#cbd5e1' }}>-Rs {r.discount_amount}</td>
                  <td style={{ padding: '8px', color: r.delivery_time_mins > 15 ? '#f87171' : '#cbd5e1' }}>{r.delivery_time_mins}m</td>
                  <td style={{ padding: '8px', fontWeight: 700, color: r.net_cm1 < 0 ? '#f87171' : '#34d399' }}>
                    {r.order_status === 'delivered' ? `Rs ${r.net_cm1}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
