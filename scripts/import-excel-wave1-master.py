#!/usr/bin/env python3
"""
import-excel-wave1-master.py
============================
Đọc 6 sheet master từ Excel ERP Wecha, validate dữ liệu, generate SQL INSERT.

Mặc định chỉ DRY-RUN (generate file SQL, KHÔNG apply vào DB).
Phải truyền --apply để thực sự chạy vào DB qua DATABASE_URL.

Usage:
    python3 import-excel-wave1-master.py --dry-run
    python3 import-excel-wave1-master.py --dry-run --sheet WEB_DB_suppliers
    python3 import-excel-wave1-master.py --apply   # cần env DATABASE_URL

Sheets được xử lý:
    WEB_DB_suppliers  → bảng suppliers
    WEB_DB_materials  → bảng products (product_type='material')
    WEB_DB_packaging  → bảng products (product_type='packaging')
    WEB_DB_labels     → WARNING: bảng labels chưa có trong DB
    WEB_DB_customers  → bảng customers (MERGE theo phone, dedup với KH có sẵn)
    WEB_DB_products   → bảng products (product_type='finished_goods')

NOTE: Script KHÔNG generate INSERT cho branch_products / customer_branches.
      Letri assign sau qua UI theo quy trình 4 bước vận hành.
"""

import argparse
import json
import os
import re
import sys
import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Optional, Tuple

try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl chưa cài. Chạy: pip install openpyxl", file=sys.stderr)
    sys.exit(1)

# ─── Constants ──────────────────────────────────────────────────────────────

DEFAULT_EXCEL = "/Users/letri/Downloads/QLSX0724 (1).xlsm"
DEFAULT_SQL_OUT = "/tmp/wave1-master-inserts.sql"
DEFAULT_REPORT_OUT = "/tmp/wave1-master-report.json"
TENANT_PLACEHOLDER = "$TENANT_ID$"

SHEET_CONFIGS = {
    "WEB_DB_suppliers": {
        "table": "suppliers",
        "pk_col": "supplier_code",      # column trong Excel
        "db_pk": "supplier_code",        # column trong DB
        "required": ["supplier_code", "supplier_name"],
        "warning": None,
    },
    "WEB_DB_materials": {
        "table": "products",
        "pk_col": "material_code",
        "db_pk": "sku",
        "required": ["material_code", "material_name"],
        "warning": None,
        "product_type": "material",
    },
    "WEB_DB_packaging": {
        "table": "products",
        "pk_col": "packaging_code",
        "db_pk": "sku",
        "required": ["packaging_code", "name"],
        "warning": None,
        "product_type": "packaging",
    },
    "WEB_DB_labels": {
        "table": "labels",
        "pk_col": "label_code",
        "db_pk": "label_code",
        "required": ["label_code", "label_name"],
        "warning": "WARNING: Bảng 'labels' chưa xác nhận tồn tại trong DB. Letri cần tạo migration trước khi apply SQL này.",
    },
    "WEB_DB_customers": {
        "table": "customers",
        "pk_col": "customer_code",
        "db_pk": "customer_code",
        "required": ["customer_code", "customer_name"],
        "warning": None,
    },
    "WEB_DB_products": {
        "table": "products",
        "pk_col": "product_code",
        "db_pk": "sku",
        "required": ["product_code", "name_system"],
        "warning": None,
        "product_type": "finished_goods",
    },
}

# ─── Helpers ─────────────────────────────────────────────────────────────────

def escape_sql_string(value: Any) -> str:
    """Escape single quotes cho SQL string literal."""
    if value is None:
        return "NULL"
    s = str(value).replace("'", "''")
    return f"'{s}'"


def to_sql_value(value: Any) -> str:
    """Convert Python value → SQL literal (NULL, số, string, bool)."""
    if value is None or (isinstance(value, str) and value.strip() == ""):
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, (date, datetime)):
        return f"'{value.isoformat()}'"
    return escape_sql_string(value)


def coerce_numeric(value: Any) -> Optional[float]:
    """Chuyển giá trị Excel → float, trả None nếu không phải số."""
    if value is None:
        return None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return float(value)
    try:
        cleaned = re.sub(r"[^\d.,\-]", "", str(value)).replace(",", ".")
        return float(cleaned) if cleaned else None
    except ValueError:
        return None


def coerce_str(value: Any) -> Optional[str]:
    """Chuyển giá trị Excel → str, trả None nếu rỗng / số 0."""
    if value is None:
        return None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if value == 0:
            return None  # số 0 từ IFERROR(...,0) trong Excel = trường trống
        return str(value)
    s = str(value).strip()
    return s if s else None


def coerce_phone(value: Any) -> Optional[str]:
    """Normalize phone number, trả None nếu rỗng hoặc 0. Schema cột phone VARCHAR(20) → cap 20 chars."""
    s = coerce_str(value)
    if not s or s == "0":
        return None
    # Xóa ký tự đặc biệt trừ +
    cleaned = re.sub(r"[^\d+]", "", s)
    if not cleaned:
        return None
    # Cap 20 ký tự (schema suppliers.phone, customers.phone đều VARCHAR(20)).
    # Excel có data dirty (vd NCCNL16 phone bị concat 22 chars) → truncate giữ 20 đầu.
    if len(cleaned) > 20:
        cleaned = cleaned[:20]
    return cleaned


def load_sheet_data(
    wb: openpyxl.Workbook,
    sheet_name: str,
) -> Tuple[List[str], List[Dict[str, Any]]]:
    """
    Đọc 1 sheet: row 1 = header, row 2+ = data.
    Trả về (headers, list_of_row_dicts).
    Bỏ qua row hoàn toàn trống.
    """
    ws = wb[sheet_name]
    rows = list(ws.iter_rows(min_row=1, values_only=True))
    if not rows:
        return [], []

    headers = [str(h).strip() if h is not None else f"col_{i}" for i, h in enumerate(rows[0])]
    data = []
    for row in rows[1:]:
        # Bỏ row toàn None
        if all(v is None for v in row):
            continue
        row_dict = {}
        for h, v in zip(headers, row):
            row_dict[h] = v
        # Bỏ row có PK trống (dấu hiệu Excel padding)
        if all(v is None or str(v).strip() == "" for v in row):
            continue
        data.append(row_dict)
    return headers, data


# ─── SQL generators ──────────────────────────────────────────────────────────

def gen_supplier_insert(row: Dict[str, Any]) -> str:
    supplier_code = escape_sql_string(coerce_str(row.get("supplier_code")))
    supplier_name = escape_sql_string(coerce_str(row.get("supplier_name")))
    address = to_sql_value(coerce_str(row.get("address")))
    phone = to_sql_value(coerce_phone(row.get("phone")))
    email = to_sql_value(coerce_str(row.get("email")))
    # Schema gaps: KHÔNG có cột website/payment_rule/short_name → dồn vào notes
    notes_parts = []
    for k in ("website", "short_name", "payment_rule"):
        v = coerce_str(row.get(k))
        if v:
            notes_parts.append(f"{k}: {v}")
    notes_str = " | ".join(notes_parts)
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_str = f"{flag} | {notes_str}" if notes_str else flag
    notes = to_sql_value(notes_str)

    # SCHEMA THỰC suppliers: id, tenant_id, name, code, contact_name, phone, email,
    # address, tax_code, bank_account, bank_name, debt_balance, notes, is_active,
    # created_at, zone, delivery_contact (KHÔNG có supplier_code/supplier_name/website/payment_rule)
    contact_name = to_sql_value(coerce_str(row.get("short_name")))
    return (
        f"INSERT INTO suppliers "
        f"(id, tenant_id, code, name, contact_name, address, phone, email, notes, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{supplier_code}, {supplier_name}, {contact_name}, {address}, {phone}, {email}, {notes}, "
        f"TRUE, NOW()"
        f") ON CONFLICT DO NOTHING;"
    )


def gen_product_material_insert(row: Dict[str, Any]) -> str:
    sku = escape_sql_string(coerce_str(row.get("material_code")))
    name = escape_sql_string(coerce_str(row.get("material_name")))
    unit = to_sql_value(coerce_str(row.get("uom")))
    cost_price = to_sql_value(coerce_numeric(row.get("purchase_price")))
    supplier_code = coerce_str(row.get("supplier_code_fk"))
    full_name = coerce_str(row.get("full_name_invoice"))
    notes_parts = []
    if full_name and full_name != coerce_str(row.get("material_name")):
        notes_parts.append(f"tên_HĐ: {full_name}")
    if supplier_code:
        notes_parts.append(f"NCC: {supplier_code}")
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_parts.insert(0, flag)
    note_str = " | ".join(notes_parts)
    lifecycle_note = to_sql_value(note_str)

    return (
        f"INSERT INTO products "
        f"(id, tenant_id, sku, name, unit, product_type, "
        f"is_for_sale, is_for_purchase, is_for_production, is_for_teaching, "
        f"cost_price, lifecycle_note, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{sku}, {name}, {unit}, 'material', "
        f"FALSE, TRUE, TRUE, FALSE, "
        f"{cost_price}, {lifecycle_note}, TRUE, NOW()"
        f") ON CONFLICT (tenant_id, sku) DO NOTHING;"
    )


def gen_product_packaging_insert(row: Dict[str, Any]) -> str:
    sku = escape_sql_string(coerce_str(row.get("packaging_code")))
    name = escape_sql_string(coerce_str(row.get("name")))
    unit = to_sql_value(coerce_str(row.get("uom")))
    cost_price = to_sql_value(coerce_numeric(row.get("purchase_price")))
    selling_price = to_sql_value(coerce_numeric(row.get("sale_price_pl")))
    supplier_code = coerce_str(row.get("supplier_code_fk"))
    full_name = coerce_str(row.get("full_name_invoice"))
    category = coerce_str(row.get("category"))
    notes_parts = []
    if full_name and full_name != coerce_str(row.get("name")):
        notes_parts.append(f"tên_HĐ: {full_name}")
    if supplier_code:
        notes_parts.append(f"NCC: {supplier_code}")
    if category:
        notes_parts.append(f"loại: {category}")
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_parts.insert(0, flag)
    lifecycle_note = to_sql_value(" | ".join(notes_parts))

    # product_type='material' với is_for_production để dùng làm bao bì SX
    return (
        f"INSERT INTO products "
        f"(id, tenant_id, sku, name, unit, product_type, "
        f"is_for_sale, is_for_purchase, is_for_production, is_for_teaching, "
        f"cost_price, selling_price, lifecycle_note, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{sku}, {name}, {unit}, 'material', "
        f"FALSE, TRUE, TRUE, FALSE, "
        f"{cost_price}, {selling_price}, {lifecycle_note}, TRUE, NOW()"
        f") ON CONFLICT (tenant_id, sku) DO NOTHING;"
    )


def gen_label_insert(row: Dict[str, Any]) -> str:
    # Bảng `labels` chưa tồn tại trong DB → import thành products với product_type='material' (nhãn = NL bao bì)
    sku = escape_sql_string(coerce_str(row.get("label_code")))
    name = escape_sql_string(coerce_str(row.get("label_name")))
    unit = to_sql_value(coerce_str(row.get("uom")))
    cost_price = to_sql_value(coerce_numeric(row.get("purchase_price")))
    common_name = coerce_str(row.get("common_name"))
    notes_parts = ["loại: NHÃN"]
    if common_name and common_name != coerce_str(row.get("label_name")):
        notes_parts.append(f"tên_chung: {common_name}")
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_parts.insert(0, flag)
    lifecycle_note = to_sql_value(" | ".join(notes_parts))

    return (
        f"INSERT INTO products "
        f"(id, tenant_id, sku, name, unit, product_type, "
        f"is_for_sale, is_for_purchase, is_for_production, is_for_teaching, "
        f"cost_price, lifecycle_note, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{sku}, {name}, {unit}, 'material', "
        f"FALSE, TRUE, TRUE, FALSE, "
        f"{cost_price}, {lifecycle_note}, TRUE, NOW()"
        f") ON CONFLICT (tenant_id, sku) DO NOTHING;"
    )


def gen_customer_insert(row: Dict[str, Any]) -> str:
    # Ưu tiên new_code/new_name nếu có, fallback về customer_code/customer_name
    customer_code_raw = coerce_str(row.get("new_code")) or coerce_str(row.get("customer_code"))
    customer_name_raw = coerce_str(row.get("new_name")) or coerce_str(row.get("customer_name"))

    customer_code = escape_sql_string(customer_code_raw)
    full_name = escape_sql_string(customer_name_raw)
    address = to_sql_value(coerce_str(row.get("address")))
    phone1 = to_sql_value(coerce_phone(row.get("phone1")))
    # Schema KHÔNG có phone2/branch/contact_person → dồn vào notes
    phone2 = coerce_phone(row.get("phone2"))
    branch = coerce_str(row.get("branch"))
    contact = coerce_str(row.get("contact_person"))
    notes_parts = ["nguồn: WEB_DB_customers QLSX0724 (NMVAT)"]
    if phone2:
        notes_parts.append(f"phone2: {phone2}")
    if branch:
        notes_parts.append(f"chi_nhánh_excel: {branch}")
    if contact:
        notes_parts.append(f"liên_hệ: {contact}")
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_parts.insert(0, flag)
    notes = to_sql_value(" | ".join(notes_parts))
    classification = "'wholesale_factory'"  # KH mua sỉ nhà máy NMVAT

    return (
        f"INSERT INTO customers "
        f"(id, tenant_id, customer_code, full_name, address, phone, classification, notes, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{customer_code}, {full_name}, {address}, {phone1}, {classification}, {notes}, 'true', NOW()"
        f") ON CONFLICT (tenant_id, customer_code) DO NOTHING;"
    )


def gen_product_finished_insert(row: Dict[str, Any]) -> str:
    # SKU = product_code (mã barcode/MISA hoặc nội bộ TPxxx)
    raw_code = coerce_str(row.get("product_code")) or ""
    sku = escape_sql_string(raw_code)
    # Nếu code là barcode 8938511025xxx → cũng lưu vào cột barcode
    barcode_val = raw_code if raw_code.startswith("8938") and len(raw_code) >= 12 else None
    barcode = to_sql_value(barcode_val)

    # Ưu tiên name_2025_web → name_system → name_production
    name_raw = (
        coerce_str(row.get("name_2025_web"))
        or coerce_str(row.get("name_system"))
        or coerce_str(row.get("name_production"))
        or "(không có tên)"
    )
    name = escape_sql_string(name_raw)
    unit = to_sql_value(coerce_str(row.get("uom")))
    cost_price = to_sql_value(coerce_numeric(row.get("price_pl")))
    selling_price = to_sql_value(coerce_numeric(row.get("price_retail")))

    # Dồn các cột không có trong schema vào lifecycle_note + specifications
    name_system = coerce_str(row.get("name_system"))
    name_production = coerce_str(row.get("name_production"))
    pack_spec = coerce_str(row.get("pack_spec"))
    outer_pack_spec = coerce_str(row.get("outer_pack_spec"))
    weight_kg = coerce_numeric(row.get("weight_kg"))
    category = coerce_str(row.get("category"))

    spec_parts = []
    if pack_spec: spec_parts.append(f"pack: {pack_spec}")
    if outer_pack_spec: spec_parts.append(f"thùng: {outer_pack_spec}")
    if weight_kg: spec_parts.append(f"{weight_kg}kg")
    specifications = to_sql_value(" | ".join(spec_parts))

    notes_parts = []
    if name_system and name_system != name_raw: notes_parts.append(f"tên_SX: {name_system}")
    if name_production and name_production != name_raw and name_production != name_system: notes_parts.append(f"tên_NM: {name_production}")
    if category: notes_parts.append(f"loại: {category}")
    flag = row.get("_dup_flag") or ""
    if flag:
        notes_parts.insert(0, flag)
    lifecycle_note = to_sql_value(" | ".join(notes_parts))

    return (
        f"INSERT INTO products "
        f"(id, tenant_id, sku, barcode, name, unit, specifications, product_type, "
        f"is_for_sale, is_for_purchase, is_for_production, is_for_teaching, "
        f"cost_price, selling_price, lifecycle_note, is_active, created_at) "
        f"VALUES ("
        f"gen_random_uuid(), '{TENANT_PLACEHOLDER}', "
        f"{sku}, {barcode}, {name}, {unit}, {specifications}, 'finished_goods', "
        f"TRUE, FALSE, TRUE, FALSE, "
        f"{cost_price}, {selling_price}, {lifecycle_note}, TRUE, NOW()"
        f") ON CONFLICT (tenant_id, sku) DO NOTHING;"
    )


# Map sheet → generator function
GENERATORS = {
    "WEB_DB_suppliers": gen_supplier_insert,
    "WEB_DB_materials": gen_product_material_insert,
    "WEB_DB_packaging": gen_product_packaging_insert,
    "WEB_DB_labels": gen_label_insert,
    "WEB_DB_customers": gen_customer_insert,
    "WEB_DB_products": gen_product_finished_insert,
}

# ─── Validation ───────────────────────────────────────────────────────────────

def validate_and_filter(
    sheet_name: str,
    headers: List[str],
    rows: List[Dict[str, Any]],
    supplier_codes: Optional[set] = None,
) -> Tuple[List[Dict[str, Any]], List[Dict[str, str]]]:
    """
    Validate rows, trả về (valid_rows, skip_log).
    skip_log = list of {row_num, pk, reason}.
    """
    config = SHEET_CONFIGS[sheet_name]
    pk_col = config["pk_col"]
    required_cols = config["required"]

    valid = []
    skipped = []
    seen_pks: Dict[str, int] = {}  # pk → row_num đầu tiên

    for idx, row in enumerate(rows, start=2):  # start=2 vì row 1 là header
        pk_raw = coerce_str(row.get(pk_col))

        # 1. Required field check
        missing = []
        for req in required_cols:
            val = coerce_str(row.get(req))
            if not val:
                missing.append(req)
        if missing:
            skipped.append({
                "row": idx,
                "pk": pk_raw or "(empty)",
                "reason": f"Required field(s) empty: {', '.join(missing)}",
            })
            continue

        # 2. PK not empty (should be caught above, double-check)
        if not pk_raw:
            skipped.append({"row": idx, "pk": "(empty)", "reason": "PK column empty"})
            continue

        # 3. Duplicate PK trong sheet — Letri rule 27/4: KHÔNG skip, flag để staff review
        # Vì DB có UNIQUE (tenant_id, sku/code), ON CONFLICT DO NOTHING sẽ giữ row đầu
        # Row sau cùng SKU sẽ bị DB skip — nhưng vẫn add flag vào row đầu để biết
        if pk_raw in seen_pks:
            # Tìm row đầu trong valid để gắn flag
            for v in valid:
                if coerce_str(v.get(pk_col)) == pk_raw:
                    existing_flag = v.get("_dup_flag") or ""
                    new_flag = f"⚠️ NGHI VẤN TRÙNG MÃ trong Excel (row {seen_pks[pk_raw]} & {idx})"
                    v["_dup_flag"] = (existing_flag + " | " + new_flag).strip(" |") if existing_flag else new_flag
                    break
            skipped.append({
                "row": idx,
                "pk": pk_raw,
                "reason": f"Duplicate PK — đánh cờ row {seen_pks[pk_raw]} (DB ON CONFLICT skip row này)",
            })
            continue
        seen_pks[pk_raw] = idx

        # 4. FK orphan check (chỉ cho materials + packaging)
        if sheet_name in ("WEB_DB_materials", "WEB_DB_packaging") and supplier_codes is not None:
            fk = coerce_str(row.get("supplier_code_fk"))
            if fk and fk not in supplier_codes:
                # Warning (không skip — supplier có thể import sau)
                print(
                    f"  [WARN] {sheet_name} row {idx} pk={pk_raw}: "
                    f"supplier_code_fk='{fk}' không có trong suppliers sheet. "
                    f"supplier_code_ref sẽ là NULL trong SQL.",
                    file=sys.stderr,
                )
                row["_fk_warning"] = True

        valid.append(row)

    return valid, skipped


# ─── Main ────────────────────────────────────────────────────────────────────

def process_sheet(
    wb: openpyxl.Workbook,
    sheet_name: str,
    supplier_codes: Optional[set] = None,
) -> Tuple[List[str], List[Dict[str, str]], int]:
    """
    Xử lý 1 sheet: đọc → validate → generate SQL.
    Trả về (sql_lines, skip_log, parsed_count).
    """
    config = SHEET_CONFIGS[sheet_name]
    generator = GENERATORS[sheet_name]

    if config.get("warning"):
        print(f"  [WARNING] {config['warning']}", file=sys.stderr)

    headers, rows = load_sheet_data(wb, sheet_name)
    if not rows:
        print(f"  [INFO] {sheet_name}: không có data rows.", file=sys.stderr)
        return [], [], 0

    parsed_count = len(rows)
    valid_rows, skipped = validate_and_filter(sheet_name, headers, rows, supplier_codes)

    sql_lines = []
    for row in valid_rows:
        try:
            sql = generator(row)
            sql_lines.append(sql)
        except Exception as e:
            pk = coerce_str(row.get(config["pk_col"]))
            print(f"  [ERROR] {sheet_name} pk={pk}: generate SQL lỗi: {e}", file=sys.stderr)
            skipped.append({"row": "?", "pk": pk or "?", "reason": f"Generate error: {e}"})

    return sql_lines, skipped, parsed_count


def build_summary_table(report: Dict) -> str:
    """In bảng tóm tắt đẹp ra stdout."""
    lines = [
        "",
        "=" * 75,
        f"{'Sheet':<30} {'Parsed':>8} {'Valid':>8} {'Skipped':>8}",
        "-" * 75,
    ]
    total_parsed = total_valid = total_skipped = 0
    for sheet, stats in report["sheets"].items():
        parsed = stats["parsed"]
        skipped = stats["skipped"]
        valid = parsed - skipped
        lines.append(f"  {sheet:<28} {parsed:>8} {valid:>8} {skipped:>8}")
        total_parsed += parsed
        total_valid += valid
        total_skipped += skipped
    lines += [
        "-" * 75,
        f"  {'TOTAL':<28} {total_parsed:>8} {total_valid:>8} {total_skipped:>8}",
        "=" * 75,
        "",
    ]
    return "\n".join(lines)


def run(args: argparse.Namespace) -> int:
    excel_path = args.file
    out_sql = args.out
    out_report = args.report
    dry_run = not args.apply
    only_sheet = args.sheet

    print(f"Excel: {excel_path}")
    print(f"Mode : {'DRY-RUN (chỉ generate SQL)' if dry_run else 'APPLY (ghi vào DB)'}")
    print(f"SQL output: {out_sql}")
    print()

    # Load workbook
    if not os.path.exists(excel_path):
        print(f"ERROR: Không tìm thấy file: {excel_path}", file=sys.stderr)
        return 1

    try:
        wb = openpyxl.load_workbook(excel_path, read_only=True, keep_vba=True, data_only=True)
    except Exception as e:
        print(f"ERROR: Không mở được Excel: {e}", file=sys.stderr)
        return 1

    # Xác định sheets cần xử lý
    sheets_to_process = list(SHEET_CONFIGS.keys())
    if only_sheet:
        if only_sheet not in SHEET_CONFIGS:
            print(
                f"ERROR: Sheet '{only_sheet}' không được hỗ trợ. "
                f"Hợp lệ: {', '.join(SHEET_CONFIGS.keys())}",
                file=sys.stderr,
            )
            return 1
        sheets_to_process = [only_sheet]

    # Đọc supplier codes trước (để validate FK cho materials/packaging)
    supplier_codes: set = set()
    if "WEB_DB_suppliers" in sheets_to_process or any(
        s in sheets_to_process for s in ("WEB_DB_materials", "WEB_DB_packaging")
    ):
        _, supplier_rows = load_sheet_data(wb, "WEB_DB_suppliers")
        for r in supplier_rows:
            code = coerce_str(r.get("supplier_code"))
            if code:
                supplier_codes.add(code)

    # Generate SQL
    all_sql_sections: List[str] = []
    report: Dict[str, Any] = {
        "generated_at": datetime.now().isoformat(),
        "excel_file": excel_path,
        "mode": "dry-run" if dry_run else "apply",
        "tenant_id_placeholder": TENANT_PLACEHOLDER,
        "sheets": {},
    }

    gen_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    header_comment = (
        f"-- =============================================================\n"
        f"-- Wave 1 Master INSERT — generated {gen_time}\n"
        f"-- Source: {excel_path}\n"
        f"-- TENANT_ID: replace '{TENANT_PLACEHOLDER}' với UUID thật trước khi apply\n"
        f"-- DRY-RUN: {dry_run}\n"
        f"-- =============================================================\n"
    )

    for sheet_name in sheets_to_process:
        config = SHEET_CONFIGS[sheet_name]
        print(f"Processing {sheet_name} → {config['table']} ...")

        sql_lines, skipped, parsed = process_sheet(wb, sheet_name, supplier_codes)
        valid_count = len(sql_lines)
        skip_count = len(skipped)

        report["sheets"][sheet_name] = {
            "table": config["table"],
            "parsed": parsed,
            "valid": valid_count,
            "skipped": skip_count,
            "skip_details": skipped[:50],  # cap tại 50 để file JSON không quá lớn
            "warning": config.get("warning"),
        }

        if skipped:
            for s in skipped[:10]:  # hiện tối đa 10 lỗi mỗi sheet
                print(f"  SKIP row={s['row']} pk={s['pk']}: {s['reason']}", file=sys.stderr)
            if len(skipped) > 10:
                print(f"  ... và {len(skipped) - 10} row bị skip khác (xem report JSON)", file=sys.stderr)

        section_lines = [
            f"\n-- ─── {sheet_name} → {config['table']} ───────────────────────────────────",
            f"-- Parsed: {parsed} | Valid: {valid_count} | Skipped: {skip_count}",
        ]
        if config.get("warning"):
            section_lines.append(f"-- !! {config['warning']}")
        section_lines.extend(sql_lines)
        all_sql_sections.append("\n".join(section_lines))

        print(f"  -> parsed={parsed}, valid={valid_count}, skipped={skip_count}")

    # Ghi file SQL
    sql_output = (
        header_comment
        + "\nBEGIN;\n"
        + "\n".join(all_sql_sections)
        + "\n\nCOMMIT;\n"
    )

    try:
        with open(out_sql, "w", encoding="utf-8") as f:
            f.write(sql_output)
        print(f"\nSQL file: {out_sql}")
    except Exception as e:
        print(f"ERROR: Không ghi được SQL file: {e}", file=sys.stderr)
        return 1

    # Ghi report JSON
    try:
        with open(out_report, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        print(f"Report JSON: {out_report}")
    except Exception as e:
        print(f"WARN: Không ghi được report JSON: {e}", file=sys.stderr)

    # In bảng tóm tắt
    print(build_summary_table(report))

    # Apply vào DB nếu --apply
    if not dry_run:
        db_url = os.environ.get("DATABASE_URL")
        if not db_url:
            print(
                "ERROR: --apply yêu cầu biến môi trường DATABASE_URL. "
                "Ví dụ: DATABASE_URL=postgresql://user:pass@host/db python3 ...",
                file=sys.stderr,
            )
            return 1
        try:
            import psycopg2  # type: ignore
        except ImportError:
            print("ERROR: psycopg2 chưa cài. Chạy: pip install psycopg2-binary", file=sys.stderr)
            return 1

        print("Đang apply SQL vào DB ...")
        try:
            conn = psycopg2.connect(db_url)
            conn.autocommit = False
            cur = conn.cursor()

            # Thay TENANT_ID placeholder
            tenant_id = os.environ.get("TENANT_ID")
            if not tenant_id:
                print(
                    "ERROR: --apply yêu cầu biến TENANT_ID (UUID). "
                    "Chạy: SELECT id FROM tenants LIMIT 1;",
                    file=sys.stderr,
                )
                conn.close()
                return 1

            final_sql = sql_output.replace(TENANT_PLACEHOLDER, tenant_id)
            cur.execute(final_sql)
            conn.commit()
            print("Apply thành công.")
            cur.close()
            conn.close()
        except Exception as e:
            print(f"ERROR: Apply DB thất bại: {e}", file=sys.stderr)
            return 1

    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Import Excel master sheets → generate SQL INSERT cho ERP Wecha",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument(
        "--file",
        default=DEFAULT_EXCEL,
        metavar="PATH",
        help=f"Đường dẫn file Excel (default: {DEFAULT_EXCEL})",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        default=True,
        help="Chỉ generate SQL, KHÔNG apply vào DB (default: True)",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        default=False,
        help="Apply SQL vào DB (cần env DATABASE_URL + TENANT_ID)",
    )
    parser.add_argument(
        "--sheet",
        metavar="SHEET_NAME",
        default=None,
        help=f"Chỉ xử lý 1 sheet. Hợp lệ: {', '.join(SHEET_CONFIGS.keys())}",
    )
    parser.add_argument(
        "--out",
        default=DEFAULT_SQL_OUT,
        metavar="PATH",
        help=f"Đường dẫn file SQL output (default: {DEFAULT_SQL_OUT})",
    )
    parser.add_argument(
        "--report",
        default=DEFAULT_REPORT_OUT,
        metavar="PATH",
        help=f"Đường dẫn report JSON (default: {DEFAULT_REPORT_OUT})",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    sys.exit(run(args))
