#!/usr/bin/env python3
"""Wave 3 — Import 108 TP đúng từ danh_sach_thanh_pham_nha_may.xlsx.

5 bước per SP:
1. Catalog (name, unit, specs, brand, cờ phép, thời hạn)
2. CSDL (link product_databases với VUA AN TOÀN 2026)
3. Chi nhánh (branch_products link NMVAT factory, link_purpose='sale')
4. Kho (product_allowed_warehouses link NMVAT-TP)
5. Danh mục (category_id theo brand → Trà / Bột Pha Chế / Cà Phê / Siro / ...)
"""
import openpyxl
import re
import sys
from datetime import datetime

EXCEL = "/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/danh_sach_thanh_pham_nha_may.xlsx"
TENANT = "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f"
OUT = "/tmp/wave3-108-tp.sql"


def slugify(s):
    s = s.upper()
    s = re.sub(r"[^A-Z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:50]


def categorize(name, brand):
    """Map → category slug theo brand + tên."""
    name_lower = name.lower()
    if "siro" in name_lower or "syrup" in name_lower:
        return "sirosafeking" if "safe king" in name_lower else "sirocl"
    if "cà phê" in name_lower or "cafe" in name_lower or "cafehè" in name_lower:
        return "ca-phe-rang-xay"
    if "bột" in name_lower:
        return "botsafeking" if "safe king" in name_lower else "botcl"
    if "trà" in name_lower or "olong" in name_lower or "hồng trà" in name_lower or "ceylon" in name_lower or "lục trà" in name_lower:
        if "espresso" in name_lower:
            return "traesp"
        if "túi lọc" in name_lower:
            return "trakkt"
        return "tracl"
    if "đường" in name_lower:
        return "duong"
    if "set trà sữa" in name_lower:
        return "trathh"
    if "hoa" in name_lower and ("trà" in name_lower or "atiso" in name_lower or "đậu biếc" in name_lower or "lài" in name_lower or "cúc" in name_lower):
        return "hoatra"
    return None  # NULL category


def main():
    wb = openpyxl.load_workbook(EXCEL, read_only=True, data_only=True)
    ws = wb["TenSPHoanThien"]
    rows = list(ws.iter_rows(values_only=True))[1:]

    sql_lines = [
        "-- Wave 3 Bước 2 — Import 108 TP đúng (re-import sau clean)",
        f"-- Generated: {datetime.utcnow().isoformat()}",
        f"-- TENANT: {TENANT}",
        "BEGIN;",
        "",
        "-- 5 bước cho mỗi TP:",
        "--   1. Catalog (products) — name + unit + specs + brand + cờ + thời hạn",
        "--   2. CSDL link (product_databases)",
        "--   3. Chi nhánh link (branch_products)",
        "--   4. Kho link (product_allowed_warehouses)",
        "--   5. Danh mục link (category_id)",
        "",
    ]

    seen_skus = set()
    sku_count = {}
    inserted = 0

    for row in rows:
        if not row or not row[0]:
            continue
        name = str(row[0]).strip()
        unit = str(row[1]).strip() if row[1] else "gói"
        specs = str(row[2]).strip() if row[2] else ""
        brand = str(row[3]).strip() if row[3] else ""
        if not name:
            continue

        # SKU unique: TP-<slug>; nếu trùng append _2, _3
        base_sku = "TP-" + slugify(name)
        if base_sku in seen_skus:
            sku_count[base_sku] = sku_count.get(base_sku, 1) + 1
            sku = f"{base_sku}-{sku_count[base_sku]}"
        else:
            sku = base_sku
            sku_count[base_sku] = 1
        seen_skus.add(sku)

        cat_slug = categorize(name, brand)
        cat_clause = f"(SELECT id FROM categories WHERE tenant_id='{TENANT}' AND slug='{cat_slug}' LIMIT 1)" if cat_slug else "NULL"

        n_esc = name.replace("'", "''")
        u_esc = unit.replace("'", "''")
        s_esc = specs.replace("'", "''")
        b_esc = brand.replace("'", "''")

        sql_lines.append(f"""
DO $$
DECLARE v_pid UUID; v_db UUID; v_branch UUID; v_wh UUID;
BEGIN
  -- 1. CATALOG
  INSERT INTO products (id, tenant_id, sku, name, brand, brand_name, unit, specifications, product_type,
    is_for_sale, is_for_purchase, is_for_production, is_for_teaching,
    effective_from_date, catalog_main_category, category_id, is_active, created_at, lifecycle_note)
  VALUES (gen_random_uuid(), '{TENANT}', '{sku}', '{n_esc}', '{b_esc}', '{b_esc}', '{u_esc}', '{s_esc}', 'finished_goods',
    TRUE, FALSE, TRUE, FALSE,
    CURRENT_DATE, 'GOODS_VAT_TRADING', {cat_clause}, TRUE, NOW(),
    'Wave 3 reimport 108 TP — file danh_sach_thanh_pham_nha_may.xlsx | brand: {b_esc} | quy cách: {s_esc}')
  RETURNING id INTO v_pid;

  -- 2. CSDL link
  SELECT id INTO v_db FROM databases WHERE is_active=true LIMIT 1;
  IF v_db IS NOT NULL THEN
    INSERT INTO product_databases (id, tenant_id, product_id, database_id, is_active, notes)
    VALUES (gen_random_uuid(), '{TENANT}', v_pid, v_db, true, 'Wave 3 auto-link CSDL VUA AN TOÀN 2026')
    ON CONFLICT (tenant_id, product_id, database_id) DO NOTHING;
  END IF;

  -- 3. Chi nhánh NMVAT
  SELECT id INTO v_branch FROM branches WHERE branch_type='FACTORY' AND is_active=true LIMIT 1;
  IF v_branch IS NOT NULL THEN
    INSERT INTO branch_products (id, tenant_id, branch_id, product_id, link_purpose, is_active, notes)
    VALUES (gen_random_uuid(), '{TENANT}', v_branch, v_pid, 'sale', true, 'Wave 3 auto-link NMVAT factory — sale purpose')
    ON CONFLICT (tenant_id, branch_id, product_id, link_purpose) DO NOTHING;
  END IF;

  -- 4. Kho NMVAT-TP (Kho Thành Phẩm) — schema chỉ có (product_id, warehouse_id) PK
  SELECT w.id INTO v_wh FROM warehouses w
  WHERE w.warehouse_type='PROD_FINISHED' AND w.code='NMVAT-TP' AND w.is_active=true LIMIT 1;
  IF v_wh IS NOT NULL THEN
    INSERT INTO product_allowed_warehouses (product_id, warehouse_id, is_default)
    VALUES (v_pid, v_wh, true)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;""")
        inserted += 1

    sql_lines.append("\n-- Verify")
    sql_lines.append("SELECT COUNT(*) AS tp_active_after FROM products WHERE is_active=true AND product_type='finished_goods';")
    sql_lines.append("SELECT COUNT(*) AS branch_links FROM branch_products WHERE is_active=true AND created_at::date=CURRENT_DATE;")
    sql_lines.append("SELECT COUNT(*) AS db_links FROM product_databases WHERE is_active=true AND created_at::date=CURRENT_DATE;")
    sql_lines.append("\nCOMMIT;")

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))
    print(f"Generated {OUT}: {inserted} TP DO blocks")


if __name__ == "__main__":
    main()
