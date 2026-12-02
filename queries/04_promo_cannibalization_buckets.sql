-- 04_promo_cannibalization_buckets.sql
-- Pattern: profitability matrix (basket tier x store group)
-- Order-level CM1 = product_margin + delivery_fee - discount - rider_cost

WITH order_cm AS (
    SELECT
        CASE WHEN o.store_id = 102 THEN 'HSR Layout' ELSE 'Other 5 stores' END AS store_group,
        CASE
            WHEN o.basket_value < 199 THEN '1. <Rs199'
            WHEN o.basket_value < 300 THEN '2. Rs199-299'
            WHEN o.basket_value < 500 THEN '3. Rs300-499'
            ELSE                           '4. Rs500+'
        END AS basket_tier,
        o.basket_value,
        o.discount_amount,
        o.product_margin + o.delivery_fee_collected
            - o.discount_amount - s.rider_cost_per_order AS cm1
    FROM orders o
    JOIN dark_stores s ON s.store_id = o.store_id
    WHERE o.order_status = 'delivered'
)
SELECT
    basket_tier,
    store_group,
    COUNT(*)                                              AS delivered_orders,
    ROUND(AVG(basket_value))                              AS avg_basket,
    ROUND(AVG(discount_amount), 1)                        AS avg_discount,
    ROUND(AVG(cm1), 2)                                    AS avg_cm1_per_order,
    ROUND(SUM(cm1))                                       AS total_cm1,
    ROUND(100.0 * COUNT(*) FILTER (WHERE cm1 < 0)
          / COUNT(*), 1)                                  AS pct_orders_loss_making
FROM order_cm
GROUP BY basket_tier, store_group
ORDER BY basket_tier, store_group;
