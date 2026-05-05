#!/usr/bin/env python3
"""Wave 3 Bước 3 — Import NL/BB/Nhãn từ QLSX0724.xlsm với DEDUPE check."""
import openpyxl
import re
import csv
import subprocess
from datetime import datetime

EXCEL = "/Users/letri/Downloads/QLSX0724 (1).xlsm"
TENANT = "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f"
OUT = "/tmp/wave3-nl-bb-labels.sql"


def slugify(s):
    s = re.sub(r"[^A-Za-z0-9]+", "-", s.upper())
    return re.sub(r"-+", "-", s).strip("-")[:50]


def coerce(v):
    if v is None: return ""
    s = str(v).strip()
    return "" if s in ("0", "0.0", "None", "nan") else s


def fetch_existing():
    """Fetch products active hiện tại để check dedupe."""
    cmd = ['ssh', 'root@157.10.199.124',
           f"sudo -u postgres psql pos_db -tAF '|' -c \"SELECT COALESCE(LOWER(TRIM(name)),''), COALESCE(sku,'') FROM products WHERE tenant_id='{TENANT}' AND is_active=true\""]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    names, skus = set(), set()
    for line in res.stdout.strip().split('\n'):
        parts = line.split('|')
        if len(parts) >= 2:
            if parts[0]: names.add(parts[0])
            if parts[1]: skus.add(parts[1])
    return names, skus


def main():
    wb = openpyxl.load_workbook(EXCEL, read_only=True, data_only=True, keep_vba=False)
    print("Fetching existing products from DB...")
    existing_names, existing_skus = fetch_existing()
    print(f"  Active: {len(existing_names)} names, {len(existing_skus)} skus")

    sheets_config = [
        ("WEB_DB_materials", "material_code", "material_name", "uom", None, "purchase_price"),
        ("WEB_DB_packaging", "packaging_code", "name", "uom", None, "purchase_price"),
        ("WEB_DB_labels", "label_code", "label_name", "uom", "common_name", "purchase_price"),
    ]

    sql = [
        "-- Wave 3 Bước 3 — Import NL/BB/Nhãn (dedupe check trước insert)",
        f"-- Generated: {datetime.utcnow().isoformat()}",
        "BEGIN;",
        "",
    ]

    total_in, total_skip = 0, 0
    skip_log = []

    for sheet_name, code_col, name_col, uom_col, alt_name_col, price_col in sheets_config:
        ws = wb[sheet_name]
        rows = list(ws.iter_rows(values_only=True))
        headers = [str(h).strip() if h else "" for h in rows[0]]
        idx = {h: i for i, h in enumerate(headers)}
        data_rows = [r for r in rows[1:] if r and any(c not in (None, '') for c in r)]

        sql.append(f"\n-- Sheet {sheet_name}: {len(data_rows)} rows")
        in_count = skip_count = 0

        for row in data_rows:
            try:
                code = coerce(row[idx[code_col]])
                name = coerce(row[idx[name_col]])
                uom = coerce(row[idx[uom_col]]) if uom_col in idx else "kg"
                price = coerce(row[idx[price_col]]) if price_col in idx else "0"
            except (KeyError, IndexError):
                continue
            if not name:
                continue

            # DEDUPE check
            name_lower = name.lower().strip()
            sku = code if code else slugify(name)
            if name_lower in existing_names:
                skip_count += 1
                skip_log.append(f"  {sheet_name}/{sku}: duplicate name '{name[:40]}'")
                continue
            if sku in existing_skus:
                skip_count += 1
                skip_log.append(f"  {sheet_name}/{sku}: duplicate sku")
                continue

            existing_names.add(name_lower)
            existing_skus.add(sku)
            in_count += 1

            n_e = name.replace("'", "''")
            u_e = uom.replace("'", "''") or "kg"
            sku_e = sku.replace("'", "''")
            try:
                cost = float(price) if price else 0
            except ValueError:
                cost = 0

            # Category mapping
            n_lower = n_e.lower()
            if any(k in n_lower for k in ["bao bì", "thùng", "túi", "chai", "lon", "hộp", "bịch"]) and sheet_name != "WEB_DB_materials":
                cat_slug = "bao-bi"
            elif "nhãn" in n_lower or sheet_name == "WEB_DB_labels":
                cat_slug = "bao-bi"
            else:
                cat_slug = "nguyen-lieu-san-xuat"
            cat_clause = f"(SELECT id FROM categories WHERE tenant_id='{TENANT}' AND slug='{cat_slug}' LIMIT 1)"

            sql.append(f"""DO $$
DECLARE v_pid UUID; v_db UUID; v_branch UUID; v_wh UUID;
BEGIN
  INSERT INTO products (id, tenant_id, sku, name, unit, product_type,
    is_for_sale, is_for_purchase, is_for_production, is_for_teaching,
    cost_price, effective_from_date, catalog_main_category, category_id, is_active, created_at, lifecycle_note)
  VALUES (gen_random_uuid(), '{TENANT}', '{sku_e}', '{n_e}', '{u_e}', 'material',
    FALSE, TRUE, TRUE, FALSE,
    {cost}, CURRENT_DATE, 'MATERIAL_PRODUCTION', {cat_clause}, TRUE, NOW(),
    'Wave 3 reimport {sheet_name} — dedupe checked')
  RETURNING id INTO v_pid;

  SELECT id INTO v_db FROM databases WHERE is_active=true LIMIT 1;
  IF v_db IS NOT NULL THEN
    INSERT INTO product_databases (id, tenant_id, product_id, database_id, is_active, notes)
    VALUES (gen_random_uuid(), '{TENANT}', v_pid, v_db, true, 'Wave 3 NL link CSDL') ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO v_branch FROM branches WHERE branch_type='FACTORY' AND is_active=true LIMIT 1;
  IF v_branch IS NOT NULL THEN
    INSERT INTO branch_products (id, tenant_id, branch_id, product_id, link_purpose, is_active, notes)
    VALUES (gen_random_uuid(), '{TENANT}', v_branch, v_pid, 'production', true, 'Wave 3 NL NMVAT production') ON CONFLICT DO NOTHING;
  END IF;

  -- Routing kho theo loại (Letri 27/4): NL→NL-SX, Bao bì→BB-SX, Nhãn→NHAN
  SELECT w.id INTO v_wh FROM warehouses w
  WHERE w.code = CASE
    WHEN '{sheet_name}' = 'WEB_DB_labels' THEN 'NMVAT-NHAN'
    WHEN '{sheet_name}' = 'WEB_DB_packaging' THEN 'NMVAT-BB-SX'
    ELSE 'NMVAT-NL-SX'
  END AND w.is_active=true LIMIT 1;
  IF v_wh IS NOT NULL THEN
    INSERT INTO product_allowed_warehouses (product_id, warehouse_id, is_default)
    VALUES (v_pid, v_wh, true) ON CONFLICT DO NOTHING;
  END IF;
END $$;""")

        sql.append(f"-- {sheet_name}: inserted {in_count}, skipped duplicate {skip_count}")
        total_in += in_count
        total_skip += skip_count

    sql.extend([
        "",
        "-- Verify",
        "SELECT product_type, COUNT(*) FROM products WHERE is_active=true GROUP BY product_type ORDER BY product_type;",
        "",
        "COMMIT;",
    ])

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(sql))

    print(f"\nGenerated {OUT}")
    print(f"Total inserted: {total_in}")
    print(f"Total skipped: {total_skip}")
    print("\nFirst 20 skipped:")
    for s in skip_log[:20]:
        print(s)


if __name__ == "__main__":
    main()
