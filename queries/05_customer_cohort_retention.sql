WITH first_orders AS (
    SELECT
        o.user_id,
        DATE_TRUNC('month', MIN(CAST(o.order_timestamp AS TIMESTAMP))) AS cohort_month,
        FIRST(o.delivery_time_mins ORDER BY CAST(o.order_timestamp AS TIMESTAMP)) AS first_delivery_mins
    FROM orders o
    WHERE o.order_status = 'delivered'
    GROUP BY o.user_id
),
cohort_tagged AS (
    SELECT
        user_id,
        cohort_month,
        CASE WHEN first_delivery_mins > 12.0 THEN 'Breached (>12m)' ELSE 'On-Time (<=12m)' END AS first_order_sla
    FROM first_orders
),
user_activity AS (
    SELECT DISTINCT
        c.first_order_sla,
        c.user_id,
        DATEDIFF('month', c.cohort_month, DATE_TRUNC('month', CAST(o.order_timestamp AS TIMESTAMP))) AS month_number
    FROM cohort_tagged c
    JOIN orders o ON c.user_id = o.user_id
    WHERE o.order_status = 'delivered'
      AND c.cohort_month <= DATE '2026-07-01'
)
SELECT
    first_order_sla,
    COUNT(DISTINCT CASE WHEN month_number = 0 THEN user_id END) AS m0_users,
    ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_number = 1 THEN user_id END)
        / NULLIF(COUNT(DISTINCT CASE WHEN month_number = 0 THEN user_id END), 0), 1) AS m1_retention_pct,
    ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_number = 2 THEN user_id END)
        / NULLIF(COUNT(DISTINCT CASE WHEN month_number = 0 THEN user_id END), 0), 1) AS m2_retention_pct,
    ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_number = 3 THEN user_id END)
        / NULLIF(COUNT(DISTINCT CASE WHEN month_number = 0 THEN user_id END), 0), 1) AS m3_retention_pct
FROM user_activity
GROUP BY first_order_sla
ORDER BY first_order_sla DESC;
