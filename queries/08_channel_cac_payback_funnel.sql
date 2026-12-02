WITH user_orders AS (
    SELECT
        c.acquisition_channel,
        c.user_id,
        COUNT(o.order_id) FILTER (WHERE o.order_status = 'delivered') AS delivered_orders,
        COALESCE(SUM(o.basket_value) FILTER (WHERE o.order_status = 'delivered'), 0) AS total_gmv,
        COALESCE(SUM(o.product_margin + o.delivery_fee_collected - o.discount_amount - s.rider_cost_per_order)
            FILTER (WHERE o.order_status = 'delivered'), 0) AS lifetime_cm1
    FROM customers c
    LEFT JOIN orders o ON c.user_id = o.user_id
    LEFT JOIN dark_stores s ON o.store_id = s.store_id
    GROUP BY c.acquisition_channel, c.user_id
)
SELECT
    acquisition_channel,
    COUNT(*) AS acquired_users,
    COUNT(*) FILTER (WHERE delivered_orders >= 1) AS activated_users,
    ROUND(100.0 * COUNT(*) FILTER (WHERE delivered_orders >= 2) / NULLIF(COUNT(*) FILTER (WHERE delivered_orders >= 1), 0), 1) AS repeat_buyer_pct,
    ROUND(AVG(delivered_orders), 2) AS avg_orders_per_user,
    ROUND(AVG(lifetime_cm1), 2) AS avg_ltv_cm1_per_user,
    ROUND(SUM(lifetime_cm1), 0) AS channel_total_cm1
FROM user_orders
GROUP BY acquisition_channel
ORDER BY channel_total_cm1 DESC;
