import React, { useState } from 'react';
import { Sliders, FlaskConical, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function SimulatorAndAB() {
  // Operational Simulator State
  const [freeDelivMin, setFreeDelivMin] = useState(199);
  const [promoCap, setPromoCap] = useState(50);
  const [targetStockout, setTargetStockout] = useState(15.7);
  const [flexRiders, setFlexRiders] = useState(0);

  // A/B Test Power & Sample Size State
  const [baselineConv, setBaselineConv] = useState(14.5);
  const [mdePct, setMdePct] = useState(1.2);
  const [powerLevel, setPowerLevel] = useState(80);
  const [dailyUsers, setDailyUsers] = useState(1850);

  // Turnaround Math
  const promoSavings = (50 - promoCap) * 1470 + (freeDelivMin > 199 ? ((freeDelivMin - 199) / 100) * 48500 : 0);
  const recoveredOrders = Math.round(((15.7 - targetStockout) / 100) * 12257);
  const stockoutRecovery = recoveredOrders * 34;
  const retentionLiftProfit = flexRiders * 9200 - flexRiders * 4500;
  const totalLift = Math.round(promoSavings + stockoutRecovery + retentionLiftProfit);
  const projectedNetProfit = -155931 + totalLift;
  const annualizedImpact = Math.round((totalLift / 10) * 12);

  // Two-Proportion Z-Test Sample Size Formula (alpha = 0.05 two-tailed)
  const p1 = baselineConv / 100;
  const p2 = (baselineConv + mdePct) / 100;
  const zAlpha = 1.96;
  const zBeta = powerLevel === 90 ? 1.28 : 0.84;
  const pooledVar = p1 * (1 - p1) + p2 * (1 - p2);
  const samplePerVariant = Math.ceil((Math.pow(zAlpha + zBeta, 2) * pooledVar) / Math.pow(p2 - p1, 2));
  const totalSample = samplePerVariant * 2;
  const estimatedDays = Math.max(1, Math.ceil(totalSample / dailyUsers));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Part 1: HSR Turnaround Simulator */}
      <div style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)', border: '1px solid #38bdf8', borderRadius: '14px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders size={20} color="#38bdf8" />
              <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>HSR Layout P&L Turnaround Simulator</h2>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
              Model margin recovery across promo gating, dark-store safety stock, and evening peak rider allocation
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ background: projectedNetProfit >= 0 ? '#064e3b' : '#7f1d1d', border: `1px solid ${projectedNetProfit >= 0 ? '#10b981' : '#f87171'}`, padding: '10px 16px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#cbd5e1' }}>10-Month Store Net Profit</div>
              <strong style={{ fontSize: '20px', color: projectedNetProfit >= 0 ? '#34d399' : '#fca5a5' }}>
                {projectedNetProfit >= 0 ? `+Rs ${projectedNetProfit.toLocaleString('en-IN')}` : `-Rs ${Math.abs(projectedNetProfit).toLocaleString('en-IN')}`}
              </strong>
            </div>
            <div style={{ background: '#1e293b', border: '1px solid #334155', padding: '10px 16px', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Annualized Profit Delta</div>
              <strong style={{ fontSize: '20px', color: '#38bdf8' }}>+Rs {annualizedImpact.toLocaleString('en-IN')}/yr</strong>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px', marginBottom: '18px' }}>
          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span>Free Delivery Minimum</span>
              <strong style={{ color: '#38bdf8' }}>Rs {freeDelivMin}</strong>
            </label>
            <input type="range" min="199" max="349" step="50" value={freeDelivMin} onChange={(e) => setFreeDelivMin(Number(e.target.value))} style={{ width: '100%' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Baseline: Rs 199 (Target: Rs 299)</div>
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span>Sub-Rs 300 Promo Cap</span>
              <strong style={{ color: '#38bdf8' }}>Rs {promoCap}</strong>
            </label>
            <input type="range" min="0" max="50" step="10" value={promoCap} onChange={(e) => setPromoCap(Number(e.target.value))} style={{ width: '100%' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Baseline: Rs 50 (Target: Rs 10–20)</div>
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span>Stockout Cancellation %</span>
              <strong style={{ color: '#38bdf8' }}>{targetStockout.toFixed(1)}%</strong>
            </label>
            <input type="range" min="3.0" max="15.7" step="0.7" value={targetStockout} onChange={(e) => setTargetStockout(Number(e.target.value))} style={{ width: '100%' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Baseline: 15.7% (Peer norm: 3.0%)</div>
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span>Peak Flex Riders Added</span>
              <strong style={{ color: '#38bdf8' }}>+{flexRiders} riders</strong>
            </label>
            <input type="range" min="0" max="4" step="1" value={flexRiders} onChange={(e) => setFlexRiders(Number(e.target.value))} style={{ width: '100%' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>7–10 PM rush SLA retention lift</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { setFreeDelivMin(299); setPromoCap(10); setTargetStockout(3.0); setFlexRiders(2); }}
            style={{ background: '#38bdf8', color: '#090d16', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
          >
            Apply Recommended VP Turnaround Preset
          </button>
          <button
            onClick={() => { setFreeDelivMin(199); setPromoCap(50); setTargetStockout(15.7); setFlexRiders(0); }}
            style={{ background: '#1f2937', color: '#cbd5e1', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >
            Reset to Current Baseline (-Rs 1.56L)
          </button>
        </div>
      </div>

      {/* Part 2: Statistical A/B Test Power & Sample Size Calculator */}
      <div style={{ background: '#111827', borderRadius: '14px', padding: '24px', border: '1px solid #1f2937' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlaskConical size={20} color="#a78bfa" />
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>HSR Pricing A/B Experiment Sample Size & Power Calculator</h2>
          </div>
          <span style={{ background: '#a78bfa20', color: '#a78bfa', border: '1px solid #a78bfa40', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
            TWO-SAMPLE Z-TEST (α = 0.05)
          </span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 18px' }}>
          Before rolling out a Rs 299 free-delivery threshold across HSR Layout, calculate exact sample size and experiment duration to detect conversion shifts without peeking bias.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Baseline Cart Conversion</span>
              <strong style={{ color: '#a78bfa' }}>{baselineConv.toFixed(1)}%</strong>
            </label>
            <input type="range" min="8" max="25" step="0.5" value={baselineConv} onChange={(e) => setBaselineConv(Number(e.target.value))} style={{ width: '100%' }} />
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Min Detectable Effect (MDE)</span>
              <strong style={{ color: '#a78bfa' }}>±{mdePct.toFixed(1)} pp</strong>
            </label>
            <input type="range" min="0.5" max="3.0" step="0.1" value={mdePct} onChange={(e) => setMdePct(Number(e.target.value))} style={{ width: '100%' }} />
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Statistical Power (1 - β)</span>
              <strong style={{ color: '#a78bfa' }}>{powerLevel}%</strong>
            </label>
            <select value={powerLevel} onChange={(e) => setPowerLevel(Number(e.target.value))} style={{ width: '100%', background: '#111827', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '6px' }}>
              <option value={80}>80% Standard Industry Power</option>
              <option value={90}>90% High-Sensitivity Power</option>
            </select>
          </div>

          <div style={{ background: '#090d16', padding: '14px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>HSR Daily Active Sessions</span>
              <strong style={{ color: '#a78bfa' }}>{dailyUsers.toLocaleString('en-IN')}/day</strong>
            </label>
            <input type="range" min="800" max="4000" step="150" value={dailyUsers} onChange={(e) => setDailyUsers(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div style={{ background: '#090d16', padding: '16px', borderRadius: '10px', borderLeft: '3px solid #a78bfa' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Required Sample / Variant</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>{samplePerVariant.toLocaleString('en-IN')} users</div>
          </div>
          <div style={{ background: '#090d16', padding: '16px', borderRadius: '10px', borderLeft: '3px solid #38bdf8' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total 50/50 Experiment Traffic</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>{totalSample.toLocaleString('en-IN')} users</div>
          </div>
          <div style={{ background: '#090d16', padding: '16px', borderRadius: '10px', borderLeft: '3px solid #34d399' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Minimum Test Runtime</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>{estimatedDays} Days ({Math.ceil(estimatedDays / 7)} wk cycles)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
