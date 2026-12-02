# Quick-Commerce Unit Economics & SLA Leakage Audit (SQL + Python + AI)

End-to-end analytics audit and interactive profit simulator built on a 50,000-order Bengaluru quick-commerce dataset across 6 dark stores (Koramangala, HSR Layout, Indiranagar, Whitefield, RR Nagar, Jayanagar).

## Key Findings
- **HSR Layout Volume Trap:** #1 in orders (12,257) yet the only loss-making store (-Rs 1,55,931 net profit; Rs 8.33 CM1/order vs Rs 39-45 elsewhere) due to a 15.7% stockout rate (Rs 5.67L lost GMV) and heavy small-basket promos.
- **Promo Cannibalization (<Rs 300 Baskets):** HSR loses -Rs 73,498 across <Rs 199 (75.5% loss-making) and Rs 199-299 (56.5% loss-making) carts.
- **Margin Compression:** Monthly GMV grew 7.8x while CM1/order fell 19% (Rs 40.87 -> Rs 33.23).
- **15-Minute SLA Cliff:** 1-2 star reviews jump from 6.0% (10-15 mins) to 25.6% (15-20 mins) and 55.5% (>20 mins).

## Quickstart
1. pip install -r requirements.txt
2. py generate_data.py
3. py run_audit.py
4. py ai_briefer.py
