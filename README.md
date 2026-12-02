# Quick-Commerce Unit Economics & SLA Leakage Audit (DuckDB SQL + Python + AI + React)

An end-to-end diagnostic analytics pipeline and interactive executive BI dashboard auditing **50,000 orders (`₹1.63 Cr` GMV)** across 6 Bengaluru dark stores (`Koramangala`, `HSR Layout`, `Indiranagar`, `Whitefield`, `RR Nagar`, `Jayanagar`).

## Executive Findings
1. **The HSR Layout Volume Trap:** HSR Layout leads in total volume (`12,257` orders) yet is the **sole loss-making store (`-₹1,55,931` net profit)** with `₹8.33` CM1/order vs. `₹39–₹45` across peer stores—driven by a `15.7%` stockout rate (`₹5.67L` lost GMV) and un-gated small-basket discounting.
2. **Promo Cannibalization (`<₹300` Baskets):** HSR Layout burns `-₹73,498` across `<₹199` (`75.5%` loss-making) and `₹199–₹299` (`56.5%` loss-making) carts due to flat promos averaging `₹25.5–₹38.7`, whereas identical basket tiers in peer stores generate `+₹17` to `+₹33` CM1/order.
3. **Top-Line Growth Masks Margin Compression:** Monthly GMV grew `7.8x` (Jan–Oct 2026), while CM1 per order fell `19%` (`₹40.87` → `₹33.23`).
4. **The 15-Minute SLA & Cohort Retention Cliff:** Severe bad reviews (`1–2 stars`) jump from `6.0%` (`10–15 mins`) to `25.6%` (`15–20 mins`) and `55.5%` (`>20 mins`). Customers whose first order breaches `12 mins` suffer a permanent **-9.0 percentage-point drop in Month-1 retention** (`39.0%` vs `48.0%`).
5. **Pareto Concentration & Channel LTV:** Top 30% of users (Deciles 1–3) drive `75.1%` of total CM1 while Decile 10 drains `-₹39,578`. `Referral` users deliver `₹209.82` LTV CM1 (`76.6%` repeat) vs. `Instagram_Ad` at `₹70.64` (`41.2%` repeat).

## Architecture
- `generate_data.py` — Synthesizes a 3-table relational schema (`dark_stores`, `customers`, `orders`).
- `queries/` — 8 production DuckDB SQL scripts (`CTEs`, `FILTER`, `LAG`, `CASE WHEN`, `FIRST() OVER` cohort matrix, `DENSE_RANK`, `NTILE(10)`, `LEFT JOIN` funnels).
- `run_audit.py` — Executes all 8 SQL scripts via DuckDB.
- `ai_briefer.py` — Generates an executive VP Operations brief via `google-genai` (with deterministic offline fallback).
- `web_dashboard/` — 3-tab React + Recharts BI application deployed on Vercel featuring a live Dark Store Slicer, Cohort Retention Heatmap, Pareto Curve, 8-Query SQL Explorer, and HSR Turnaround Simulator.
