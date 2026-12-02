WITH user_pnl AS (
    SELECT
        o.user_id,
        COUNT(*) AS delivered_orders,
        ROUND(SUM(o.product_margin + o.delivery_fee_collected - o.discount_amount - s.rider_cost_per_order), 2) AS user_cm1
    FROM orders o
    JOIN dark_stores s ON o.store_id = s.store_id
    WHERE o.order_status = 'delivered'
    GROUP BY o.user_id
),
ranked_users AS (
    SELECT
        user_id,
        delivered_orders,
        user_cm1,
        NTILE(10) OVER (ORDER BY user_cm1 DESC) AS profit_decile,
        SUM(user_cm1) OVER (ORDER BY user_cm1 DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
            / NULLIF(SUM(user_cm1) OVER (), 0) AS cumulative_cm1_share
    FROM user_pnl
)
SELECT
    profit_decile,
    COUNT(*) AS users_in_decile,
    ROUND(AVG(delivered_orders), 1) AS avg_orders,
    ROUND(SUM(user_cm1), 0) AS decile_total_cm1,
    ROUND(AVG(user_cm1), 2) AS avg_cm1_per_user,
    ROUND(100.0 * MAX(cumulative_cm1_share), 1) AS cumulative_cm1_pct
FROM ranked_users
GROUP BY profit_decile
ORDER BY profit_decile;
