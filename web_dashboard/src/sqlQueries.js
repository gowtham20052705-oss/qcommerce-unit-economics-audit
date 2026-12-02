export const ALL_QUERIES = [
  {
    id: '01',
    title: '01_store_unit_economics.sql — Dark Store P&L & CM1',
    pattern: 'CTEs + Conditional Aggregation (FILTER) + Unit Economics',
    insight: 'HSR Layout leads in orders (12,257) yet is the sole loss-maker (-Rs 1,55,931 net profit) due to Rs 8.33 CM1/order and 15.7% stockout cancellations.',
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
    insight: 'GMV scaled 7.8x (Rs 3.62L to Rs 28.41L/mo), while CM1/order eroded 19% (Rs 40.87 -> Rs 33.23) due to promo-heavy customer acquisition.',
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
    insight: 'HSR loses -Rs 73,498 on <Rs 300 carts because flat promos average Rs 25.5-38.7 vs Rs 5-8 in profitable stores.',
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
    insight: 'Users whose first order breaches 12 mins drop from 48.0% to 39.0% M1 retention (-9.0 pp permanent retention cliff).',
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
