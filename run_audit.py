"""
run_audit.py
Runs every .sql file in ./queries/ against the CSVs in ./data/ using DuckDB,
prints each result table and saves it to ./outputs/<query_name>.csv

Run from the project folder:  python run_audit.py
"""
import glob
import os

import duckdb

BASE = os.path.dirname(os.path.abspath(__file__))


def _csv(name):
    return os.path.join(BASE, "data", f"{name}.csv").replace("\\", "/")


def connect():
    """In-memory DuckDB with one view per CSV (so SQL files just say FROM orders)."""
    con = duckdb.connect()
    for table in ("dark_stores", "customers", "orders"):
        path = _csv(table)
        if not os.path.exists(path):
            raise FileNotFoundError(f"{path} not found. Run: python generate_data.py")
        con.execute(f"CREATE OR REPLACE VIEW {table} AS SELECT * FROM read_csv('{path}')")
    return con


def run_all(verbose=True, save=True):
    """Returns {query_name: DataFrame}. ai_briefer.py will import this later."""
    con = connect()
    out_dir = os.path.join(BASE, "outputs")
    os.makedirs(out_dir, exist_ok=True)
    results = {}
    for path in sorted(glob.glob(os.path.join(BASE, "queries", "*.sql"))):
        name = os.path.splitext(os.path.basename(path))[0]
        with open(path, encoding="utf-8") as f:
            sql = f.read()
        try:
            df = con.execute(sql).df()
        except Exception as e:  # keep going so one bad query doesn't hide the others
            print(f"[ERROR] {name}: {e}\n")
            continue
        results[name] = df
        if save:
            df.to_csv(os.path.join(out_dir, f"{name}.csv"), index=False)
        if verbose:
            print("=" * 110)
            print(name)
            print("=" * 110)
            print(df.to_string(index=False))
            print()
    return results


if __name__ == "__main__":
    run_all()
