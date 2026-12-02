-- 03_sla_breach_rating_impact.sql
-- Pattern: CASE WHEN bucketing + conditional aggregation

WITH bucketed AS (
    -- Step 1: label every delivered order with its speed bucket
    SELECT
        CASE
            WHEN delivery_time_mins <= 10 THEN '1. <=10 mins (Fast)'
            WHEN delivery_time_mins <= 15 THEN '2. 10-15 mins (On-Time)'
            WHEN delivery_time_mins <= 20 THEN '3. 15-20 mins (Late)'
            ELSE                               '4. >20 mins (Severe Breach)'
        END AS sla_bucket,
        rating
    FROM orders
    WHERE order_status = 'delivered'
)
-- Step 2: summarise each bucket
SELECT
    sla_bucket,
    COUNT(*)                                                   AS delivered_orders,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1)         AS pct_of_orders,
    ROUND(AVG(rating), 2)                                      AS avg_rating,
    ROUND(100.0 * COUNT(*) FILTER (WHERE rating <= 2)
          / COUNT(rating), 1)                                  AS pct_1_to_2_star
FROM bucketed
GROUP BY sla_bucket
ORDER BY sla_bucket;
