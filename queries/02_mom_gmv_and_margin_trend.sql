-- 02_mom_gmv_and_margin_trend.sql
-- Pattern: DATE_TRUNC + LAG() window function (month-over-month growth)

WITH monthly AS (
    -- Step 1: one row per month, delivered orders only
    SELECT
        DATE_TRUNC('month', o.order_timestamp)::DATE AS month,
        COUNT(*)                                     AS delivered_orders,
        SUM(o.basket_value)                          AS gmv,
        SUM(o.product_margin + o.delivery_fee_collected
            - o.discount_amount - s.rider_cost_per_order) AS cm1
    FROM orders o
    JOIN dark_stores s ON s.store_id = o.store_id
    WHERE o.order_status = 'delivered'
    GROUP BY 1
)
-- Step 2: compare each month with the previous one using LAG()
SELECT
    month,
    delivered_orders,
    ROUND(gmv)                                                        AS gmv,
    ROUND(cm1)                                                        AS cm1,
    ROUND(cm1 / delivered_orders, 2)                                  AS cm1_per_order,
    ROUND(100.0 * cm1 / gmv, 2)                                       AS cm1_pct_of_gmv,
    ROUND(100.0 * (gmv - LAG(gmv) OVER (ORDER BY month))
          / LAG(gmv) OVER (ORDER BY month), 1)                        AS gmv_mom_pct,
    ROUND(100.0 * (cm1 - LAG(cm1) OVER (ORDER BY month))
          / LAG(cm1) OVER (ORDER BY month), 1)                        AS cm1_mom_pct
FROM monthly
ORDER BY month;
