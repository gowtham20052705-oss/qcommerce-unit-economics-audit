WITH hourly_sla AS (
    SELECT
        s.zone,
        EXTRACT(HOUR FROM CAST(o.order_timestamp AS TIMESTAMP)) AS order_hour,
        COUNT(*) AS delivered_orders,
        ROUND(AVG(o.delivery_time_mins), 1) AS avg_delivery_mins,
        ROUND(100.0 * COUNT(*) FILTER (WHERE o.delivery_time_mins > 12.0) / COUNT(*), 1) AS sla_breach_pct
    FROM orders o
    JOIN dark_stores s ON o.store_id = s.store_id
    WHERE o.order_status = 'delivered'
    GROUP BY s.zone, order_hour
),
ranked_hours AS (
    SELECT
        *,
        DENSE_RANK() OVER (PARTITION BY zone ORDER BY sla_breach_pct DESC, avg_delivery_mins DESC) AS worst_hour_rank
    FROM hourly_sla
)
SELECT
    zone,
    worst_hour_rank,
    order_hour,
    delivered_orders,
    avg_delivery_mins,
    sla_breach_pct
FROM ranked_hours
WHERE worst_hour_rank <= 3
ORDER BY zone, worst_hour_rank;
