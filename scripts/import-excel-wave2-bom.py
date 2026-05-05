#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
import-excel-wave2-bom.py
=========================
Import 269 BOM từ QLSX0724.xlsm vào DB ERP (bảng boms + bom_items).

MATCH STRATEGY (theo thứ tự ưu tiên):
  1. name_web_2025  (WEB_DoiChieuTen col 4)
  2. name_system    (WEB_DoiChieuTen col 3)
  3. name_sx        (WEB_DoiChieuTen col 2)
  4. name_misa      (WEB_DoiChieuTen col 5)
  5. sku exact      (TP8938511025XXX hoặc short code)
  6. product_name   (tên trực tiếp từ bom_per_unit)
  → Orphan nếu không match

TENANT_ID = 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f

Usage:
  python3 import-excel-wave2-bom.py --inspect
  python3 import-excel-wave2-bom.py --dry-run              (default)
  python3 import-excel-wave2-bom.py --apply   # cần env DATABASE_URL

Schema verified từ migration:
  boms(id, tenant_id, product_id, name, version, output_quantity, notes, is_active, created_at, bom_type)
  bom_items(id, bom_id, material_id, quantity, unit, notes, item_role)
"""

import argparse
import json
import os
import re
import sys
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl chưa cài. Chạy: pip install openpyxl", file=sys.stderr)
    sys.exit(1)

# ─── Constants ───────────────────────────────────────────────────────────────

EXCEL_PATH = "/Users/letri/Downloads/QLSX0724 (1).xlsm"
TENANT_ID = "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f"
DEFAULT_SQL_OUT = "/tmp/wave2-bom.sql"
DEFAULT_REPORT_OUT = "/tmp/wave2-bom-report.json"

# material_code này không link được vào products (là chi phí ảo, không phải NVL)
VIRTUAL_MATERIAL_CODES = {"CPSX"}

# ─── Excel loading helpers ────────────────────────────────────────────────────

def load_workbook(path: str) -> openpyxl.Workbook:
    if not os.path.exists(path):
        print(f"ERROR: Không tìm thấy file: {path}", file=sys.stderr)
        sys.exit(1)
    try:
        return openpyxl.load_workbook(path, read_only=True, keep_vba=True, data_only=True)
    except Exception as e:
        print(f"ERROR: Không mở được Excel: {e}", file=sys.stderr)
        sys.exit(1)


def coerce_str(v) -> str:
    if v is None:
        return ""
    return str(v).strip()


def coerce_float(v) -> Optional[float]:
    if v is None:
        return None
    try:
        return float(v)
    except (ValueError, TypeError):
        return None


# ─── Load WEB_DoiChieuTen → xref ─────────────────────────────────────────────

def load_xref(wb: openpyxl.Workbook) -> Dict[str, Dict[str, List[str]]]:
    """
    Returns {ma_tp: {name_sx: [v1,v2,...], name_system: [...], name_web_2025: [...], name_misa: [...]}}
    Lưu tất cả tên (bao gồm duplicate rows) để tăng khả năng match.

    Header row = row index 3 (0-based):
      col0=Mã TP, col1=Tên thường gọi (SX), col2=Tên chuẩn hệ thống (Bán hàng),
      col3=Tên mới 2025 (Website), col4=Tên MISA (DT_alig_misa)
    """
    ws = wb["WEB_DoiChieuTen"]
    rows = list(ws.iter_rows(values_only=True))
    # {ma_tp: {field: [values_list]}}
    xref_raw: Dict[str, Dict[str, List[str]]] = {}
    for row in rows[4:]:  # skip title rows + header (idx 0-3)
        if not row or not row[0]:
            continue
        ma_tp = coerce_str(row[0])
        if not ma_tp:
            continue
        entry = xref_raw.setdefault(ma_tp, {
            "name_sx": [], "name_system": [], "name_web_2025": [], "name_misa": []
        })
        for idx, field in [(1, "name_sx"), (2, "name_system"), (3, "name_web_2025"), (4, "name_misa")]:
            val = coerce_str(row[idx]) if len(row) > idx else ""
            if val and val not in entry[field]:
                entry[field].append(val)

    # Flatten to dict of first-best values for backward compat,
    # but keep all_names list for match_product to iterate
    xref: Dict[str, Dict] = {}
    for ma_tp, entry in xref_raw.items():
        xref[ma_tp] = {
            "name_sx":       entry["name_sx"][0] if entry["name_sx"] else "",
            "name_system":   entry["name_system"][0] if entry["name_system"] else "",
            "name_web_2025": entry["name_web_2025"][0] if entry["name_web_2025"] else "",
            "name_misa":     entry["name_misa"][0] if entry["name_misa"] else "",
            # All alternate names across all duplicate rows
            "_all_web":    entry["name_web_2025"],
            "_all_system": entry["name_system"],
            "_all_sx":     entry["name_sx"],
            "_all_misa":   entry["name_misa"],
        }
    return xref


# ─── Load DSTP (short code → name_system mapping) ────────────────────────────

def load_dstp(wb: openpyxl.Workbook) -> Dict[str, str]:
    """
    DSTP sheet: header at row index 2, data from row index 3.
    col1=Mã, col2=Tên thường gọi, col3=Tên chuẩn hệ thống
    """
    ws = wb["DSTP"]
    rows = list(ws.iter_rows(values_only=True))
    dstp: Dict[str, str] = {}
    for row in rows[3:]:
        if not row or not row[1]:
            continue
        code = coerce_str(row[1])
        name_sx = coerce_str(row[2]) if len(row) > 2 else ""
        name_system = coerce_str(row[3]) if len(row) > 3 else ""
        name_web = coerce_str(row[18]) if len(row) > 18 else ""  # col 18 = Tên mới 2025
        if code:
            dstp[code] = {
                "name_sx": name_sx,
                "name_system": name_system,
                "name_web_2025": name_web,
            }
    return dstp


# ─── Load WEB_DB_bom_per_unit → grouped by product_code ─────────────────────

def load_bom_per_unit(wb: openpyxl.Workbook) -> Dict[str, List[Dict]]:
    """
    Returns {product_code: [
        {material_code, material_name, uom, qty_per_unit, unit_price, total_cost,
         product_name, is_qc}
    ]}
    """
    ws = wb["WEB_DB_bom_per_unit"]
    rows = list(ws.iter_rows(values_only=True))
    grouped: Dict[str, List[Dict]] = {}
    for row in rows[1:]:
        if not row or not row[0]:
            continue
        product_code = coerce_str(row[0])
        if not product_code:
            continue
        item = {
            "product_code":  product_code,
            "product_name":  coerce_str(row[1]),
            "material_code": coerce_str(row[2]),
            "material_name": coerce_str(row[3]),
            "uom":           coerce_str(row[4]),
            "qty_per_unit":  coerce_float(row[5]),
            "unit_price":    coerce_float(row[6]),
            "total_cost":    coerce_float(row[7]),
            "is_qc":         bool(row[8]) if row[8] and row[8] != 0 else False,
        }
        grouped.setdefault(product_code, []).append(item)
    return grouped


# ─── Load WEB_DB_cost_per_product → total cost map ───────────────────────────

def load_cost_map(wb: openpyxl.Workbook) -> Dict[str, float]:
    """Returns {product_code: total_material_cost}"""
    ws = wb["WEB_DB_cost_per_product"]
    rows = list(ws.iter_rows(values_only=True))
    cost_map: Dict[str, float] = {}
    for row in rows[1:]:
        if not row or not row[0]:
            continue
        code = coerce_str(row[0])
        cost = coerce_float(row[2])
        if code and cost is not None:
            cost_map[code] = cost
    return cost_map


# ─── DB product map builder ───────────────────────────────────────────────────

def build_product_maps_from_db(db_rows: List[Dict]) -> Tuple[Dict, Dict, Dict]:
    """
    db_rows: list of {id, sku, name, created_at}

    Returns:
      by_sku  = {sku_lower: id}
      by_name = {name_lower: [(id, created_at), ...]}  -- có thể nhiều
      by_barcode = {} (không dùng nếu DB không có barcode)
    """
    by_sku: Dict[str, str] = {}
    by_name: Dict[str, List[Tuple[str, Any]]] = {}

    for row in db_rows:
        pid = row["id"]
        sku = coerce_str(row.get("sku", "")).lower()
        name = coerce_str(row.get("name", ""))
        created_at = row.get("created_at")

        if sku:
            # Giữ lại SKU slug (Batch 1: TP-CA-PHE-...) và TP code (Batch 2: TP8938...)
            by_sku[sku] = pid
            # Cũng map SKU gốc không lower nếu có tiếng Việt
            by_sku[coerce_str(row.get("sku", ""))] = pid

        if name:
            key = name.lower().strip()
            by_name.setdefault(key, []).append((pid, created_at))

    return by_sku, by_name


# ─── Name normalizer cho fuzzy match ─────────────────────────────────────────

def norm(s: str) -> str:
    """Lowercase + strip + collapse whitespace"""
    return re.sub(r"\s+", " ", s.lower().strip())


# ─── Match product từ xref + DB maps ─────────────────────────────────────────

MatchResult = Tuple[Optional[str], str]  # (product_id_or_None, strategy_label)


def match_product(
    product_code: str,
    product_name_from_bom: str,
    xref: Dict[str, Dict[str, str]],
    dstp: Dict[str, Any],
    by_sku: Dict[str, str],
    by_name: Dict[str, List[Tuple[str, Any]]],
) -> MatchResult:
    """
    Returns (product_id, strategy) — product_id có thể None nếu orphan.
    """

    def best_from_name_map(candidate_name: str) -> Optional[str]:
        """Tìm trong by_name, nếu nhiều kết quả lấy cái tạo sớm nhất (Batch 1)."""
        if not candidate_name:
            return None
        key = norm(candidate_name)
        hits = by_name.get(key, [])
        if not hits:
            return None
        if len(hits) == 1:
            return hits[0][0]
        # Nhiều hit → ưu tiên tạo sớm nhất (Batch 1 = 26/4)
        sorted_hits = sorted(hits, key=lambda x: (x[1] is None, x[1]))
        return sorted_hits[0][0]

    # ── Step A: lookup xref (WEB_DoiChieuTen) ──
    ref = xref.get(product_code)

    if ref:
        # Priority: web_2025 → system → sx → misa
        # Try all alternate values for each field (handles duplicate xref rows)
        for all_key, label in [
            ("_all_web",    "xref_web"),
            ("_all_system", "xref_system"),
            ("_all_sx",     "xref_sx"),
            ("_all_misa",   "xref_misa"),
        ]:
            for cname in ref.get(all_key, []):
                if cname:
                    pid = best_from_name_map(cname)
                    if pid:
                        return (pid, label)

    # ── Step B: DSTP (short code) ──
    dstp_entry = dstp.get(product_code)
    if dstp_entry:
        for field, label in [
            ("name_web_2025", "dstp_web"),
            ("name_system",   "dstp_system"),
            ("name_sx",       "dstp_sx"),
        ]:
            cname = dstp_entry.get(field, "")
            if cname:
                pid = best_from_name_map(cname)
                if pid:
                    return (pid, label)

    # ── Step C: by_sku (TP8938... hoặc short code) ──
    sku_key = product_code.lower()
    if sku_key in by_sku:
        return (by_sku[sku_key], "sku_tp")
    # Try original case
    if product_code in by_sku:
        return (by_sku[product_code], "sku_tp")

    # ── Step D: product_name từ BOM sheet ──
    pid = best_from_name_map(product_name_from_bom)
    if pid:
        return (pid, "bom_name")

    # ── Orphan ──
    return (None, "orphan")


# ─── Match material ───────────────────────────────────────────────────────────

def match_material(
    material_code: str,
    material_name: str,
    by_sku: Dict[str, str],
    by_name: Dict[str, List[Tuple[str, Any]]],
) -> MatchResult:
    # Skip virtual materials
    if material_code in VIRTUAL_MATERIAL_CODES:
        return (None, "virtual_skip")

    # by_sku exact
    mc_lower = material_code.lower()
    if mc_lower in by_sku:
        return (by_sku[mc_lower], "mat_sku")
    if material_code in by_sku:
        return (by_sku[material_code], "mat_sku")

    # by_name fuzzy
    if material_name:
        key = norm(material_name)
        hits = by_name.get(key, [])
        if hits:
            sorted_hits = sorted(hits, key=lambda x: (x[1] is None, x[1]))
            return (sorted_hits[0][0], "mat_name")

    return (None, "mat_orphan")


# ─── SQL escaping ─────────────────────────────────────────────────────────────

def sq(s: str) -> str:
    """Escape single quotes for SQL string literal."""
    return s.replace("'", "''")


# ─── Generate SQL for one BOM ─────────────────────────────────────────────────

def gen_bom_sql(
    product_id: Optional[str],
    product_name: str,
    product_code: str,
    match_strategy: str,
    total_cost: Optional[float],
    items: List[Dict],  # list of {material_id?, material_code, material_name, qty, uom, mat_strategy}
) -> str:
    """
    Generate DO $$ ... $$ block cho 1 BOM.

    NOT NULL constraint handling:
    - product_id=None → wrapped trong IF block, bom_id gen nhưng KHÔNG insert vào DB
      (rule import_all_with_review_flags: vẫn giữ SQL để review, không silently drop)
    - material_id=None (orphan material) → bom_item row bị skip với RAISE NOTICE
      (bom header vẫn insert nếu product_id có)
    """
    cost_str = f"{total_cost:.2f}" if total_cost else "N/A"
    item_count_real = sum(1 for i in items if i.get("mat_strategy") not in ("virtual_skip",))
    orphan_items = [i for i in items if i.get("mat_strategy") == "mat_orphan"]
    virtual_items = [i for i in items if i.get("mat_strategy") == "virtual_skip"]
    matched_items = [i for i in items
                     if i.get("mat_strategy") not in ("virtual_skip", "mat_orphan")]

    notes_parts = [
        "Imported QLSX0724 27/4",
        f"code={product_code}",
        f"total_cost={cost_str}",
        f"items={item_count_real}",
        f"match={match_strategy}",
    ]
    if orphan_items:
        notes_parts.append(f"mat_orphan={len(orphan_items)}")
    if virtual_items:
        notes_parts.append(f"virtual_skip={len(virtual_items)}")
    notes = " | ".join(notes_parts)

    lines = []

    # ── Orphan product: comment-out với DO block raise notice ──
    if not product_id:
        lines.append(f"-- ⚠️ ORPHAN PRODUCT (skipped - product_id not found in DB)")
        lines.append(f"-- code={product_code}")
        lines.append(f"-- name={product_name}")
        lines.append(f"-- strategy=orphan | items={item_count_real}")
        lines.append(f"-- Fix: tìm product trong DB và link thủ công, hoặc chạy lại sau khi import product")
        for oi in orphan_items[:5]:  # show top 5 orphan materials
            lines.append(f"-- mat_orphan: code={oi['material_code']} name={oi['material_name'][:60]}")
        lines.append("-- [SQL commented out - uncomment sau khi resolve product_id]")
        lines.append("/*")
        # Still write the SQL body for reference
        lines.append("DO $$")
        lines.append("DECLARE v_bom_id UUID;")
        lines.append("BEGIN")
        lines.append(
            f"  INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)"
        )
        lines.append(
            f"  VALUES (gen_random_uuid(), '{TENANT_ID}', '<FILL_PRODUCT_ID>',"
            f" '{sq(product_name)}', '1.0', 1, 'raw_to_final', true, NOW(),"
            f" '{sq(notes)}')"
        )
        lines.append("  RETURNING id INTO v_bom_id;")
        if item_count_real > 0:
            lines.append("  -- bom_items omitted (resolve product_id first)")
        lines.append("END $$;")
        lines.append("*/")
        return "\n".join(lines)

    # ── Normal product: insert BOM + matched items ──
    if orphan_items:
        for oi in orphan_items:
            lines.append(f"-- ⚠️ ORPHAN MATERIAL (skipped): code={oi['material_code']} name={oi['material_name'][:60]}")

    lines.append("DO $$")
    lines.append("DECLARE v_bom_id UUID;")
    lines.append("BEGIN")

    # INSERT bom
    lines.append(
        f"  INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)"
    )
    lines.append(
        f"  VALUES (gen_random_uuid(), '{TENANT_ID}', '{product_id}',"
        f" '{sq(product_name)}', '1.0', 1, 'raw_to_final', true, NOW(),"
        f" '{sq(notes)}')"
    )
    lines.append("  RETURNING id INTO v_bom_id;")

    # INSERT bom_items — chỉ những item match được material_id (NOT NULL constraint)
    if matched_items:
        lines.append("")
        lines.append("  INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)")
        lines.append("  VALUES")
        item_sqls = []
        for item in matched_items:
            mid = item["material_id"]
            qty = item["qty"] if item["qty"] is not None else 0
            uom = sq(item.get("uom", ""))
            mat_notes = sq(f"{item['material_code']} | {item['material_name'][:50]}")
            item_sqls.append(
                f"    (gen_random_uuid(), v_bom_id, '{mid}', {qty:.6g}, '{uom}',"
                f" '{mat_notes}', 'ingredient')"
            )
        lines.append(",\n".join(item_sqls) + ";")
    elif item_count_real > 0:
        lines.append(f"  -- ⚠️ Tất cả {item_count_real} materials đều orphan, không insert bom_items")

    lines.append("END $$;")
    return "\n".join(lines)


# ─── Build DB product maps từ SQL query result (hoặc mock) ───────────────────

def fetch_db_products(db_url: str) -> List[Dict]:
    """Kết nối DB hoặc đọc CSV (csv:<path>) trả về list product rows."""
    if db_url.startswith('csv:'):
        import csv
        from datetime import datetime
        path = db_url[4:]
        rows = []
        with open(path, encoding='utf-8') as f:
            for row in csv.reader(f):
                if len(row) >= 4:
                    rows.append({
                        'id': row[0],
                        'sku': row[1] or None,
                        'name': row[3],
                        'product_type': 'finished_goods' if row[1].startswith('TP-') else 'material',
                        'day': datetime.now().date(),
                    })
        return rows
    try:
        import psycopg2
        import psycopg2.extras
    except ImportError:
        print("ERROR: psycopg2 chưa cài. Chạy: pip install psycopg2-binary", file=sys.stderr)
        sys.exit(1)

    sql = """
        SELECT id, sku, name, product_type, created_at::date AS day
        FROM products
        WHERE tenant_id = %s AND is_active = true
        ORDER BY created_at
    """
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(sql, (TENANT_ID,))
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        conn.close()
        return rows
    except Exception as e:
        print(f"ERROR: Không kết nối DB được: {e}", file=sys.stderr)
        sys.exit(1)


def apply_sql_to_db(db_url: str, sql_content: str) -> None:
    """Chạy SQL đã gen vào DB."""
    try:
        import psycopg2
    except ImportError:
        print("ERROR: psycopg2 chưa cài. Chạy: pip install psycopg2-binary", file=sys.stderr)
        sys.exit(1)

    try:
        conn = psycopg2.connect(db_url)
        conn.autocommit = False
        cur = conn.cursor()
        cur.execute(sql_content)
        conn.commit()
        cur.close()
        conn.close()
        print("OK: SQL applied thành công.")
    except Exception as e:
        print(f"ERROR: Apply SQL thất bại: {e}", file=sys.stderr)
        sys.exit(1)


# ─── Core processing ──────────────────────────────────────────────────────────

def process(
    wb: openpyxl.Workbook,
    db_rows: Optional[List[Dict]],
    mode: str,  # "inspect" | "dry_run" | "apply"
    out_sql: str,
    out_report: str,
) -> Dict[str, Any]:
    """
    Main processing. Returns report dict.
    db_rows=None → simulate (chỉ dùng tên từ Excel, không check DB).
    """
    print("Đọc Excel sheets...")
    xref = load_xref(wb)
    dstp = load_dstp(wb)
    bom_grouped = load_bom_per_unit(wb)
    cost_map = load_cost_map(wb)
    print(f"  xref (WEB_DoiChieuTen): {len(xref)} mã TP")
    print(f"  dstp (DSTP): {len(dstp)} mã")
    print(f"  bom_per_unit: {len(bom_grouped)} sản phẩm unique")
    print(f"  cost_per_product: {len(cost_map)} entries")

    # Build product maps
    if db_rows is not None:
        by_sku, by_name = build_product_maps_from_db(db_rows)
        print(f"  DB products: {len(db_rows)} rows, by_sku={len(by_sku)}, by_name={len(by_name)}")
    else:
        # Dry-run không có DB: xây name map giả từ xref+dstp để estimate
        by_sku = {}
        by_name = {}
        print("  DB: không kết nối (dry-run estimate mode)")

    # Stats counters
    prod_match_stats: Dict[str, int] = {}
    mat_match_stats: Dict[str, int] = {}
    orphan_products: List[Dict] = []
    orphan_materials: List[Dict] = []

    bom_sections: List[str] = []
    total_boms = 0
    total_bom_items = 0

    for product_code, rows in bom_grouped.items():
        product_name_from_bom = rows[0]["product_name"] if rows else ""

        # Match product
        prod_id, prod_strategy = match_product(
            product_code, product_name_from_bom, xref, dstp, by_sku, by_name
        )
        prod_match_stats[prod_strategy] = prod_match_stats.get(prod_strategy, 0) + 1

        if prod_id is None:
            orphan_products.append({
                "code": product_code,
                "name": product_name_from_bom,
                "strategy": prod_strategy,
            })

        # Match materials
        items_resolved: List[Dict] = []
        for row in rows:
            mat_code = row["material_code"]
            mat_name = row["material_name"]
            mat_id, mat_strategy = match_material(mat_code, mat_name, by_sku, by_name)
            mat_match_stats[mat_strategy] = mat_match_stats.get(mat_strategy, 0) + 1

            if mat_strategy == "mat_orphan":
                orphan_materials.append({
                    "code": mat_code,
                    "name": mat_name,
                    "product_code": product_code,
                })

            items_resolved.append({
                "material_id":    mat_id,
                "material_code":  mat_code,
                "material_name":  mat_name,
                "qty":            row["qty_per_unit"],
                "uom":            row["uom"],
                "mat_strategy":   mat_strategy,
            })

        # Gen SQL
        total_cost = cost_map.get(product_code)
        sql_block = gen_bom_sql(
            product_id=prod_id,
            product_name=product_name_from_bom,
            product_code=product_code,
            match_strategy=prod_strategy,
            total_cost=total_cost,
            items=items_resolved,
        )
        bom_sections.append(sql_block)
        total_boms += 1
        # Chỉ đếm bom_items thực sự sẽ được INSERT (product match + material match)
        if prod_id is not None:
            total_bom_items += sum(
                1 for i in items_resolved
                if i["mat_strategy"] not in ("virtual_skip", "mat_orphan")
            )

    # Assemble report
    matched_product_count = total_boms - len(orphan_products)
    report = {
        "generated_at": datetime.now().isoformat(),
        "excel_file": EXCEL_PATH,
        "mode": mode,
        "tenant_id": TENANT_ID,
        "stats": {
            "total_bom_products_in_excel": total_boms,
            "total_boms_will_insert": matched_product_count,
            "total_bom_items_will_insert": total_bom_items,
            "total_bom_items_in_excel": sum(
                1 for rows in bom_grouped.values() for _ in rows
                if True  # tất cả items (incl virtual)
            ),
            "product_match_strategy": prod_match_stats,
            "material_match_strategy": mat_match_stats,
            "orphan_products": len(orphan_products),
            "orphan_material_codes": len(set(m["code"] for m in orphan_materials)),
        },
        "orphan_products": orphan_products[:50],
        "orphan_materials": list({m["code"]: m for m in orphan_materials}.values())[:50],
    }

    return report, bom_sections


# ─── Inspect mode ────────────────────────────────────────────────────────────

def run_inspect(wb: openpyxl.Workbook, db_url: Optional[str]) -> None:
    print("\n" + "=" * 70)
    print("MODE: INSPECT — Phân tích match strategy (không gen SQL)")
    print("=" * 70)

    db_rows = fetch_db_products(db_url) if db_url else None
    report, _ = process(wb, db_rows, "inspect", "/dev/null", "/dev/null")

    stats = report["stats"]
    total_boms = stats["total_bom_products_in_excel"]
    print(f"\nTổng BOM product trong Excel: {total_boms}")
    print(f"Tổng BOM sẽ INSERT:           {stats['total_boms_will_insert']}")
    print(f"Tổng BOM items sẽ INSERT:     {stats['total_bom_items_will_insert']}")

    print("\n── Product match breakdown ──")
    for strategy, count in sorted(stats["product_match_strategy"].items(), key=lambda x: -x[1]):
        pct = 100 * count / max(total_boms, 1)
        flag = "✓" if "orphan" not in strategy else "⚠️"
        print(f"  {flag} {strategy:<20}: {count:>4}  ({pct:.1f}%)")

    print("\n── Material match breakdown ──")
    total_mat = sum(stats["material_match_strategy"].values())
    for strategy, count in sorted(stats["material_match_strategy"].items(), key=lambda x: -x[1]):
        pct = 100 * count / max(total_mat, 1)
        flag = "✓" if "orphan" not in strategy else "⚠️"
        print(f"  {flag} {strategy:<20}: {count:>4}  ({pct:.1f}%)")

    if report["orphan_products"]:
        print(f"\n── Top orphan products ({len(report['orphan_products'])} hiện thị tối đa 50) ──")
        for op in report["orphan_products"][:10]:
            print(f"  code={op['code']:30s}  name={op['name']}")

    if report["orphan_materials"]:
        unique_mat_orphans = {m["code"] for m in report["orphan_materials"]}
        print(f"\n── Top orphan materials ({len(unique_mat_orphans)} unique) ──")
        seen = set()
        for om in report["orphan_materials"][:10]:
            if om["code"] not in seen:
                print(f"  code={om['code']:20s}  name={om['name']}")
                seen.add(om["code"])

    print()
    if not db_url:
        print("NOTE: Không có DATABASE_URL → match stats là estimate (DB maps trống).")
        print("      Truyền DATABASE_URL để có stats chính xác hơn.")


# ─── Dry-run / Apply mode ─────────────────────────────────────────────────────

def run_generate(
    wb: openpyxl.Workbook,
    db_url: Optional[str],
    out_sql: str,
    out_report: str,
    apply: bool,
) -> None:
    mode = "apply" if apply else "dry_run"
    print(f"\nMode: {'APPLY → ghi vào DB' if apply else 'DRY-RUN → gen SQL'}")

    db_rows = fetch_db_products(db_url) if db_url else None
    report, bom_sections = process(wb, db_rows, mode, out_sql, out_report)

    # Assemble SQL file
    header = (
        f"-- =============================================================\n"
        f"-- import-excel-wave2-bom.py  |  {datetime.now().isoformat()}\n"
        f"-- Source: {EXCEL_PATH}\n"
        f"-- TENANT_ID: {TENANT_ID}\n"
        f"-- Total BOM products in Excel: {report['stats']['total_bom_products_in_excel']}\n"
        f"-- Total BOMs will INSERT: {report['stats']['total_boms_will_insert']}\n"
        f"-- Total BOM items will INSERT: {report['stats']['total_bom_items_will_insert']}\n"
        f"-- Orphan products (commented-out): {report['stats']['orphan_products']}\n"
        f"-- Orphan material codes: {report['stats']['orphan_material_codes']}\n"
        f"-- RULE: Orphan rows vẫn INSERT với NULL FK (review_flags mode)\n"
        f"-- =============================================================\n\n"
    )

    sql_content = header + "\n\n".join(bom_sections) + "\n"

    # Ghi file SQL
    try:
        with open(out_sql, "w", encoding="utf-8") as f:
            f.write(sql_content)
        print(f"SQL file: {out_sql}")
    except Exception as e:
        print(f"ERROR: Không ghi được SQL: {e}", file=sys.stderr)

    # Ghi report JSON
    try:
        with open(out_report, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2, default=str)
        print(f"Report JSON: {out_report}")
    except Exception as e:
        print(f"WARN: Không ghi được report JSON: {e}", file=sys.stderr)

    # Print summary
    stats = report["stats"]
    print("\n" + "=" * 65)
    print(f"{'BOM PRODUCTS TRONG EXCEL':<35}: {stats['total_bom_products_in_excel']}")
    print(f"{'BOM SẼ INSERT (matched)':<35}: {stats['total_boms_will_insert']}")
    print(f"{'BOM ITEMS SẼ INSERT':<35}: {stats['total_bom_items_will_insert']}")
    print(f"{'ORPHAN PRODUCTS (commented-out)':<35}: {stats['orphan_products']}")
    print(f"{'ORPHAN MATERIAL CODES':<35}: {stats['orphan_material_codes']}")
    print("\n── Product match strategy ──")
    for strategy, count in sorted(stats["product_match_strategy"].items(), key=lambda x: -x[1]):
        print(f"  {strategy:<20}: {count}")
    print("=" * 65)

    # Apply if requested
    if apply:
        if not db_url:
            print("ERROR: --apply yêu cầu DATABASE_URL env var.", file=sys.stderr)
            sys.exit(1)
        print("\nApplying SQL to DB...")
        apply_sql_to_db(db_url, sql_content)


# ─── CLI ─────────────────────────────────────────────────────────────────────

def main() -> int:
    parser = argparse.ArgumentParser(
        description="Import BOM từ QLSX0724.xlsm vào ERP DB"
    )
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--inspect",  action="store_true", help="In stats match strategy")
    group.add_argument("--dry-run",  action="store_true", help="Gen SQL ra file (mặc định)")
    group.add_argument("--apply",    action="store_true", help="Gen SQL + chạy vào DB")

    parser.add_argument("--file",    default=EXCEL_PATH,       help="Đường dẫn file Excel")
    parser.add_argument("--out",     default=DEFAULT_SQL_OUT,  help="Output SQL file")
    parser.add_argument("--report",  default=DEFAULT_REPORT_OUT, help="Output report JSON")

    args = parser.parse_args()

    # Default mode = dry-run
    if not args.inspect and not args.apply:
        args.dry_run = True

    db_url = os.environ.get("DATABASE_URL")

    # Load workbook
    wb = load_workbook(args.file)

    if args.inspect:
        run_inspect(wb, db_url)
    else:
        run_generate(
            wb=wb,
            db_url=db_url,
            out_sql=args.out,
            out_report=args.report,
            apply=args.apply,
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())
