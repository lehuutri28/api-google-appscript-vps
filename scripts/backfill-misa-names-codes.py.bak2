#!/usr/bin/env python3
"""
Backfill MISA product names and codes from 2 accounting files.

Files:
  1. 20260414 Danh_sach_hang_hoa_dich_vu.xlsx (738 rows, TK 156 — imported goods)
  2. 20260417 Danh_sach_hang_hoa_dich_vu Bo Sung.xlsx (836 rows, TK 155 — Wecha TP)

Output:
  - /tmp/wave2-misa-backfill.sql (executable SQL with ON CONFLICT idempotent)
  - /tmp/wave2-misa-report.json (detailed matching stats)

Matching logic:
  1. Load products from DB (barcode, SKU, name)
  2. For each MISA row:
     a. If barcode pattern (8-13 digits): match via barcode → by_sku_clean → by_name
     b. If text pattern (AOTHUN, BB0005): match via SKU → by_name
  3. Generate INSERT with ON CONFLICT for idempotence
"""

import re
import sys
import json
import argparse
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Set, Tuple, Optional
import openpyxl

TENANT_ID = "2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f"
BARCODE_PATTERN = re.compile(r"^\d{8,13}$")
OUTPUT_SQL = Path("/tmp/wave2-misa-backfill.sql")
OUTPUT_REPORT = Path("/tmp/wave2-misa-report.json")


def escape_sql_string(s: Optional[str]) -> str:
    """Escape SQL string for single-quote context."""
    if s is None:
        return "NULL"
    s = str(s).replace("'", "''")
    return f"'{s}'"


def is_barcode(code: str) -> bool:
    """Check if code matches barcode pattern (8-13 digits)."""
    return bool(BARCODE_PATTERN.match(str(code).strip()))


def clean_sku(sku: str) -> str:
    """Remove TP/NL prefix for matching."""
    sku = str(sku).strip()
    # Remove "TP" or "NL" prefix if present
    if sku.startswith("TP"):
        return sku[2:]
    if sku.startswith("NL"):
        return sku[2:]
    return sku


class MisaBackfiller:
    def __init__(self):
        self.by_barcode: Dict[str, List[Tuple[str, str, str, datetime]]] = {}  # code → [(id, name, sku, created_at), ...]
        self.by_sku_clean: Dict[str, List[Tuple[str, str, str, datetime]]] = {}  # sku → [(id, name, sku, created_at), ...]
        self.by_name_lower: Dict[str, List[Tuple[str, str, str, datetime]]] = {}  # lower(name) → [(id, name, sku, created_at), ...]

        self.inserts_names: List[str] = []
        self.inserts_codes: List[str] = []
        self.orphans: List[Dict] = []
        self.matches: List[Dict] = []

    def load_products(self, products_data: List[Dict]):
        """Build lookup maps from product list."""
        for p in products_data:
            pid = p['id']
            name = p['name']
            barcode = p['barcode']
            sku = p['sku']
            created_at = p['created_at']

            # Index by barcode if exists
            if barcode:
                bc = str(barcode).strip()
                if bc not in self.by_barcode:
                    self.by_barcode[bc] = []
                self.by_barcode[bc].append((pid, name, sku, created_at))

            # Index by clean SKU
            if sku:
                sku_clean = clean_sku(sku)
                if sku_clean not in self.by_sku_clean:
                    self.by_sku_clean[sku_clean] = []
                self.by_sku_clean[sku_clean].append((pid, name, sku, created_at))

            # Index by name (lowercase)
            name_lower = str(name).lower().strip() if name else ""
            if name_lower:
                if name_lower not in self.by_name_lower:
                    self.by_name_lower[name_lower] = []
                self.by_name_lower[name_lower].append((pid, name, sku, created_at))

    def find_product(self, misa_code: str, misa_name: str) -> Optional[Tuple[str, str, str]]:
        """Match MISA row to product. Returns (product_id, matched_via, matched_product_name)."""
        candidates: List[Tuple[str, str, str, datetime, str]] = []  # (id, name, sku, created_at, matched_via)

        # Try barcode pattern first
        if is_barcode(misa_code):
            # Match 1: exact barcode
            if misa_code in self.by_barcode:
                for pid, pname, psku, created_at in self.by_barcode[misa_code]:
                    candidates.append((pid, pname, psku, created_at, "barcode_exact"))

            # Match 2: barcode via clean SKU (TP prefix case)
            sku_clean = clean_sku(misa_code)
            if sku_clean in self.by_sku_clean:
                for pid, pname, psku, created_at in self.by_sku_clean[sku_clean]:
                    candidates.append((pid, pname, psku, created_at, "barcode_via_sku_clean"))
        else:
            # Text pattern: match via SKU first
            sku_clean = clean_sku(misa_code)
            if sku_clean in self.by_sku_clean:
                for pid, pname, psku, created_at in self.by_sku_clean[sku_clean]:
                    candidates.append((pid, pname, psku, created_at, "text_sku_match"))

        # Fallback: match via name (case-insensitive)
        misa_name_lower = str(misa_name).lower().strip() if misa_name else ""
        if misa_name_lower and not candidates:
            if misa_name_lower in self.by_name_lower:
                for pid, pname, psku, created_at in self.by_name_lower[misa_name_lower]:
                    candidates.append((pid, pname, psku, created_at, "name_fallback"))

        if not candidates:
            return None

        # Prefer earliest created product (Batch 1 = 108 TP already refined)
        candidates.sort(key=lambda x: x[3])  # sort by created_at
        pid, pname, psku, _, matched_via = candidates[0]
        return (pid, pname, matched_via)

    def process_row(self, row_idx: int, misa_code: str, misa_name: str, unit: str, tk: str, file_date: str) -> bool:
        """Process 1 MISA row. Return True if matched."""
        misa_code = str(misa_code).strip() if misa_code else ""
        misa_name = str(misa_name).strip() if misa_name else ""
        unit = str(unit).strip() if unit else ""
        tk = str(tk).strip() if tk else ""

        if not misa_code or not misa_name:
            return False

        result = self.find_product(misa_code, misa_name)
        if not result:
            self.orphans.append({
                "row": row_idx,
                "misa_code": misa_code,
                "misa_name": misa_name,
                "tk": tk,
                "unit": unit,
                "file": file_date
            })
            return False

        product_id, product_name, matched_via = result

        self.matches.append({
            "row": row_idx,
            "misa_code": misa_code,
            "misa_name": misa_name,
            "product_id": product_id,
            "product_name": product_name,
            "matched_via": matched_via,
            "tk": tk,
            "unit": unit,
            "file": file_date
        })

        # Generate INSERT product_names
        insert_name = (
            f"INSERT INTO product_names "
            f"(id, tenant_id, product_id, name_type, name_value, source, last_synced_at, is_canonical, notes) "
            f"VALUES (gen_random_uuid(), {escape_sql_string(TENANT_ID)}, {escape_sql_string(product_id)}, "
            f"'misa', {escape_sql_string(misa_name)}, {escape_sql_string(f'MISA file {file_date}')}, NOW(), false, "
            f"{escape_sql_string(f'TK Kho: {tk}, ĐVT: {unit}')})\n"
            f"ON CONFLICT (tenant_id, product_id, name_type) DO UPDATE\n"
            f"  SET name_value = EXCLUDED.name_value, last_synced_at = NOW(), notes = EXCLUDED.notes;"
        )
        self.inserts_names.append(insert_name)

        # Generate INSERT product_codes
        # Always insert misa code
        insert_code_misa = (
            f"INSERT INTO product_codes "
            f"(id, tenant_id, product_id, code_type, code_value, source, is_primary, notes) "
            f"VALUES (gen_random_uuid(), {escape_sql_string(TENANT_ID)}, {escape_sql_string(product_id)}, "
            f"'misa', {escape_sql_string(misa_code)}, {escape_sql_string(f'MISA file {file_date}')}, false, NULL)\n"
            f"ON CONFLICT (tenant_id, code_type, code_value) DO NOTHING;"
        )
        self.inserts_codes.append(insert_code_misa)

        # If barcode pattern, also insert as barcode
        if is_barcode(misa_code):
            insert_code_barcode = (
                f"INSERT INTO product_codes "
                f"(id, tenant_id, product_id, code_type, code_value, source, is_primary, notes) "
                f"VALUES (gen_random_uuid(), {escape_sql_string(TENANT_ID)}, {escape_sql_string(product_id)}, "
                f"'barcode', {escape_sql_string(misa_code)}, {escape_sql_string(f'MISA file {file_date}')}, false, NULL)\n"
                f"ON CONFLICT (tenant_id, code_type, code_value) DO NOTHING;"
            )
            self.inserts_codes.append(insert_code_barcode)

        return True

    def read_excel(self, file_path: Path) -> List[Tuple[int, str, str, str, str]]:
        """Read MISA Excel file. Return list of (row_idx, code, name, unit, tk)."""
        wb = openpyxl.load_workbook(file_path)
        ws = wb.active

        rows = []
        # Data starts at row 5 (skip header rows 1-4)
        for i in range(5, ws.max_row + 1):
            code = ws[f'B{i}'].value
            name = ws[f'C{i}'].value
            unit = ws[f'G{i}'].value
            tk = ws[f'J{i}'].value

            if code and name:
                rows.append((i, code, name, unit, tk))

        return rows

    def generate_sql(self) -> str:
        """Generate SQL script."""
        sql = [
            "-- Wave 2: MISA Backfill (product_names + product_codes)",
            f"-- Generated: {datetime.now().isoformat()}",
            f"-- Total matches: {len(self.matches)}",
            f"-- Total orphans: {len(self.orphans)}",
            "-- Idempotent: ON CONFLICT ensures safe re-run",
            "",
            "BEGIN;",
            ""
        ]

        sql.extend(self.inserts_names)
        sql.append("")
        sql.extend(self.inserts_codes)

        sql.extend(["", "COMMIT;", ""])

        return "\n".join(sql)

    def generate_report(self) -> Dict:
        """Generate detailed report."""
        return {
            "timestamp": datetime.now().isoformat(),
            "summary": {
                "total_misa_rows": len(self.matches) + len(self.orphans),
                "total_matches": len(self.matches),
                "total_orphans": len(self.orphans),
                "match_rate_pct": round(100 * len(self.matches) / (len(self.matches) + len(self.orphans)), 2) if (len(self.matches) + len(self.orphans)) > 0 else 0,
                "product_names_inserts": len(self.inserts_names),
                "product_codes_inserts": len(self.inserts_codes),
                "match_breakdown": self._match_breakdown(),
            },
            "top_orphans": self.orphans[:10],
        }

    def _match_breakdown(self) -> Dict[str, int]:
        """Count matches by matched_via."""
        breakdown = {}
        for m in self.matches:
            via = m.get('matched_via', 'unknown')
            breakdown[via] = breakdown.get(via, 0) + 1
        return breakdown


def main():
    parser = argparse.ArgumentParser(description="Backfill MISA product names and codes")
    parser.add_argument("--inspect", action="store_true", help="Inspect files and show stats")
    parser.add_argument("--dry-run", action="store_true", default=True, help="Generate SQL without applying (default)")
    parser.add_argument("--apply", action="store_true", help="Apply SQL to database (REQUIRES --confirm)")
    parser.add_argument("--confirm", action="store_true", help="Confirm database modification")
    args = parser.parse_args()

    file1 = Path("/Users/letri/Desktop/CEO/QUANLY/QL-KETOAN/danhsachketoanbao/20260414 Danh_sach_hang_hoa_dich_vu.xlsx")
    file2 = Path("/Users/letri/Desktop/CEO/QUANLY/QL-KETOAN/danhsachketoanbao/20260417 Danh_sach_hang_hoa_dich_vu Bo Sung.xlsx")

    if not file1.exists() or not file2.exists():
        print(f"ERROR: Missing input files", file=sys.stderr)
        sys.exit(1)

    # =========================================================================
    # Fetch real products from production DB qua SSH
    # =========================================================================
    import subprocess
    print("=== Fetching products từ production DB qua SSH... ===")
    cmd = """ssh root@157.10.199.124 "sudo -u postgres psql pos_db -tAF '|' -c \\"SELECT id, COALESCE(name,''), COALESCE(barcode,''), COALESCE(sku,''), created_at::date FROM products WHERE tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f' AND is_active=true\\" 2>/dev/null" """
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=60)
    real_products = []
    for line in result.stdout.strip().split('\n'):
        parts = line.split('|')
        if len(parts) >= 5:
            try:
                d = datetime.strptime(parts[4].strip(), '%Y-%m-%d')
            except Exception:
                d = datetime(2026, 1, 1)
            real_products.append({
                'id': parts[0].strip(),
                'name': parts[1].strip(),
                'barcode': parts[2].strip() or None,
                'sku': parts[3].strip() or None,
                'created_at': d,
            })

    backfiller = MisaBackfiller()
    backfiller.load_products(real_products)

    print(f"=== MISA Backfill: Inspect Mode ===\n")
    print(f"Loaded {len(real_products)} real products from DB")

    # Read files
    rows1 = backfiller.read_excel(file1)
    rows2 = backfiller.read_excel(file2)
    print(f"File 1: {len(rows1)} data rows")
    print(f"File 2: {len(rows2)} data rows")
    print(f"Total: {len(rows1) + len(rows2)} MISA rows\n")

    if args.inspect:
        print("Sample rows from File 1:")
        for i, (row_idx, code, name, unit, tk) in enumerate(rows1[:3]):
            print(f"  Row {row_idx}: code={code}, name={name[:60]}..., tk={tk}")

        print("\nSample rows from File 2:")
        for i, (row_idx, code, name, unit, tk) in enumerate(rows2[:3]):
            print(f"  Row {row_idx}: code={code}, name={name[:60]}..., tk={tk}")
        print()

    # Process all rows
    for row_idx, code, name, unit, tk in rows1:
        backfiller.process_row(row_idx, code, name, unit, tk, "20260414")

    for row_idx, code, name, unit, tk in rows2:
        backfiller.process_row(row_idx, code, name, unit, tk, "20260417")

    # Generate outputs
    report = backfiller.generate_report()
    sql = backfiller.generate_sql()

    # Write report
    OUTPUT_REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f"\n=== REPORT ===")
    print(f"Total MISA rows: {report['summary']['total_misa_rows']}")
    print(f"Matches: {report['summary']['total_matches']}")
    print(f"Orphans: {report['summary']['total_orphans']}")
    print(f"Match rate: {report['summary']['match_rate_pct']}%")
    print(f"\nMatch breakdown:")
    for via, count in report['summary'].get('match_breakdown', {}).items():
        print(f"  {via}: {count}")

    if report['summary']['total_orphans'] > 0:
        print(f"\nTop 5 orphans:")
        for orphan in report['top_orphans'][:5]:
            print(f"  Row {orphan['row']}: {orphan['misa_code']} - {orphan['misa_name'][:50]}...")

    # Write SQL file
    OUTPUT_SQL.write_text(sql, encoding='utf-8')
    print(f"\n=== OUTPUT ===")
    print(f"SQL: {OUTPUT_SQL}")
    print(f"Report: {OUTPUT_REPORT}")
    print(f"\nSQL line count: {len(sql.splitlines())}")
    print(f"product_names INSERTs: {len(backfiller.inserts_names)}")
    print(f"product_codes INSERTs: {len(backfiller.inserts_codes)}")

    if args.apply and args.confirm:
        print("\nWARNING: --apply flag received but not implemented in this version.")
        print("Use: psql -U pos_user -h localhost -d pos_db -f /tmp/wave2-misa-backfill.sql")
    elif not args.apply:
        print("\n(Use --apply --confirm to execute against database)")


if __name__ == "__main__":
    main()
