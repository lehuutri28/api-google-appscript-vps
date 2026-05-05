#!/usr/bin/env python3
"""
C10 BOM Import Script — Wave 3 re-import
Tác giả: C10 CEO Sản Xuất (Claude Sonnet 4.6)
Ngày: 2026-04-27

NHIỆM VỤ:
  - Match 498 BOM từ WEB_DB_bom_per_unit → products active (Wave 3)
  - Generate SQL + báo cáo thống kê

USAGE:
  python3 c10-import-bom.py --inspect
  python3 c10-import-bom.py --dry-run   (default)
  python3 c10-import-bom.py --apply     (cần DATABASE_URL + TENANT env vars)

CSV mode (không có DATABASE_URL):
  PRODUCTS_CSV=csv:/tmp/products-export-v3.csv python3 c10-import-bom.py --dry-run

OUTPUT:
  /tmp/c10-bom.sql            — SQL để apply lên VPS
  /tmp/c10-bom-report.json    — Report JSON

DEPLOY RULES:
  - Script KHÔNG modify schema
  - KHÔNG link branch/warehouse
  - DEDUPE check trước mọi INSERT
  - Encode UTF-8
"""

import os
import sys
import csv
import io
import json
import uuid
import re
import unicodedata
import argparse
from datetime import datetime

try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl not installed. Run: pip3 install openpyxl")
    sys.exit(1)

# ─── CONFIG ─────────────────────────────────────────────────────────────────

EXCEL_FILE = "/Users/letri/Downloads/QLSX0724 (1).xlsm"
PRODUCTS_CSV_DEFAULT = "/tmp/products-export-v3.csv"
OUTPUT_SQL = "/tmp/c10-bom.sql"
OUTPUT_REPORT = "/tmp/c10-bom-report.json"

TENANT_ID = os.environ.get("TENANT", "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f")
DATABASE_URL = os.environ.get("DATABASE_URL", "")
PRODUCTS_CSV = os.environ.get("PRODUCTS_CSV", f"csv:{PRODUCTS_CSV_DEFAULT}")

BOM_SHEET = "WEB_DB_bom_per_unit"
DOI_CHIEU_SHEET = "WEB_DoiChieuTen"


# ─── HELPERS ─────────────────────────────────────────────────────────────────

def normalize(s: str) -> str:
    """Lowercase + strip diacritics + remove special chars → chuẩn để so sánh."""
    if not s:
        return ""
    s = str(s).lower().strip()
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def slug_to_words(sku: str) -> set:
    """TP-TR-G-NG-WECHA-500GR -> {'tr', 'g', 'ng', 'wecha', '500gr'}"""
    parts = sku.replace("TP-", "").split("-")
    return set(p.lower() for p in parts if p)


def gen_uuid() -> str:
    return str(uuid.uuid4())


def escape_sql(s: str) -> str:
    """Escape single quotes for SQL."""
    if s is None:
        return "NULL"
    return "'" + str(s).replace("'", "''") + "'"


def log(msg: str):
    print(f"[C10] {msg}", file=sys.stderr)


# ─── LOAD EXCEL ──────────────────────────────────────────────────────────────

def load_excel():
    """Load WEB_DB_bom_per_unit và WEB_DoiChieuTen từ Excel."""
    log(f"Loading Excel: {EXCEL_FILE}")
    wb = openpyxl.load_workbook(EXCEL_FILE, read_only=True, data_only=True)

    # 1. WEB_DoiChieuTen: tp_code -> {barcode, names[4]}
    ws_dc = wb[DOI_CHIEU_SHEET]
    dc_rows = list(ws_dc.iter_rows(values_only=True))
    doi_chieu = {}
    for r in dc_rows[4:]:  # row 0-3 là header
        if not r[0] or not str(r[0]).startswith("TP"):
            continue
        tp_code = str(r[0]).strip()
        # Barcode: TP8938511025022 -> 8938511025022
        barcode = tp_code.replace("TP", "") if tp_code.startswith("TP8") else ""
        names = [str(r[i]).strip() if r[i] else "" for i in range(1, 5)]
        doi_chieu[tp_code] = {"barcode": barcode, "names": names}
    log(f"  DoiChieuTen: {len(doi_chieu)} TP codes")

    # 2. WEB_DB_bom_per_unit: list of dicts
    ws_bom = wb[BOM_SHEET]
    bom_raw = list(ws_bom.iter_rows(values_only=True))
    # header: product_code, product_name, material_code, material_name, uom, qty_per_unit, ...
    bom_items = []
    bom_products = {}  # tp_code -> product_name (first seen)
    for r in bom_raw[1:]:
        if not r[0]:
            continue
        tp_code = str(r[0]).strip()
        mat_code = str(r[2]).strip() if r[2] else ""
        if not mat_code or mat_code == "CPSX":
            # Skip chi phí sản xuất (không phải nguyên liệu thật)
            continue
        bom_items.append({
            "tp_code": tp_code,
            "tp_name": str(r[1]).strip() if r[1] else "",
            "mat_code": mat_code,
            "mat_name": str(r[3]).strip() if r[3] else "",
            "uom": str(r[4]).strip() if r[4] else "kg",
            "qty": float(r[5]) if r[5] else 0.0,
            "is_qc": bool(r[8]) if len(r) > 8 else False,
        })
        if tp_code not in bom_products:
            bom_products[tp_code] = str(r[1]).strip() if r[1] else ""

    log(f"  BOM per-unit: {len(bom_products)} products, {len(bom_items)} items (excl CPSX)")
    return doi_chieu, bom_products, bom_items


# ─── LOAD PRODUCTS ───────────────────────────────────────────────────────────

def load_products_csv(csv_path: str):
    """Load products từ CSV file. Format: id,sku,barcode,name"""
    log(f"Loading products from CSV: {csv_path}")
    with open(csv_path, encoding="utf-8") as f:
        content = f.read()

    lines = content.strip().split("\n")
    # Bỏ dòng error nếu có (ví dụ: "could not change directory...")
    clean_lines = [l for l in lines if l and not l.startswith("could not")]
    clean = "\n".join(clean_lines)

    reader = csv.reader(io.StringIO(clean))
    rows = [r for r in reader if len(r) >= 4]

    products = {}
    for r in rows:
        pid, sku, barcode, name = r[0].strip(), r[1].strip(), r[2].strip(), r[3].strip()
        if pid:
            products[pid] = {"sku": sku, "barcode": barcode, "name": name, "id": pid}

    log(f"  Products loaded: {len(products)}")
    return products


def load_products_db():
    """Load products từ database trực tiếp."""
    try:
        import psycopg2
    except ImportError:
        log("ERROR: psycopg2 not installed. Use CSV mode.")
        sys.exit(1)

    log("Loading products from database...")
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    cur.execute("""
        SELECT id, sku, barcode, name
        FROM products
        WHERE is_deleted = false
          AND tenant_id = %s
    """, (TENANT_ID,))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    products = {}
    for row in rows:
        pid, sku, barcode, name = str(row[0]), row[1] or "", row[2] or "", row[3] or ""
        products[pid] = {"sku": sku, "barcode": barcode, "name": name, "id": pid}

    log(f"  Products from DB: {len(products)}")
    return products


def load_products():
    """Load products từ CSV hoặc DB tùy config."""
    if PRODUCTS_CSV.startswith("csv:"):
        path = PRODUCTS_CSV[4:]
        return load_products_csv(path)
    elif DATABASE_URL:
        return load_products_db()
    else:
        # Default: dùng CSV
        return load_products_csv(PRODUCTS_CSV_DEFAULT)


# ─── MATCHING ────────────────────────────────────────────────────────────────

def build_product_indexes(products: dict):
    """
    Build lookup indexes for matching.

    Barcode priority: TP- > NL > BBT > BBN > BB > Nhan
    When multiple TP- share a barcode → mark as ambiguous (return list, not single)
    """
    by_id = products  # id -> product
    by_sku = {}       # sku -> product
    by_name_norm = {} # normalized_name -> product
    by_name_list = [] # list of (norm_name, product) for substring search

    # For barcode: collect all products per barcode, then resolve
    bc_raw = {}  # barcode -> list of products
    for p in products.values():
        if p["sku"]:
            by_sku[p["sku"]] = p
        n = normalize(p["name"])
        if n:
            by_name_norm[n] = p
            by_name_list.append((n, p))
        if p["barcode"]:
            bc_raw.setdefault(p["barcode"], []).append(p)

    def sku_priority(p):
        """Lower = higher priority. TP- product gets 0, NL=1, BB=2, Nhan=3, other=4"""
        sku = p["sku"]
        if sku.startswith("TP-"):
            return 0
        if sku.startswith("NL"):
            return 1
        if sku.startswith("BB"):
            return 2
        if sku.startswith("Nhan"):
            return 3
        return 4

    # by_barcode: ONLY for TP- product matching (avoid NL/Nhan collision)
    # by_barcode_all: includes NL/BB/Nhan for material matching
    by_barcode = {}      # barcode -> TP- product (used in TP matching)
    by_barcode_all = {}  # barcode -> any product (used in material matching)
    bc_ambiguous = set()  # barcodes with multiple TP- products

    for bc, prods in bc_raw.items():
        tp_prods = [p for p in prods if p["sku"].startswith("TP-")]
        non_tp_prods = [p for p in prods if not p["sku"].startswith("TP-")]

        # For material matching: prefer NL > BBT > BBN > BB > Nhan
        all_sorted = sorted(prods, key=sku_priority)
        by_barcode_all[bc] = all_sorted[0]

        # For TP matching: only use if there's a TP product
        if len(tp_prods) == 1:
            by_barcode[bc] = tp_prods[0]
        elif len(tp_prods) > 1:
            # Ambiguous — mark, store first as fallback
            bc_ambiguous.add(bc)
            by_barcode[bc] = tp_prods[0]
            log(f"  WARN: barcode {bc} maps to {len(tp_prods)} TP products: "
                f"{[p['name'] for p in tp_prods]}")
        # If len(tp_prods) == 0: barcode not added to by_barcode (will fall through to name match)

    return by_sku, by_barcode, by_name_norm, by_name_list, bc_ambiguous


def substring_match(query_norm: str, name_list: list):
    """
    Tìm product có tên chứa query hoặc query chứa tên.
    Ưu tiên match dài hơn (ít ambiguous hơn).
    """
    if not query_norm or len(query_norm) < 4:
        return None

    candidates = []
    for pname, prod in name_list:
        if not pname:
            continue
        if query_norm in pname or pname in query_norm:
            # Score = độ dài của phần match (dài hơn = tốt hơn)
            overlap = len(query_norm) if query_norm in pname else len(pname)
            candidates.append((overlap, pname, prod))

    if not candidates:
        return None

    # Sort by overlap length desc, take best
    candidates.sort(key=lambda x: -x[0])
    # Nếu có nhiều candidate với score gần nhau, có thể ambiguous
    if len(candidates) > 1:
        best_score = candidates[0][0]
        second_score = candidates[1][0]
        # Nếu 2 cái cùng score → ambiguous, skip (tránh match sai)
        if best_score == second_score and candidates[0][2]["id"] != candidates[1][2]["id"]:
            return None  # ambiguous

    return candidates[0][2]


def extract_size_hint(name: str) -> str:
    """
    Extract size token from name: '5kg', '1kg', '500gr', '2lit', '100g' etc.
    Used to disambiguate when barcode matches multiple products.
    """
    m = re.search(r'(\d+(?:\.\d+)?)\s*(kg|gr|g|lit|l|ml)\b', name.lower())
    if m:
        return m.group(0).replace(" ", "")
    return ""


def match_tp_product(tp_code: str, bom_name: str, doi_chieu: dict,
                     by_barcode: dict, by_name_norm: dict, by_name_list: list,
                     bc_ambiguous: set = None):
    """
    Match một TP code từ BOM → product trong DB.
    Trả về (strategy, product) hoặc None.

    Thứ tự ưu tiên:
    A → barcode từ DoiChieuTen (độ tin cậy cao nhất)
    A2 → barcode ambiguous → dùng size hint để chọn
    B → tên chuẩn từ DoiChieuTen (exact normalize)
    C → tên BOM trực tiếp (exact normalize)
    D → substring match qua DoiChieuTen names
    E → substring match qua BOM name
    """
    if bc_ambiguous is None:
        bc_ambiguous = set()

    dc_info = doi_chieu.get(tp_code, {})
    dc_names = dc_info.get("names", [])
    dc_barcode = dc_info.get("barcode", "")

    # Strategy A: barcode — but only if NOT ambiguous
    if dc_barcode and dc_barcode in by_barcode and dc_barcode not in bc_ambiguous:
        return ("A_barcode", by_barcode[dc_barcode])

    # Strategy A2: barcode ambiguous — use BOM name / DC names for size-disambiguated match
    # by_name_norm and by_name_list here should only contain TP- products (passed from caller)
    if dc_barcode and dc_barcode in bc_ambiguous:
        # Try all BOM names + DC names for exact match
        all_names_to_try = [bom_name] + dc_names
        for try_name in all_names_to_try:
            n = normalize(try_name)
            if n and n in by_name_norm:
                return ("A2_barcode_size_disambig", by_name_norm[n])
        # Fallback: substring on full BOM name
        result = substring_match(normalize(bom_name), by_name_list)
        if result:
            return ("A2_barcode_size_disambig", result)

    # Strategy B: exact name match từ DoiChieuTen (tất cả 4 tên)
    for name in dc_names:
        n = normalize(name)
        if n and n in by_name_norm:
            return ("B_dc_name_exact", by_name_norm[n])

    # Strategy C: exact name match từ BOM name
    n = normalize(bom_name)
    if n and n in by_name_norm:
        return ("C_bom_name_exact", by_name_norm[n])

    # Strategy D: substring match qua DoiChieuTen names
    # IMPORTANT: by_name_list phải là tp_name_list (chỉ TP- products)
    # để tránh match sai vào Nhan/NL products
    for name in dc_names:
        n = normalize(name)
        result = substring_match(n, by_name_list)
        if result:
            return ("D_dc_name_substr", result)

    # Strategy E: substring match qua BOM name
    n = normalize(bom_name)
    result = substring_match(n, by_name_list)
    if result:
        return ("E_bom_name_substr", result)

    return None


def match_material(mat_code: str, mat_name: str, by_sku: dict,
                   by_name_norm: dict, by_name_list: list):
    """
    Match material code → product (NL/BB/Nhan).
    Strategy X: SKU exact
    Strategy Y: name exact
    Strategy Z: substring match
    """
    # Strategy X: SKU exact
    if mat_code in by_sku:
        return ("X_sku", by_sku[mat_code])

    # Strategy Y: name exact
    n = normalize(mat_name)
    if n and n in by_name_norm:
        return ("Y_name_exact", by_name_norm[n])

    # Strategy Z: substring
    result = substring_match(n, by_name_list)
    if result:
        return ("Z_name_substr", result)

    return None


# ─── SQL GENERATION ──────────────────────────────────────────────────────────

def generate_bom_sql(bom_id: str, product_id: str, product_name: str,
                     tp_code: str, output_qty: float = 1.0) -> str:
    """Generate INSERT INTO boms."""
    bom_name = f"BOM {product_name}"
    notes = f"Import Wave 3 — {tp_code} — {datetime.now().strftime('%Y-%m-%d')}"
    return (
        f"    INSERT INTO boms (id, tenant_id, product_id, name, version, "
        f"output_quantity, bom_type, is_active, created_at, notes)\n"
        f"    VALUES ({escape_sql(bom_id)}, {escape_sql(TENANT_ID)}, "
        f"{escape_sql(product_id)}, {escape_sql(bom_name)}, '1.0', "
        f"{output_qty}, 'raw_to_final', true, NOW(), {escape_sql(notes)})\n"
        f"    RETURNING id INTO v_bom_id;"
    )


def generate_item_sql(item_id: str, mat_id: str, qty: float, uom: str, mat_code: str) -> str:
    """Generate INSERT INTO bom_items."""
    notes = mat_code  # ghi code gốc để trace
    return (
        f"    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)\n"
        f"    VALUES ({escape_sql(item_id)}, v_bom_id, {escape_sql(mat_id)}, "
        f"{qty:.6f}, {escape_sql(uom)}, {escape_sql(notes)}, 'ingredient');"
    )


def generate_dedupe_check(product_id: str) -> str:
    """
    Check BOM đã tồn tại chưa → SKIP nếu có.
    NOTE: boms table dùng is_active (không có is_deleted column).
    """
    return (
        f"    IF EXISTS (SELECT 1 FROM boms WHERE product_id = {escape_sql(product_id)} "
        f"AND tenant_id = {escape_sql(TENANT_ID)}) THEN\n"
        f"        RAISE NOTICE 'SKIP: BOM already exists for product %', {escape_sql(product_id)};\n"
        f"        RETURN;\n"
        f"    END IF;"
    )


# ─── CORE LOGIC ──────────────────────────────────────────────────────────────

def run(mode: str = "dry-run"):
    """Main logic: match → generate SQL → apply nếu --apply."""

    # Load data
    doi_chieu, bom_products, bom_items = load_excel()
    products = load_products()

    # Build indexes
    by_sku, by_barcode, by_name_norm, by_name_list, bc_ambiguous = build_product_indexes(products)

    # Separate TP vs NL products for targeted matching
    tp_name_list = [(n, p) for n, p in by_name_list if p["sku"].startswith("TP-")]
    nl_name_list = [(n, p) for n, p in by_name_list if not p["sku"].startswith("TP-")]
    tp_name_norm = {n: p for n, p in tp_name_list}
    nl_name_norm = {n: p for n, p in nl_name_list}
    nl_by_sku = {p["sku"]: p for p in products.values() if not p["sku"].startswith("TP-")}

    log("\n=== PHASE 1: Match TP products ===")
    tp_match_results = {}   # tp_code -> (strategy, product)
    tp_unmatched = []
    strat_counts = {}

    for tp_code, bom_name in bom_products.items():
        result = match_tp_product(
            tp_code, bom_name, doi_chieu,
            by_barcode, tp_name_norm, tp_name_list,
            bc_ambiguous=bc_ambiguous
        )
        if result:
            strategy, prod = result
            tp_match_results[tp_code] = (strategy, prod)
            strat_counts[strategy] = strat_counts.get(strategy, 0) + 1
        else:
            tp_unmatched.append({
                "tp_code": tp_code,
                "bom_name": bom_name,
                "dc_names": doi_chieu.get(tp_code, {}).get("names", []),
                "reason": "no_match_all_strategies",
            })

    log(f"  TP matched: {len(tp_match_results)}/{len(bom_products)}")
    log(f"  By strategy: {strat_counts}")
    log(f"  TP unmatched: {len(tp_unmatched)}")

    log("\n=== PHASE 2: Match materials ===")
    mat_match_cache = {}   # mat_code -> (strategy, product)
    mat_unmatched_set = set()

    # Pre-scan unique material codes
    all_mat_codes = {}
    for item in bom_items:
        code = item["mat_code"]
        if code not in all_mat_codes:
            all_mat_codes[code] = item["mat_name"]

    for mat_code, mat_name in all_mat_codes.items():
        result = match_material(mat_code, mat_name, nl_by_sku, nl_name_norm, nl_name_list)
        if result:
            mat_match_cache[mat_code] = result
        else:
            mat_unmatched_set.add(mat_code)

    log(f"  Materials matched: {len(mat_match_cache)}/{len(all_mat_codes)}")
    log(f"  Materials unmatched: {len(mat_unmatched_set)} — {sorted(mat_unmatched_set)}")

    log("\n=== PHASE 3: Group BOM items by TP product ===")
    # Group: tp_code -> list of items
    from collections import defaultdict
    grouped = defaultdict(list)
    for item in bom_items:
        grouped[item["tp_code"]].append(item)

    log("\n=== PHASE 4: Generate SQL ===")
    sql_blocks = []
    bom_stats = []

    # Track duplicates (product_id -> already generated)
    product_id_seen = set()

    for tp_code, items in grouped.items():
        # Skip if TP not matched
        if tp_code not in tp_match_results:
            continue

        strategy, tp_prod = tp_match_results[tp_code]
        product_id = tp_prod["id"]
        product_name = tp_prod["name"]

        # Skip duplicate product (BOM đã generate rồi)
        if product_id in product_id_seen:
            log(f"  SKIP DUPE product_id: {product_id} (tp_code={tp_code})")
            continue
        product_id_seen.add(product_id)

        # Count matchable items
        matched_items = []
        skipped_items = []
        for item in items:
            mat_code = item["mat_code"]
            if mat_code in mat_match_cache:
                _, mat_prod = mat_match_cache[mat_code]
                matched_items.append((item, mat_prod))
            else:
                skipped_items.append(item)

        # Skip BOM if has no items at all
        if not matched_items:
            bom_stats.append({
                "tp_code": tp_code,
                "product_id": product_id,
                "product_name": product_name,
                "strategy": strategy,
                "status": "skipped_no_items",
                "items_matched": 0,
                "items_skipped": len(skipped_items),
            })
            continue

        # Generate DO block
        bom_id = gen_uuid()
        lines = [
            "DO $$ DECLARE v_bom_id UUID;",
            "BEGIN",
            generate_dedupe_check(product_id),
            generate_bom_sql(bom_id, product_id, product_name, tp_code),
        ]
        for item, mat_prod in matched_items:
            item_id = gen_uuid()
            lines.append(generate_item_sql(
                item_id, mat_prod["id"], item["qty"], item["uom"], item["mat_code"]
            ))
        lines.append("END $$;")
        lines.append("")  # blank line

        sql_blocks.append("\n".join(lines))
        bom_stats.append({
            "tp_code": tp_code,
            "product_id": product_id,
            "product_name": product_name,
            "strategy": strategy,
            "status": "ok",
            "items_matched": len(matched_items),
            "items_skipped": len(skipped_items),
            "skipped_mat_codes": [i["mat_code"] for i in skipped_items],
        })

    ok_boms = [b for b in bom_stats if b["status"] == "ok"]
    total_items_inserted = sum(b["items_matched"] for b in ok_boms)

    log(f"\n=== SUMMARY ===")
    log(f"  BOMs to create: {len(ok_boms)}")
    log(f"  BOM items to create: {total_items_inserted}")
    log(f"  TP matched: {len(tp_match_results)}/{len(bom_products)}")
    log(f"  TP unmatched: {len(tp_unmatched)}")
    log(f"  Materials unmatched: {len(mat_unmatched_set)}")

    # ─── WRITE SQL ───────────────────────────────────────────────────────────
    sql_header = f"""-- C10 BOM Import — Wave 3
-- Generated: {datetime.now().isoformat()}
-- BOMs: {len(ok_boms)}
-- BOM Items: {total_items_inserted}
-- Tenant: {TENANT_ID}
-- DEDUPE CHECK: enabled (skip if product_id already has BOM)
-- APPLY: psql $DATABASE_URL -f /tmp/c10-bom.sql

"""
    full_sql = sql_header + "\n".join(sql_blocks)

    with open(OUTPUT_SQL, "w", encoding="utf-8") as f:
        f.write(full_sql)
    log(f"\nSQL written to: {OUTPUT_SQL}")

    # ─── WRITE REPORT ────────────────────────────────────────────────────────
    # Top 10 unmatched TP
    top10_unmatched = tp_unmatched[:10]
    for item in top10_unmatched:
        # Gợi ý lý do
        tp_code = item["tp_code"]
        if not tp_code.startswith("TP8938"):
            item["reason"] = "non_standard_code (không có trong WEB_DoiChieuTen)"
        elif not doi_chieu.get(tp_code, {}).get("barcode"):
            item["reason"] = "no_barcode + tên không khớp DB"
        else:
            item["reason"] = "barcode không có trong products DB (chưa import)"

    report = {
        "generated_at": datetime.now().isoformat(),
        "summary": {
            "bom_products_in_excel": len(bom_products),
            "bom_products_standard_tp8938": sum(1 for c in bom_products if c.startswith("TP8938")),
            "tp_matched": len(tp_match_results),
            "tp_unmatched": len(tp_unmatched),
            "match_rate_pct": round(len(tp_match_results) / len(bom_products) * 100, 1),
            "boms_generated": len(ok_boms),
            "bom_items_generated": total_items_inserted,
            "materials_total": len(all_mat_codes),
            "materials_matched": len(mat_match_cache),
            "materials_unmatched": len(mat_unmatched_set),
        },
        "match_strategies_used": strat_counts,
        "top10_unmatched_tp": top10_unmatched,
        "materials_unmatched_list": [
            {
                "code": code,
                "name": all_mat_codes.get(code, ""),
            }
            for code in sorted(mat_unmatched_set)
        ],
        "bom_details": bom_stats,
        "output_sql": OUTPUT_SQL,
    }

    with open(OUTPUT_REPORT, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    log(f"Report written to: {OUTPUT_REPORT}")

    # ─── APPLY ───────────────────────────────────────────────────────────────
    if mode == "apply":
        if not DATABASE_URL:
            log("ERROR: --apply requires DATABASE_URL env var")
            sys.exit(1)
        log("\n=== APPLYING SQL TO DATABASE ===")
        try:
            import psycopg2
        except ImportError:
            log("ERROR: psycopg2 not installed")
            sys.exit(1)

        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = False
        cur = conn.cursor()
        applied = 0
        errors = []

        for block in sql_blocks:
            if not block.strip():
                continue
            try:
                cur.execute(block)
                applied += 1
            except Exception as e:
                errors.append(str(e))
                conn.rollback()
                log(f"  ERROR: {e}")

        if errors:
            log(f"\n  {len(errors)} errors — rolling back")
            conn.rollback()
        else:
            conn.commit()
            log(f"\n  Applied {applied} BOM blocks successfully")

        cur.close()
        conn.close()

    return report


# ─── INSPECT MODE ─────────────────────────────────────────────────────────────

def run_inspect():
    """Hiển thị thống kê nhanh mà không generate SQL."""
    doi_chieu, bom_products, bom_items = load_excel()
    products = load_products()

    tp_products = [p for p in products.values() if p["sku"].startswith("TP-")]
    nl_products = [p for p in products.values() if not p["sku"].startswith("TP-")]
    tp_with_bc = [p for p in tp_products if p["barcode"]]
    nl_with_sku = nl_products  # all NL have SKU

    std_tp_bom = [c for c in bom_products if c.startswith("TP8938")]
    non_std_bom = [c for c in bom_products if not c.startswith("TP8938")]

    print("\n=== INSPECT REPORT ===")
    print(f"Excel BOM sheet:")
    print(f"  Total TP codes in BOM    : {len(bom_products)}")
    print(f"  Standard TP8938 codes    : {len(std_tp_bom)}")
    print(f"  Non-standard codes       : {len(non_std_bom)}")
    print(f"  Total BOM items (excl CPSX): {len(bom_items)}")
    print(f"  WEB_DoiChieuTen entries  : {len(doi_chieu)}")
    print(f"\nDatabase products:")
    print(f"  Total active products    : {len(products)}")
    print(f"  TP products              : {len(tp_products)}")
    print(f"  TP with barcode          : {len(tp_with_bc)}")
    print(f"  NL/BB/Nhan products      : {len(nl_products)}")
    print()
    print("Non-standard TP codes (sẽ không match được):")
    for c in non_std_bom[:20]:
        print(f"  {c} -> {bom_products[c]}")
    if len(non_std_bom) > 20:
        print(f"  ... và {len(non_std_bom)-20} cái nữa")


# ─── MAIN ────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="C10 BOM Import — Wave 3")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--inspect", action="store_true", help="Hiển thị thống kê mà không generate SQL")
    group.add_argument("--dry-run", action="store_true", help="Generate SQL nhưng không apply (default)")
    group.add_argument("--apply", action="store_true", help="Apply SQL trực tiếp vào DB (cần DATABASE_URL)")
    args = parser.parse_args()

    if args.inspect:
        run_inspect()
    elif args.apply:
        report = run(mode="apply")
    else:
        # Default: dry-run
        report = run(mode="dry-run")

        # Print summary
        s = report["summary"]
        print("\n" + "=" * 60)
        print("KẾT QUẢ DRY-RUN")
        print("=" * 60)
        print(f"BOM tạo được      : {s['boms_generated']}")
        print(f"BOM items         : {s['bom_items_generated']}")
        print(f"TP match rate     : {s['tp_matched']}/{s['bom_products_in_excel']} ({s['match_rate_pct']}%)")
        print(f"Nguyên liệu OK    : {s['materials_matched']}/{s['materials_total']}")
        print(f"Nguyên liệu miss  : {s['materials_unmatched']}")
        print(f"\nSQL output: {OUTPUT_SQL}")
        print(f"Report:     {OUTPUT_REPORT}")
        print()
        print("Top 10 TP không match được:")
        for item in report["top10_unmatched_tp"]:
            print(f"  {item['tp_code']} | {item['bom_name']} | {item['reason']}")


if __name__ == "__main__":
    main()
