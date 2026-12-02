-- 01_store_unit_economics.sql
-- Pattern: CTEs + conditional aggregation (FILTER) + unit-economics P&L per dark store

WITH order_agg AS (
    -- Step 1: collapse 50,000 order rows into one row per store
    SELECT
        store_id,
        COUNT(*)                                                         AS total_orders,
        COUNT(*) FILTER (WHERE order_status = 'delivered')               AS delivered_orders,
        COUNT(*) FILTER (WHERE order_status = 'cancelled_stockout')      AS stockout_orders,
        SUM(basket_value) FILTER (WHERE order_status = 'delivered')      AS gross_gmv,
        SUM(basket_value - discount_amount + delivery_fee_collected)
            FILTER (WHERE order_status = 'delivered')                    AS net_revenue,
        SUM(product_margin + delivery_fee_collected - discount_amount)
            FILTER (WHERE order_status = 'delivered')                    AS margin_before_rider,
        SUM(basket_value) FILTER (WHERE order_status = 'cancelled_stockout') AS stockout_gmv_lost
    FROM orders
    GROUP BY store_id
),
months_in_data AS (
    -- Step 2: how many months of fixed cost to charge (Jan-Oct = 10)
    SELECT COUNT(DISTINCT DATE_TRUNC('month', order_timestamp)) AS n_months
    FROM orders
),
store_pnl AS (
    -- Step 3: bring in store costs and compute CM1
    SELECT
        s.store_id,
        s.zone,
        a.total_orders,
        a.delivered_orders,
        ROUND(100.0 * a.stockout_orders / a.total_orders, 1)             AS stockout_pct,
        a.gross_gmv,
        a.net_revenue,
        a.delivered_orders * s.rider_cost_per_order                      AS rider_cost,
        a.margin_before_rider - a.delivered_orders * s.rider_cost_per_order AS cm1,
        s.monthly_fixed_cost * m.n_months                                AS fixed_cost,
        a.stockout_gmv_lost
    FROM order_agg a
    JOIN dark_stores s ON s.store_id = a.store_id
    CROSS JOIN months_in_data m
)
-- Step 4: final presentation layer
SELECT
    store_id,
    zone,
    total_orders,
    delivered_orders,
    stockout_pct,
    ROUND(gross_gmv)                         AS gross_gmv,
    ROUND(net_revenue)                       AS net_revenue,
    ROUND(rider_cost)                        AS rider_cost,
    ROUND(cm1)                               AS cm1,
    ROUND(cm1 / delivered_orders, 2)         AS cm1_per_delivered_order,
    fixed_cost,
    ROUND(cm1 - fixed_cost)                  AS store_net_profit,
    ROUND(stockout_gmv_lost)                 AS stockout_gmv_lost
FROM store_pnl
ORDER BY total_orders DESC;
