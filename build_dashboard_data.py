import json
import duckdb

con = duckdb.connect()
con.execute("CREATE VIEW dark_stores AS SELECT * FROM 'data/dark_stores.csv'")
con.execute("CREATE VIEW customers AS SELECT * FROM 'data/customers.csv'")
con.execute("CREATE VIEW orders AS SELECT * FROM 'data/orders.csv'")

# 1. Store P&L + Waterfall Breakdown
stores_df = con.execute("""
WITH agg AS (
  SELECT store_id,
    COUNT(*) AS total_orders,
    COUNT(*) FILTER (WHERE order_status = 'delivered') AS delivered_orders,
    ROUND(100.0 * COUNT(*) FILTER (WHERE order_status = 'cancelled_stockout') / COUNT(*), 1) AS stockout_pct,
    ROUND(SUM(basket_value) FILTER (WHERE order_status = 'delivered'), 0) AS gmv,
    ROUND(SUM(product_margin) FILTER (WHERE order_status = 'delivered'), 0) AS product_margin,
    ROUND(SUM(delivery_fee_collected) FILTER (WHERE order_status = 'delivered'), 0) AS delivery_fees,
    ROUND(SUM(discount_amount) FILTER (WHERE order_status = 'delivered'), 0) AS discounts,
    ROUND(SUM(basket_value) FILTER (WHERE order_status = 'cancelled_stockout'), 0) AS lost_gmv
  FROM orders GROUP BY store_id
)
SELECT s.store_id, s.zone, a.total_orders, a.delivered_orders, a.stockout_pct, a.gmv,
  a.product_margin, a.delivery_fees, a.discounts,
  ROUND(a.delivered_orders * s.rider_cost_per_order, 0) AS rider_costs,
  ROUND(s.monthly_fixed_cost * 10, 0) AS fixed_costs,
  ROUND((a.product_margin + a.delivery_fees - a.discounts - a.delivered_orders * s.rider_cost_per_order) / a.delivered_orders, 2) AS cm1_per_order,
  ROUND(a.product_margin + a.delivery_fees - a.discounts - a.delivered_orders * s.rider_cost_per_order - s.monthly_fixed_cost * 10, 0) AS net_profit,
  a.lost_gmv
FROM dark_stores s JOIN agg a USING (store_id)
ORDER BY net_profit ASC
""").df()

# 2. MoM Growth vs Margin Compression
mom_df = con.execute("""
SELECT EXTRACT(MONTH FROM CAST(order_timestamp AS TIMESTAMP)) AS m_num,
  STRFTIME(DATE_TRUNC('month', CAST(order_timestamp AS TIMESTAMP)), '%b') AS month,
  ROUND(SUM(basket_value) / 100000.0, 2) AS gmv_lakhs,
  ROUND(AVG(product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order), 2) AS cm1_per_order
FROM orders JOIN dark_stores USING (store_id)
WHERE order_status = 'delivered'
GROUP BY 1, 2 ORDER BY 1
""").df()

# 3. SLA Buckets
sla_df = con.execute("""
SELECT CASE
    WHEN delivery_time_mins <= 10 THEN '<=10m (Fast)'
    WHEN delivery_time_mins <= 15 THEN '10-15m (On-Time)'
    WHEN delivery_time_mins <= 20 THEN '15-20m (Late)'
    ELSE '>20m (Severe)' END AS bucket,
  ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share,
  ROUND(AVG(rating), 2) AS avg_rating,
  ROUND(100.0 * COUNT(*) FILTER (WHERE rating <= 2) / COUNT(*), 1) AS bad_review_pct
FROM orders WHERE order_status = 'delivered'
GROUP BY 1 ORDER BY MIN(delivery_time_mins)
""").df()

# 4. Promo Cannibalization
promo_df = con.execute("""
WITH tiered AS (
  SELECT CASE WHEN basket_value < 199 THEN '< Rs 199' WHEN basket_value < 300 THEN 'Rs 199-299'
              WHEN basket_value < 500 THEN 'Rs 300-499' ELSE 'Rs 500+' END AS tier,
    CASE WHEN basket_value < 199 THEN 1 WHEN basket_value < 300 THEN 2 WHEN basket_value < 500 THEN 3 ELSE 4 END AS t_ord,
    store_id, discount_amount,
    (product_margin + delivery_fee_collected - discount_amount - rider_cost_per_order) AS cm1
  FROM orders JOIN dark_stores USING (store_id) WHERE order_status = 'delivered'
)
SELECT tier,
  ROUND(AVG(discount_amount) FILTER (WHERE store_id = 102), 1) AS hsr_avg_disc,
  ROUND(AVG(cm1) FILTER (WHERE store_id = 102), 2) AS hsr_cm1,
  ROUND(AVG(cm1) FILTER (WHERE store_id != 102), 2) AS peer_cm1,
  ROUND(100.0 * COUNT(*) FILTER (WHERE store_id = 102 AND cm1 < 0) / NULLIF(COUNT(*) FILTER (WHERE store_id = 102), 0), 1) AS hsr_loss_pct
FROM tiered GROUP BY 1, t_ord ORDER BY t_ord
""").df()

# 5. Cohort Retention
cohort_df = con.execute(open('queries/05_customer_cohort_retention.sql', encoding='utf-8').read()).df()

# 6. 24x6 Peak-Hour Heatmap
heatmap_df = con.execute("""
SELECT s.zone,
  CAST(EXTRACT(HOUR FROM CAST(o.order_timestamp AS TIMESTAMP)) AS INT) AS hr,
  COUNT(*) AS orders,
  ROUND(100.0 * COUNT(*) FILTER (WHERE o.delivery_time_mins > 12) / COUNT(*), 1) AS breach_pct
FROM orders o JOIN dark_stores s USING (store_id)
WHERE o.order_status = 'delivered'
GROUP BY 1, 2 ORDER BY 1, 2
""").df()

# 7. Pareto Deciles
pareto_df = con.execute(open('queries/07_customer_pareto_concentration.sql', encoding='utf-8').read()).df()

# 8. Channel LTV
channel_df = con.execute(open('queries/08_channel_cac_payback_funnel.sql', encoding='utf-8').read()).df()

# 9. Real Sample Transactions for Live Warehouse Explorer
sample_df = con.execute("""
SELECT o.order_id, s.zone, o.order_timestamp, o.order_status,
  ROUND(o.basket_value, 0) AS basket_value,
  ROUND(o.product_margin, 1) AS product_margin,
  ROUND(o.discount_amount, 1) AS discount_amount,
  ROUND(o.delivery_time_mins, 1) AS delivery_time_mins,
  o.rating,
  CASE WHEN o.order_status = 'delivered'
    THEN ROUND(o.product_margin + o.delivery_fee_collected - o.discount_amount - s.rider_cost_per_order, 1)
    ELSE 0 END AS net_cm1
FROM orders o JOIN dark_stores s USING (store_id)
USING SAMPLE 120 ROWS (reservoir, 42)
""").df()

payload = {
    "stores": stores_df.to_dict(orient="records"),
    "mom": mom_df.to_dict(orient="records"),
    "sla": sla_df.to_dict(orient="records"),
    "promo": promo_df.to_dict(orient="records"),
    "cohorts": cohort_df.to_dict(orient="records"),
    "heatmap": heatmap_df.to_dict(orient="records"),
    "pareto": pareto_df.to_dict(orient="records"),
    "channels": channel_df.to_dict(orient="records"),
    "sampleOrders": sample_df.astype(object).where(sample_df.notnull(), None).to_dict(orient="records"),
}

with open("web_dashboard/src/data/auditData.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, indent=2, default=str)

print("SUCCESS: Exported live DuckDB warehouse metrics + 120 sample rows to web_dashboard/src/data/auditData.json")
