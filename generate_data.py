"""
generate_data.py
Builds 3 related CSVs in ./data/ : dark_stores.csv, customers.csv, orders.csv
Run from the project folder:  python generate_data.py

Hidden leaks baked in (your SQL queries must discover these):
  1. HSR Layout (102): flat Rs50 promo on baskets < Rs250 + free delivery above Rs199 + 16% stockouts
  2. 15-minute retention cliff: first delivery > 15 mins -> repeat probability is halved
  3. Evening peak (7-10 PM): delivery time +45% in HSR Layout and Whitefield
  4. Instagram_Ad: lots of signups, extra discounts, weak repeat behaviour
"""
import os

import numpy as np
import pandas as pd

rng = np.random.default_rng(42)  # fixed seed -> same data every run

N_CUSTOMERS = 12_000
N_ORDERS = 50_000
START = pd.Timestamp("2026-01-01")
N_DAYS = 304  # Jan 1 -> Oct 31, 2026 (inclusive)

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data")
os.makedirs(DATA, exist_ok=True)

# ---------------------------------------------------------------- dark_stores
# NOTE: fixed costs are scaled down to match our 50k-order synthetic sample.
stores = pd.DataFrame(
    {
        "store_id": [101, 102, 103, 104, 105, 106],
        "zone": ["Koramangala", "HSR Layout", "Indiranagar", "Whitefield", "RR Nagar", "Jayanagar"],
        "monthly_fixed_cost": [28000, 24000, 28000, 19000, 17000, 15000],
        "rider_cost_per_order": [35, 35, 35, 40, 34, 34],
        "target_sla_mins": 12,
    }
)
stores.to_csv(os.path.join(DATA, "dark_stores.csv"), index=False)
STORE_IDS = stores["store_id"].to_numpy()

# ------------------------------------------------------------ helper functions
HOUR_W = np.array(
    [1, 0.3, 0.1, 0.1, 0.1, 0.3,   # 00-05
     1, 2, 3, 3, 3, 4,             # 06-11
     5, 5, 4, 4, 4, 5,             # 12-17
     7, 10, 12, 12, 9, 4],         # 18-23  (19,20,21 = dinner peak)
    dtype=float,
)
HOUR_P = HOUR_W / HOUR_W.sum()


def random_times(day_offsets):
    """day offsets (0 = Jan 1) -> (timestamps, hours) with realistic hour-of-day mix."""
    n = len(day_offsets)
    hours = rng.choice(24, size=n, p=HOUR_P)
    minutes = rng.integers(0, 60, n)
    seconds = rng.integers(0, 60, n)
    ts = (
        START
        + pd.to_timedelta(day_offsets, unit="D")
        + pd.to_timedelta(hours, unit="h")
        + pd.to_timedelta(minutes, unit="m")
        + pd.to_timedelta(seconds, unit="s")
    )
    return ts.to_numpy(), hours


def sim_delivery(store_id, hour):
    """Delivery minutes. Leak: +45% at 19-21h in HSR (102) and Whitefield (104)."""
    n = len(store_id)
    t = rng.normal(10.5, 2.8, n)
    peak = np.isin(hour, [19, 20, 21])
    slow = np.isin(store_id, [102, 104])
    t = t * np.where(peak & slow, 1.45, np.where(peak, 1.10, 1.0))
    t = t + np.where(rng.random(n) < 0.05, rng.exponential(6, n), 0)  # random rider delays
    return np.round(np.clip(t, 5, 45), 1)


# ------------------------------------------------------------------ customers
user_id = np.arange(1, N_CUSTOMERS + 1)
home_store = rng.choice(STORE_IDS, size=N_CUSTOMERS, p=[0.19, 0.26, 0.19, 0.14, 0.12, 0.10])
channel = rng.choice(
    ["Organic", "Instagram_Ad", "Referral", "Search_Ad"], size=N_CUSTOMERS, p=[0.30, 0.32, 0.15, 0.23]
)

month_starts = pd.date_range("2026-01-01", periods=10, freq="MS")
month_start_day = (month_starts - START).days.to_numpy()
month_len = month_starts.days_in_month.to_numpy()
month_w = np.linspace(1.0, 2.2, 10)  # signups grow through the year
m = rng.choice(10, size=N_CUSTOMERS, p=month_w / month_w.sum())
signup_day = month_start_day[m] + rng.integers(0, month_len[m])

cac_mean = pd.Series(channel).map({"Organic": 20, "Instagram_Ad": 340, "Referral": 120, "Search_Ad": 260}).to_numpy()
cac_sd = pd.Series(channel).map({"Organic": 5, "Instagram_Ad": 60, "Referral": 20, "Search_Ad": 40}).to_numpy()
cac = np.round(np.clip(rng.normal(cac_mean, cac_sd), 0, None))

customers = pd.DataFrame(
    {
        "user_id": user_id,
        "home_store_id": home_store,
        "signup_date": (START + pd.to_timedelta(signup_day, unit="D")).strftime("%Y-%m-%d"),
        "acquisition_channel": channel,
        "cac_incurred": cac,
    }
)
customers.to_csv(os.path.join(DATA, "customers.csv"), index=False)

# ---------------------------------------------------------------- first orders
first_day = np.minimum(signup_day + rng.integers(0, 3, N_CUSTOMERS), N_DAYS - 1)
first_ts, first_hour = random_times(first_day)
first = pd.DataFrame(
    {
        "user_id": user_id,
        "store_id": home_store,
        "order_timestamp": first_ts,
        "hour": first_hour,
        "channel": channel,
        "is_first": True,
    }
)
first["delivery_time_mins"] = sim_delivery(home_store, first_hour)

# ------------------------------------------------ repeat orders (retention cliff)
remaining_days = (N_DAYS - 1) - first_day
breach15 = first["delivery_time_mins"].to_numpy() > 15  # slow first delivery

base_repeat = pd.Series(channel).map(
    {"Organic": 0.80, "Referral": 0.85, "Search_Ad": 0.65, "Instagram_Ad": 0.50}
).to_numpy()
repeat_prob = base_repeat * np.where(breach15, 0.5, 1.0)  # <-- the 50% cliff
is_repeater = (rng.random(N_CUSTOMERS) < repeat_prob) & (remaining_days >= 3)

freq = pd.Series(channel).map(
    {"Organic": 1.0, "Referral": 1.2, "Search_Ad": 0.8, "Instagram_Ad": 0.6}
).to_numpy()
weight = freq * (0.3 + remaining_days / 300) * is_repeater

n_repeat = N_ORDERS - N_CUSTOMERS  # exactly 38,000 repeat orders -> 50,000 total
counts = rng.multinomial(n_repeat, weight / weight.sum())

idx = np.repeat(np.arange(N_CUSTOMERS), counts)
rem = remaining_days[idx]
offs = np.floor(rem * rng.beta(1, 1.5, len(idx))).astype(int)
offs = np.clip(offs, 1, rem)
rep_day = first_day[idx] + offs
rep_ts, rep_hour = random_times(rep_day)
rep_store = np.where(rng.random(len(idx)) < 0.90, home_store[idx], rng.choice(STORE_IDS, len(idx)))
rep = pd.DataFrame(
    {
        "user_id": user_id[idx],
        "store_id": rep_store,
        "order_timestamp": rep_ts,
        "hour": rep_hour,
        "channel": channel[idx],
        "is_first": False,
    }
)
rep["delivery_time_mins"] = sim_delivery(rep_store, rep_hour)

# ------------------------------------------------------------- combine + status
df = pd.concat([first, rep], ignore_index=True)
n = len(df)
store_arr = df["store_id"].to_numpy()
is_first = df["is_first"].to_numpy()
month_idx = df["order_timestamp"].dt.month.to_numpy() - 1  # 0..9

TARGET_STOCKOUT = {101: 0.03, 102: 0.16, 103: 0.03, 104: 0.04, 105: 0.03, 106: 0.03}
first_share = df.groupby("store_id")["is_first"].mean()
p_so_map = {s: TARGET_STOCKOUT[s] / (1 - first_share[s]) for s in STORE_IDS}  # first orders never stock out
p_so = df["store_id"].map(p_so_map).to_numpy()

r = rng.random(n)
status = np.where(
    is_first,
    "delivered",
    np.where(r < p_so, "cancelled_stockout", np.where(r < p_so + 0.025, "cancelled_customer", "delivered")),
)
delivered = status == "delivered"

# ------------------------------------------------------------------- money
is_hsr = store_arr == 102
median = np.where(is_hsr, 265, 330)
sigma = np.where(is_hsr, 0.45, 0.50)
basket = np.round(np.clip(np.exp(rng.normal(np.log(median), sigma)), 99, 2000))

promo_prob = 0.12 + 0.03 * month_idx + np.where(df["channel"].to_numpy() == "Instagram_Ad", 0.20, 0.0)
standard_disc = np.where(rng.random(n) < promo_prob, np.minimum(np.round(0.10 * basket), 40), 0)
hsr_flat_50 = is_hsr & (basket < 250) & (rng.random(n) < 0.75)  # <-- the HSR trap
discount = np.where(hsr_flat_50, 50, standard_disc)

fee_threshold = np.where(is_hsr, 199, 299)  # HSR: free delivery above Rs199
delivery_fee = np.where(basket < fee_threshold, 25, 0)

product_margin = np.round(basket * np.clip(rng.normal(0.21, 0.03, n), 0.10, 0.30), 2)

# cancelled orders earn nothing
discount = np.where(delivered, discount, 0)
delivery_fee = np.where(delivered, delivery_fee, 0)
product_margin = np.where(delivered, product_margin, 0.0)
delivery_time = np.where(delivered, df["delivery_time_mins"].to_numpy(), np.nan)

# ------------------------------------------------------------------- ratings
rating = np.full(n, np.nan)
for lo, hi, p in [
    (0, 10, [0.01, 0.02, 0.05, 0.17, 0.75]),
    (10, 15, [0.02, 0.04, 0.10, 0.30, 0.54]),
    (15, 20, [0.10, 0.15, 0.25, 0.30, 0.20]),
    (20, 999, [0.30, 0.25, 0.20, 0.15, 0.10]),
]:
    mask = delivered & (delivery_time > lo) & (delivery_time <= hi)
    rating[mask] = rng.choice([1, 2, 3, 4, 5], size=mask.sum(), p=p)

# ------------------------------------------------------------------- save
orders = pd.DataFrame(
    {
        "user_id": df["user_id"],
        "store_id": df["store_id"],
        "order_timestamp": df["order_timestamp"],
        "order_status": status,
        "basket_value": basket,
        "discount_amount": discount,
        "delivery_fee_collected": delivery_fee,
        "product_margin": product_margin,
        "delivery_time_mins": delivery_time,
        "rating": pd.Series(rating).astype("Int64"),
    }
).sort_values("order_timestamp").reset_index(drop=True)
orders.insert(0, "order_id", np.arange(1, len(orders) + 1))
orders["order_timestamp"] = orders["order_timestamp"].dt.strftime("%Y-%m-%d %H:%M:%S")
orders.to_csv(os.path.join(DATA, "orders.csv"), index=False)

# ------------------------------------------------------------ sanity printout
print(f"dark_stores: {len(stores)} rows | customers: {len(customers)} rows | orders: {len(orders)} rows")
summary = orders.groupby("store_id").agg(
    orders=("order_id", "count"),
    stockout_pct=("order_status", lambda s: round((s == "cancelled_stockout").mean() * 100, 1)),
)
print(summary)
print("Done. CSVs saved in:", DATA)
