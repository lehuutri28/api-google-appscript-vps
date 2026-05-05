#!/usr/bin/env python3
"""
Backfill customer.province_code + customer_branches từ address text.
Letri 27/4: parse address, match 63 tỉnh VN, fill province + assign branch.
"""
import re

# 63 tỉnh thành VN với keyword variants (lowercase, no accent fallback)
PROVINCE_PATTERNS = [
    ("HCM",  ["hồ chí minh", "hcm", "tp hcm", "tp.hcm", "tphcm", "sài gòn", "saigon", "ho chi minh"]),
    ("HN",   ["hà nội", "ha noi", "hanoi"]),
    ("DN",   ["đà nẵng", "da nang", "danang"]),
    ("CT",   ["cần thơ", "can tho"]),
    ("HP",   ["hải phòng", "hai phong"]),
    ("BD",   ["bình dương", "binh duong"]),
    ("DNAI", ["đồng nai", "dong nai"]),
    ("VT",   ["bà rịa", "vũng tàu", "vung tau"]),
    ("LD",   ["lâm đồng", "lam dong", "đà lạt", "da lat", "bảo lộc", "bao loc"]),
    ("KH",   ["khánh hoà", "khánh hòa", "khanh hoa", "nha trang"]),
    ("BTH",  ["bình thuận", "binh thuan", "phan thiết"]),
    ("AG",   ["an giang", "long xuyên", "châu đốc"]),
    ("BN",   ["bắc ninh", "bac ninh"]),
    ("BG",   ["bắc giang", "bac giang"]),
    ("BL",   ["bạc liêu", "bac lieu"]),
    ("BK",   ["bắc kạn", "bac kan"]),
    ("BTR",  ["bến tre", "ben tre"]),
    ("BP",   ["bình phước", "binh phuoc"]),
    ("BDH",  ["bình định", "binh dinh", "quy nhơn", "quy nhon"]),
    ("CB",   ["cao bằng", "cao bang"]),
    ("CMU",  ["cà mau", "ca mau"]),
    ("DLK",  ["đắk lắk", "dak lak", "buôn ma thuột"]),
    ("DNG",  ["đắk nông", "dak nong"]),
    ("DBN",  ["điện biên", "dien bien"]),
    ("DT",   ["đồng tháp", "dong thap", "cao lãnh"]),
    ("GL",   ["gia lai", "pleiku"]),
    ("HG",   ["hà giang", "ha giang"]),
    ("HNAM", ["hà nam", "ha nam"]),
    ("HT",   ["hà tĩnh", "ha tinh"]),
    ("HD",   ["hải dương", "hai duong"]),
    ("HAU",  ["hậu giang", "hau giang"]),
    ("HB",   ["hoà bình", "hòa bình", "hoa binh"]),
    ("HY",   ["hưng yên", "hung yen"]),
    ("KT",   ["kon tum"]),
    ("KG",   ["kiên giang", "kien giang", "rạch giá", "phú quốc"]),
    ("LC",   ["lai châu", "lai chau"]),
    ("LCH",  ["lào cai", "lao cai", "sa pa", "sapa"]),
    ("LS",   ["lạng sơn", "lang son"]),
    ("LA",   ["long an", "tân an"]),
    ("NAM",  ["nam định", "nam dinh"]),
    ("NA",   ["nghệ an", "nghe an", "vinh"]),
    ("NB",   ["ninh bình", "ninh binh"]),
    ("NT",   ["ninh thuận", "phan rang"]),
    ("PT",   ["phú thọ", "phu tho", "việt trì"]),
    ("PY",   ["phú yên", "tuy hoà", "tuy hòa"]),
    ("QB",   ["quảng bình", "quang binh", "đồng hới"]),
    ("QNA",  ["quảng nam", "quang nam", "tam kỳ", "hội an"]),
    ("QNG",  ["quảng ngãi", "quang ngai"]),
    ("QN",   ["quảng ninh", "quang ninh", "hạ long", "ha long"]),
    ("QT",   ["quảng trị", "đông hà"]),
    ("ST",   ["sóc trăng", "soc trang"]),
    ("SL",   ["sơn la", "son la"]),
    ("TN",   ["thái nguyên", "thai nguyen"]),
    ("TB",   ["thái bình", "thai binh"]),
    ("THA",  ["thanh hoá", "thanh hóa", "thanh hoa"]),
    ("TTH",  ["thừa thiên", "huế", "hue"]),
    ("TG",   ["tiền giang", "mỹ tho"]),
    ("TV",   ["trà vinh", "tra vinh"]),
    ("TQ",   ["tuyên quang", "tuyen quang"]),
    ("TY",   ["tây ninh", "tay ninh"]),
    ("VL",   ["vĩnh long", "vinh long"]),
    ("VP",   ["vĩnh phúc", "vinh phuc"]),
    ("YB",   ["yên bái", "yen bai"]),
]

PROVINCE_NAME = {
    "HCM": "TP Hồ Chí Minh", "HN": "Hà Nội", "DN": "Đà Nẵng", "CT": "Cần Thơ",
    "HP": "Hải Phòng", "BD": "Bình Dương", "DNAI": "Đồng Nai", "VT": "Bà Rịa - Vũng Tàu",
    "LD": "Lâm Đồng", "KH": "Khánh Hoà", "BTH": "Bình Thuận", "AG": "An Giang",
    "BN": "Bắc Ninh", "BG": "Bắc Giang", "BL": "Bạc Liêu", "BK": "Bắc Kạn",
    "BTR": "Bến Tre", "BP": "Bình Phước", "BDH": "Bình Định", "CB": "Cao Bằng",
    "CMU": "Cà Mau", "DLK": "Đắk Lắk", "DNG": "Đắk Nông", "DBN": "Điện Biên",
    "DT": "Đồng Tháp", "GL": "Gia Lai", "HG": "Hà Giang", "HNAM": "Hà Nam",
    "HT": "Hà Tĩnh", "HD": "Hải Dương", "HAU": "Hậu Giang", "HB": "Hoà Bình",
    "HY": "Hưng Yên", "KT": "Kon Tum", "KG": "Kiên Giang", "LC": "Lai Châu",
    "LCH": "Lào Cai", "LS": "Lạng Sơn", "LA": "Long An", "NAM": "Nam Định",
    "NA": "Nghệ An", "NB": "Ninh Bình", "NT": "Ninh Thuận", "PT": "Phú Thọ",
    "PY": "Phú Yên", "QB": "Quảng Bình", "QNA": "Quảng Nam", "QNG": "Quảng Ngãi",
    "QN": "Quảng Ninh", "QT": "Quảng Trị", "ST": "Sóc Trăng", "SL": "Sơn La",
    "TN": "Thái Nguyên", "TB": "Thái Bình", "THA": "Thanh Hoá", "TTH": "Thừa Thiên Huế",
    "TG": "Tiền Giang", "TV": "Trà Vinh", "TQ": "Tuyên Quang", "TY": "Tây Ninh",
    "VL": "Vĩnh Long", "VP": "Vĩnh Phúc", "YB": "Yên Bái",
}

def parse_province(address: str):
    """Trả về (province_code, province_name) hoặc (None, None) nếu không parse được."""
    if not address:
        return (None, None)
    text = address.lower()
    for code, keywords in PROVINCE_PATTERNS:
        for kw in keywords:
            if kw in text:
                return (code, PROVINCE_NAME[code])
    return (None, None)


def gen_sql():
    """Generate SQL UPDATE per province + INSERT customer_branches mass.

    Logic:
    - Mỗi province → 1 UPDATE statement (WHERE address ILIKE ANY(...))
    - 4 province có chi nhánh dedicated (HCM/HN/DN/CT) → KH link branch tương ứng
    - Province khác / NULL → KH link TẤT CẢ 5 chi nhánh
    """
    lines = [
        "-- Backfill KH province + customer_branches",
        "-- Date: 2026-04-27",
        "-- Auto-generated by backfill-customer-province.py",
        "BEGIN;",
        "",
    ]

    # Step 1: UPDATE province_code + province_name cho từng province
    for code, keywords in PROVINCE_PATTERNS:
        # Build OR list of LIKE conditions
        conditions = " OR ".join([f"LOWER(address) LIKE '%{kw}%'" for kw in keywords])
        province_name = PROVINCE_NAME[code].replace("'", "''")
        lines.append(
            f"-- {code} = {PROVINCE_NAME[code]}\n"
            f"UPDATE customers SET province_code='{code}', province_name='{province_name}' "
            f"WHERE province_code IS NULL AND address IS NOT NULL AND ({conditions});"
        )

    lines.extend([
        "",
        "-- Step 2: Link customer_branches",
        "-- 2a: KH có province_code matching 4 branch (HCM/HN/DN/CT) → link 1 branch primary",
        ""
    ])

    # 2a: Direct match province → branch
    for prov_code, branch_filter in [
        ("HCM", "name ILIKE '%HCM%' OR name ILIKE '%Hồ Chí Minh%'"),
        ("HN",  "name ILIKE '%Hà Nội%'"),
        ("DN",  "name ILIKE '%Đà Nẵng%'"),
        ("CT",  "name ILIKE '%Cần Thơ%'"),
    ]:
        lines.append(
            f"WITH br AS (SELECT id, tenant_id FROM branches WHERE branch_type='STORE' AND ({branch_filter}) AND is_active=true LIMIT 1)\n"
            f"INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, notes)\n"
            f"SELECT br.tenant_id, c.id, br.id, true, 'bot_address_parse', 'Auto-link by province={prov_code}'\n"
            f"FROM customers c, br\n"
            f"WHERE c.tenant_id=br.tenant_id AND c.province_code='{prov_code}'\n"
            f"  AND NOT EXISTS (SELECT 1 FROM customer_branches cb WHERE cb.customer_id=c.id AND cb.branch_id=br.id);"
        )

    # 2b: KH ở province KHÁC (ngoài HCM/HN/DN/CT) hoặc province_code IS NULL → link tất cả 5 chi nhánh
    lines.extend([
        "",
        "-- 2b: KH province khác hoặc NULL → link TẤT CẢ 5 chi nhánh active",
        "INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, notes)",
        "SELECT b.tenant_id, c.id, b.id, false, 'all_branches_default',",
        "  CASE WHEN c.province_code IS NULL THEN 'No address — link all 5 branches' ELSE 'Province=' || c.province_code || ' không có chi nhánh dedicated → link all' END",
        "FROM customers c",
        "JOIN branches b ON b.tenant_id=c.tenant_id AND b.is_active=true",
        "WHERE (c.province_code IS NULL OR c.province_code NOT IN ('HCM','HN','DN','CT'))",
        "  AND c.created_at::date < CURRENT_DATE  -- skip 5 KH mới import hôm nay (đã link NMVAT)",
        "  AND NOT EXISTS (SELECT 1 FROM customer_branches cb WHERE cb.customer_id=c.id AND cb.branch_id=b.id);",
        "",
        "-- Verify",
        "SELECT 'kh_co_province' AS what, COUNT(*) FROM customers WHERE province_code IS NOT NULL",
        "UNION ALL SELECT 'kh_khong_co_province', COUNT(*) FROM customers WHERE province_code IS NULL",
        "UNION ALL SELECT 'customer_branches_total', COUNT(*) FROM customer_branches;",
        "",
        "COMMIT;",
    ])

    return "\n".join(lines)


if __name__ == "__main__":
    sql = gen_sql()
    out = "/tmp/backfill-customer-province.sql"
    with open(out, "w", encoding="utf-8") as f:
        f.write(sql)
    print(f"Generated: {out}")
    print(f"Lines: {sql.count(chr(10))}")
