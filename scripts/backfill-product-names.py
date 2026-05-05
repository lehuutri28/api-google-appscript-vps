#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
backfill-product-names.py
Backfill bảng product_names từ Excel sheet WEB_DoiChieuTen.

Modes:
  --inspect   : Đọc Excel + in thống kê, không kết nối DB
  --dry-run   : Đọc Excel + SELECT DB, in SQL sẽ chạy, không INSERT
  --apply     : INSERT thật vào DB (cần DATABASE_URL + TENANT_ID env)

Usage:
  python3 backfill-product-names.py --inspect
  python3 backfill-product-names.py --dry-run
  DATABASE_URL=postgresql://... TENANT_ID=2eb99a91-... python3 backfill-product-names.py --apply

Sheet WEB_DoiChieuTen (268 dòng data, bắt đầu từ row 5):
  Col A: Mã TP       → key matching
  Col B: Tên SX      → name_type='production'
  Col C: Tên POS     → name_type='pos'
  Col D: Tên web_2025 → name_type='web_2025'
  Col E: Tên MISA    → name_type='misa'

Matching strategy (theo thứ tự ưu tiên):
  1. Exact match lower(products.name) == lower(web_2025)
  2. Exact match lower(products.name) == lower(pos)
  3. Exact match lower(products.name) == lower(production)
  4. Exact match lower(products.name) == lower(misa)
  5. products.sku LIKE Mã TP (TP8938...)
  6. Log UNMATCHED để review thủ công
"""

import argparse
import os
import sys
import unicodedata
from datetime import datetime, timezone

EXCEL_PATH = "/Users/letri/Downloads/QLSX0724 (1).xlsm"
SHEET_NAME = "WEB_DoiChieuTen"
# Row index (0-based): rows[4:] = data rows (skip title/desc/blank/header)
DATA_START_ROW = 4

DEFAULT_TENANT_ID = "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f"
SOURCE_TAG = "excel_WEB_DoiChieuTen_2026-04-27"
SQL_OUTPUT_PATH = "/tmp/wave2-product-names.sql"

# ─────────────────────────────────────────────────────────────
# Utilities
# ─────────────────────────────────────────────────────────────

def norm(s):
    """Normalise: lowercase, strip, collapse whitespace, NFC unicode."""
    if not s:
        return ""
    s = unicodedata.normalize("NFC", str(s).strip())
    return " ".join(s.lower().split())


def read_excel(path: str, sheet: str):
    """Return list of dicts: {tp_code, production, pos, web_2025, misa}"""
    try:
        import openpyxl
    except ImportError:
        print("ERROR: openpyxl chưa cài. Chạy: pip install openpyxl", file=sys.stderr)
        sys.exit(1)

    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    if sheet not in wb.sheetnames:
        print(f"ERROR: Không tìm thấy sheet '{sheet}' trong file Excel.", file=sys.stderr)
        sys.exit(1)

    ws = wb[sheet]
    all_rows = list(ws.iter_rows(values_only=True))
    data_rows = all_rows[DATA_START_ROW:]  # skip 4 header/meta rows

    records = []
    for row in data_rows:
        tp_code = str(row[0]).strip() if row[0] else ""
        if not tp_code or tp_code.lower() in ("none", ""):
            continue
        records.append({
            "tp_code": tp_code,
            "production": str(row[1]).strip() if row[1] else "",
            "pos": str(row[2]).strip() if row[2] else "",
            "web_2025": str(row[3]).strip() if row[3] else "",
            "misa": str(row[4]).strip() if row[4] else "",
        })
    return records


def esc(s: str) -> str:
    """Escape single quotes for SQL."""
    return s.replace("'", "''")


# ─────────────────────────────────────────────────────────────
# Matching logic
# ─────────────────────────────────────────────────────────────

def match_records(excel_records, db_products):
    """
    db_products: list of dicts {id, sku, name, barcode}
    Returns:
      matched: list of {product_id, tp_code, names: {name_type: name_value}}
      unmatched: list of {tp_code, reason}
    """
    # Build lookup maps
    by_name_norm: dict[str, list[str]] = {}  # norm_name → [product_id, ...]
    by_sku: dict[str, str] = {}              # upper(sku) → product_id
    by_barcode: dict[str, str] = {}          # barcode → product_id

    for p in db_products:
        pid = p["id"]
        n = norm(p.get("name", ""))
        if n:
            by_name_norm.setdefault(n, []).append(pid)
        sku = (p.get("sku") or "").strip().upper()
        if sku:
            by_sku[sku] = pid
        bc = (p.get("barcode") or "").strip()
        if bc:
            by_barcode[bc] = pid

    matched = []
    unmatched = []
    duplicate_skipped = []  # name maps to >1 product

    for rec in excel_records:
        tp = rec["tp_code"]
        names = {k: rec[k] for k in ("production", "pos", "web_2025", "misa") if rec[k]}

        product_id = None
        match_reason = None

        # 1. Try each name column in priority order
        for col in ("web_2025", "pos", "production", "misa"):
            val = rec[col]
            if not val:
                continue
            key = norm(val)
            candidates = by_name_norm.get(key, [])
            if len(candidates) == 1:
                product_id = candidates[0]
                match_reason = f"name_norm({col})='{val[:60]}'"
                break
            elif len(candidates) > 1:
                # Ambiguous — log but skip (pick first, flag as duplicate)
                product_id = candidates[0]
                match_reason = f"name_norm({col}) AMBIGUOUS ({len(candidates)} hits), took first"
                duplicate_skipped.append({"tp_code": tp, "col": col, "val": val, "count": len(candidates)})
                break

        # 2. Fallback: SKU match (tp_code)
        if not product_id:
            sku_key = tp.upper()
            if sku_key in by_sku:
                product_id = by_sku[sku_key]
                match_reason = f"sku='{tp}'"

        if product_id:
            matched.append({
                "product_id": product_id,
                "tp_code": tp,
                "names": names,
                "match_reason": match_reason,
            })
        else:
            unmatched.append({
                "tp_code": tp,
                "web_2025": rec["web_2025"],
                "production": rec["production"],
                "reason": "Không khớp tên/SKU nào",
            })

    return matched, unmatched, duplicate_skipped


# ─────────────────────────────────────────────────────────────
# SQL generation
# ─────────────────────────────────────────────────────────────

NAME_TYPE_MAP = {
    "production": "production",
    "pos": "pos",
    "web_2025": "web_2025",
    "misa": "misa",
}

def generate_sql(matched, tenant_id: str) -> str:
    now_ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S+00")
    lines = [
        "-- ================================================================",
        "-- wave2-product-names.sql",
        f"-- Generated: {now_ts}",
        f"-- Source: {SOURCE_TAG}",
        f"-- Tenant: {tenant_id}",
        f"-- Matched products: {len(matched)}",
        "-- ON CONFLICT → UPDATE để re-run idempotent",
        "-- ================================================================",
        "",
        "BEGIN;",
        "",
    ]

    total_rows = 0
    for m in matched:
        pid = m["product_id"]
        tp = m["tp_code"]
        comment = f"-- {tp} | {m['match_reason']}"
        lines.append(comment)

        for col, name_type in NAME_TYPE_MAP.items():
            val = m["names"].get(col, "")
            if not val:
                continue
            val_esc = esc(val)
            lines.append(
                f"INSERT INTO product_names "
                f"(tenant_id, product_id, name_type, name_value, source, last_synced_at, is_canonical)"
                f"\nVALUES ("
                f"'{tenant_id}', '{pid}', '{name_type}', '{val_esc}', '{SOURCE_TAG}', NOW(), false)"
                f"\nON CONFLICT (tenant_id, product_id, name_type) DO UPDATE SET"
                f"\n  name_value = EXCLUDED.name_value,"
                f"\n  source = EXCLUDED.source,"
                f"\n  last_synced_at = NOW(),"
                f"\n  updated_at = NOW();"
            )
            total_rows += 1
        lines.append("")

    lines += [
        "COMMIT;",
        "",
        f"-- Total INSERT/UPDATE statements: {total_rows}",
        f"-- Matched products: {len(matched)}",
    ]
    return "\n".join(lines), total_rows


# ─────────────────────────────────────────────────────────────
# DB fetch
# ─────────────────────────────────────────────────────────────

def fetch_products_from_db(db_url: str, tenant_id: str):
    # Workaround: nếu db_url='csv:<path>' → đọc từ CSV thay vì connect DB
    # CSV format: id,sku,barcode,name (đã export qua SSH ở /tmp/products-export.csv)
    if db_url.startswith('csv:'):
        import csv
        path = db_url[4:]
        out = []
        with open(path, encoding='utf-8') as f:
            for row in csv.reader(f):
                if len(row) >= 4:
                    out.append({'id': row[0], 'sku': row[1] or None, 'barcode': row[2] or None, 'name': row[3]})
        return out

    try:
        import psycopg2
    except ImportError:
        print("ERROR: psycopg2 chưa cài. Chạy: pip install psycopg2-binary", file=sys.stderr)
        sys.exit(1)

    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute(
        "SELECT id, sku, barcode, name FROM products WHERE tenant_id = %s ORDER BY created_at",
        (tenant_id,),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{"id": r[0], "sku": r[1], "barcode": r[2], "name": r[3]} for r in rows]


# ─────────────────────────────────────────────────────────────
# Modes
# ─────────────────────────────────────────────────────────────

def mode_inspect():
    print("=== INSPECT MODE ===")
    print(f"Excel: {EXCEL_PATH}")
    print(f"Sheet: {SHEET_NAME}\n")

    records = read_excel(EXCEL_PATH, SHEET_NAME)
    print(f"Total TP rows: {len(records)}")

    counts = {"production": 0, "pos": 0, "web_2025": 0, "misa": 0}
    for r in records:
        for k in counts:
            if r[k]:
                counts[k] += 1
    print("\nPopulated per column:")
    for k, v in counts.items():
        print(f"  {k:15s}: {v:3d} / {len(records)}")

    print("\nSample rows (first 5):")
    for r in records[:5]:
        print(f"  {r['tp_code']:20s} | SX={r['production'][:30]:30s} | POS={r['pos'][:30]:30s} | MISA={r['misa'][:25]}")

    print(f"\nSQL output will be written to: {SQL_OUTPUT_PATH}")
    print("\nDone (inspect). No DB connection needed.")


def mode_dry_run_or_apply(do_apply: bool):
    mode_label = "APPLY" if do_apply else "DRY-RUN"
    print(f"=== {mode_label} MODE ===")

    db_url = os.environ.get("DATABASE_URL")
    tenant_id = os.environ.get("TENANT_ID", DEFAULT_TENANT_ID)

    if not db_url:
        print("ERROR: Chưa set DATABASE_URL env. Ví dụ:", file=sys.stderr)
        print("  DATABASE_URL=postgresql://user:pass@host/db python3 backfill-product-names.py --dry-run", file=sys.stderr)
        sys.exit(1)

    print(f"Tenant ID : {tenant_id}")
    print("Đang đọc Excel...")
    records = read_excel(EXCEL_PATH, SHEET_NAME)
    print(f"  → {len(records)} TP rows từ Excel")

    print("Đang fetch products từ DB...")
    db_products = fetch_products_from_db(db_url, tenant_id)
    print(f"  → {len(db_products)} products trong DB")

    print("Đang match...")
    matched, unmatched, duplicates = match_records(records, db_products)
    print(f"  → Matched   : {len(matched)}")
    print(f"  → Unmatched : {len(unmatched)}")
    print(f"  → Ambiguous : {len(duplicates)}")

    sql_content, total_rows = generate_sql(matched, tenant_id)

    print(f"\nSQL rows (INSERT/UPDATE): {total_rows}")
    print(f"Ghi SQL ra: {SQL_OUTPUT_PATH}")
    with open(SQL_OUTPUT_PATH, "w", encoding="utf-8") as f:
        f.write(sql_content)
    print("  OK")

    if unmatched:
        print(f"\n=== UNMATCHED ({len(unmatched)}) — Cần review thủ công ===")
        for u in unmatched:
            print(f"  {u['tp_code']:20s} | web_2025={u['web_2025'][:40]}")

    if duplicates:
        print(f"\n=== AMBIGUOUS ({len(duplicates)}) — took first match ===")
        for d in duplicates:
            print(f"  {d['tp_code']:20s} | {d['col']}='{d['val'][:40]}' ({d['count']} hits)")

    if not do_apply:
        print("\nDry-run xong. Dùng --apply để INSERT thật.")
        print(f"Preview SQL: head -60 {SQL_OUTPUT_PATH}")
        return

    # ── APPLY ──
    print("\nApplying SQL vào DB...")
    try:
        import psycopg2
    except ImportError:
        print("ERROR: psycopg2 chưa cài.", file=sys.stderr)
        sys.exit(1)

    conn = psycopg2.connect(db_url)
    conn.autocommit = False
    cur = conn.cursor()
    try:
        # Execute individual INSERTs (psycopg2 execute_many would be cleaner but
        # inline SQL is more debuggable and matches the SQL file exactly)
        for m in matched:
            pid = m["product_id"]
            for col, name_type in NAME_TYPE_MAP.items():
                val = m["names"].get(col, "")
                if not val:
                    continue
                cur.execute(
                    """
                    INSERT INTO product_names
                      (tenant_id, product_id, name_type, name_value, source, last_synced_at, is_canonical)
                    VALUES (%s, %s, %s, %s, %s, NOW(), false)
                    ON CONFLICT (tenant_id, product_id, name_type) DO UPDATE SET
                      name_value = EXCLUDED.name_value,
                      source = EXCLUDED.source,
                      last_synced_at = NOW(),
                      updated_at = NOW()
                    """,
                    (tenant_id, pid, name_type, val, SOURCE_TAG),
                )
        conn.commit()
        print(f"  OK — {total_rows} rows inserted/updated.")
        print(f"  Matched {len(matched)} products.")
        if unmatched:
            print(f"  {len(unmatched)} TP codes không match — xem UNMATCHED list ở trên.")
    except Exception as e:
        conn.rollback()
        print(f"ERROR during apply: {e}", file=sys.stderr)
        sys.exit(1)
    finally:
        cur.close()
        conn.close()


# ─────────────────────────────────────────────────────────────
# Main
# ─────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Backfill product_names từ Excel WEB_DoiChieuTen")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--inspect", action="store_true", help="Đọc Excel, in thống kê, KHÔNG cần DB")
    group.add_argument("--dry-run", action="store_true", help="Match + generate SQL, KHÔNG INSERT")
    group.add_argument("--apply", action="store_true", help="INSERT thật vào DB (cần DATABASE_URL)")
    args = parser.parse_args()

    if args.inspect:
        mode_inspect()
    elif args.dry_run:
        mode_dry_run_or_apply(do_apply=False)
    elif args.apply:
        mode_dry_run_or_apply(do_apply=True)


if __name__ == "__main__":
    main()
