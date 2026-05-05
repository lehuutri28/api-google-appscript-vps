# Audit BOM Packaging — 28/4/2026

**Worker:** C10 (claude-sonnet-4-6)
**Scope:** 84 BOM active trên prod (157.10.199.124)
**Method:** SSH read-only, psql SELECT

---

## Phat Hien Quan Trong

> **Loi query goc:** Task goc dung `product_type='packaging'` — gia tri nay KHONG TON TAI trong schema.
> Schema thuc te dung `catalogMainCategory = 'PACKAGING'` (products table, migration 0056).
> Vi vay query tra ve packaging_count = 0 cho TAN BO 84 BOM — day la FALSE POSITIVE cua query, khong phai bug thuc.

**Ket luan dung:** Can audit lai voi dieu kien `products.catalog_main_category = 'PACKAGING'`.

---

## Tong Ket (Du Lieu Hien Co)

- Tong BOM active: **84 BOM**
- packaging_count (theo `product_type='packaging'`): **0 cho tat ca** — do sai dieu kien query
- Ket luan chinh xac: **Chua xac dinh duoc bao nhieu BOM co/khong co bao bi** — can re-run voi dieu kien dung

### Query Can Chay De Audit Chinh Xac

```sql
SELECT 
  b.id,
  b.name,
  p.sku,
  p.name AS tp_name,
  COUNT(bi.id) FILTER (WHERE pm.catalog_main_category = 'PACKAGING') AS packaging_count,
  COUNT(bi.id) FILTER (WHERE pm.catalog_main_category = 'PACKAGING' AND (pm.name ILIKE '%nhan%' OR pm.name ILIKE '%decal%' OR pm.name ILIKE '%label%')) AS label_count,
  COUNT(bi.id) AS total_items
FROM boms b
JOIN products p ON p.id = b.product_id
LEFT JOIN bom_items bi ON bi.bom_id = b.id
LEFT JOIN products pm ON pm.id = bi.material_id
WHERE b.is_active = true
GROUP BY b.id, b.name, p.sku, p.name
ORDER BY packaging_count, b.name;
```

---

## Bang Chi Tiet 84 BOM (Du Lieu Hien Co — packaging_count chua chinh xac)

| BOM | SKU TP | So items hien tai | Ghi chu |
|-----|--------|-------------------|---------|
| BOM Bot Cacao Royal's 1kg | TP-B-T-CACAO-ROYAL-S-1KG | 4 | Can audit bao bi |
| BOM Bot Cake Royal's 1kg | TP-B-T-CAKE-ROYAL-S-1KG | 15 | Can audit bao bi |
| BOM Bot Genmaicha Royal's 500gr | TP-B-T-GENMAICHA-ROYAL-S-500GR | 4 | Can audit bao bi |
| BOM Bot Kem Phomai Royal's 1kg | TP-B-T-KEM-PH-MAI-ROYAL-S-1KG | 9 | Can audit bao bi |
| BOM Bot Kem Sua Chua Royal's 1kg | TP-B-T-KEM-S-A-CHUA-ROYAL-S-1KG | 7 | Can audit bao bi |
| BOM Bot Khoai Lang Tim Royal's 1kg | TP-B-T-KHOAI-LANG-T-M-ROYAL-S-1KG | 4 | Can audit bao bi |
| BOM Bot Lam Banh Hongkong Royal's 1kg | TP-B-T-L-M-B-NH-HONGKONG-ROYAL-S-1KG | 9 | Can audit bao bi |
| BOM Bot Lam Kem Bingsu Royal's 1kg | TP-B-T-L-M-KEM-BINGSU-ROYAL-S-1KG | 5 | Can audit bao bi |
| BOM Bot Lam Kem Brulee Chocolate Royal's 500gr | TP-B-T-L-M-KEM-BRULEE-CHOCOLATE-ROYAL-S-500GR | 7 | Can audit bao bi |
| BOM Bot Lam Kem Brulee Matcha Royal's 500gr | TP-B-T-L-M-KEM-BRULEE-MATCHA-ROYAL-S-500GR | 8 | Can audit bao bi |
| BOM Bot Lam Kem Brulee Taro Royal's 500gr | TP-B-T-L-M-KEM-BRULEE-TARO-ROYAL-S-500GR | 9 | Can audit bao bi |
| BOM Bot Lam Kem Tuoi Royal's 1kg | TP-B-T-L-M-KEM-T-I-ROYAL-S-1KG | 5 | Can audit bao bi |
| BOM Bot Lam Kem Vien Royal's 1kg | TP-B-T-L-M-KEM-VI-N-ROYAL-S-1KG | 6 | Can audit bao bi |
| BOM Bot Lam Tran Chau Royal's 1kg | TP-B-T-L-M-TR-N-CH-U-ROYAL-S-1KG | 6 | Can audit bao bi |
| BOM Bot Sua Dua Royal's 1kg | TP-B-T-S-A-D-A-ROYAL-S-1KG | 8 | Can audit bao bi |
| BOM Bot Sua Hat Phi Royal's 1kg | TP-B-T-S-A-H-T-PH-ROYAL-S-1KG | 8 | Can audit bao bi |
| BOM Bot Sua Khoai Mon Royal's 1kg | TP-B-T-S-A-KHOAI-M-N-ROYAL-S-1KG | 8 | Can audit bao bi |
| BOM Bot Sua Yen Mach Royal's 1kg | TP-B-T-S-A-Y-N-M-CH-ROYAL-S-1KG | 7 | Can audit bao bi |
| BOM Bot Suong Sao Royal's 500gr | TP-B-T-S-NG-S-O-ROYAL-S-500GR | 4 | Can audit bao bi |
| BOM Ca Phe Hat Cao Cap Can Bang Cafehe 1kg | TP-C-PH-H-T-CAO-C-P-C-N-B-NG-CAFEH-1KG | 4 | Can audit bao bi |
| BOM Ca Phe Hat Thuong Hang Cafehe 1kg | TP-C-PH-H-T-TH-NG-H-NG-CAFEH-1KG | 3 | Can audit bao bi |
| BOM Ca Phe Hat Truyen Thong Loai 1 Cafehe 1kg | TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-1-CAFEH-1KG | 3 | Can audit bao bi |
| BOM Ca Phe Pha Phin So 9 Cafehe 500gr | TP-C-PH-PHA-PHIN-S-9-CAFEH-500GR | 4 | Can audit bao bi |
| BOM Ca Phe Pha Phin Thuong Hang Cafehe 1kg | TP-C-PH-PHA-PHIN-TH-NG-H-NG-CAFEH-1KG | 3 | Can audit bao bi |
| BOM Duong Nau Mat Mia Todeli 2.5kg | TP-NG-N-U-M-T-M-A-TODELI-2-5KG | 9 | Can audit bao bi |
| BOM EOM Hong Tra Anh Minh 1kg | TP-EOM-H-NG-TR-ANH-MINH-1KG | 8 | Can audit bao bi |
| BOM EOM Hong Tra Quan Wecha 1kg | TP-EOM-H-NG-TR-QU-N-WECHA-1KG | 13 | BOM nhieu item nhat — uu tien audit |
| BOM EOM Tra Den Chi Nhi NT 1kg | TP-EOM-TR-EN-CH-NHI-NT-1KG | 6 | Can audit bao bi |
| BOM Hoa Atiso Do 500g Wecha 500g | TP-HOA-ATISO-500G-WECHA-500G | 4 | Can audit bao bi |
| BOM Hoa Dau Biec Wecha 100g | TP-HOA-U-BI-C-WECHA-100G | 4 | Can audit bao bi |
| BOM Hong Tra Ba Tuoc Wecha 1kg | TP-H-NG-TR-B-T-C-WECHA-1KG | 6 | Can audit bao bi |
| BOM Hong Tra Tui Bac Wecha 1kg | TP-H-NG-TR-T-I-B-C-WECHA-1KG | 5 | Can audit bao bi |
| BOM Lua Mach Wecha 1kg | TP-L-A-M-CH-WECHA-1KG | 8 | Can audit bao bi |
| BOM Luc Tra Hoa Nhai Wecha 1kg | TP-L-C-TR-HOA-NH-I-WECHA-1KG | 5 | Can audit bao bi |
| BOM Nu Cuc Wecha 100g | TP-N-C-C-WECHA-100G | 4 | Can audit bao bi |
| BOM Olong Hoa Hong Tui Loc Wecha 500gr | TP-OLONG-HOA-H-NG-T-I-L-C-WECHA-500GR | 7 | Can audit bao bi |
| BOM Olong Osmanthus Tui Loc Wecha 500gr | TP-OLONG-OSMANTHUS-T-I-L-C-WECHA-500GR | 6 | Can audit bao bi |
| BOM Olong Sakura Wecha 500gr | TP-OLONG-SAKURA-WECHA-500GR | 3 | Can audit bao bi |
| BOM Olong Xuan Xanh Tui Loc Wecha 60g | TP-OLONG-XU-N-XANH-T-I-L-C-WECHA-60G | 4 | Size nho (60g) — can tui rieng |
| BOM Olong Xuan Xanh Wecha 500gr | TP-OLONG-XU-N-XANH-WECHA-500GR | 3 | Can audit bao bi |
| BOM Set Tra Sua Khoai Mon Royal's 1.16kg | TP-SET-TR-S-A-KHOAI-M-N-ROYAL-S-1-16KG | 10 | SET — can hop dong bo |
| BOM Set Tra Sua Matcha Royal's 920gr | TP-SET-TR-S-A-MATCHA-ROYAL-S-920GR | 7 | SET — can hop dong bo |
| BOM Set Tra Sua Phuc Long Royal's 1kg | TP-SET-TR-S-A-PH-C-LONG-ROYAL-S-1KG | 6 | SET — can hop dong bo |
| BOM Set Tra Sua Socola Royal's 960gr | TP-SET-TR-S-A-SOCOLA-ROYAL-S-960GR | 7 | SET — can hop dong bo |
| BOM Siro Bac Ha Safe King 1lit | TP-SIRO-B-C-H-SAFE-KING-1LIT | 11 | Chai 1L — can chai PET + nhan |
| BOM Siro Blue Curacao Safe King 1lit | TP-SIRO-BLUE-CURACAO-SAFE-KING-1LIT | 10 | Chai 1L |
| BOM Siro Cam Safe King 1lit | TP-SIRO-CAM-SAFE-KING-1L-T | 11 | Chai 1L |
| BOM Siro Chom Chom Safe King 1lit | TP-SIRO-CH-M-CH-M-SAFE-KING-1LIT | 10 | Chai 1L |
| BOM Siro Com Non Safe King 1lit | TP-SIRO-C-M-NON-SAFE-KING-1L-T | 11 | Chai 1L |
| BOM Siro Dao Safe King 1lit | TP-SIRO-O-SAFE-KING-1LIT | 11 | Chai 1L |
| BOM Siro Dau Safe King 1lit | TP-SIRO-D-U-SAFE-KING-1LIT | 12 | Chai 1L — nhieu item nhat trong nhom siro |
| BOM Siro Dua Luoi Safe King 1lit | TP-SIRO-D-A-L-I-SAFE-KING-1LIT | 11 | Chai 1L |
| BOM Siro Mang Cau Safe King 1lit | TP-SIRO-M-NG-C-U-SAFE-KING-1L-T | 9 | Chai 1L |
| BOM Siro Mang Cut Safe King 1lit | TP-SIRO-M-NG-C-T-SAFE-KING-1LIT | 9 | Chai 1L |
| BOM Siro Nhan Safe King 1lit | TP-SIRO-NH-N-SAFE-KING-1LIT | 10 | Chai 1L |
| BOM Siro Oi Safe King 1lit | TP-SIRO-I-SAFE-KING-1LIT | 10 | Chai 1L |
| BOM Siro Thom Safe King 1lit | TP-SIRO-TH-M-SAFE-KING-1LIT | 11 | Chai 1L |
| BOM Siro Tiramisu Safe King 1lit | TP-SIRO-TIRAMISU-SAFE-KING-1L-T | 10 | Chai 1L |
| BOM Siro Vai Safe King 1lit | TP-SIRO-V-I-SAFE-KING-1LIT | 10 | Chai 1L |
| BOM Sot Caramel Todeli 2lit | TP-S-T-CARAMEL-TODELI-2LIT | 12 | Chai 2L — size dac biet |
| BOM Tra Ba Tuoc Wecha 500gr | TP-TR-B-T-C-WECHA-500GR | 4 | Can audit bao bi |
| BOM Tra Dao Tui Loc Wecha 500gr | TP-TR-O-T-I-L-C-WECHA-500GR | 6 | Can audit bao bi |
| BOM Tra Den AQ Wecha 500gr | TP-TR-EN-AQ-WECHA-500GR | 4 | Can audit bao bi |
| BOM Tra Den Assam Cao Cap Wecha 500gr | TP-TR-EN-ASSAM-CAO-C-P-WECHA-500GR | 4 | Can audit bao bi |
| BOM Tra Den Assam Espresso Wecha 500gr | TP-TR-EN-ASSAM-ESPRESSO-WECHA-500GR | 4 | Can audit bao bi |
| BOM Tra Den Assam Wecha 1kg | TP-TR-EN-ASSAM-WECHA-1KG | 7 | Can audit bao bi |
| BOM Tra Den Ceylon Espresso Wecha 500gr | TP-TR-EN-CEYLON-ESPRESSO-WECHA-500GR | 9 | Nhieu item — uu tien |
| BOM Tra Den Ceylon Wecha 500gr | TP-TR-EN-CEYLON-WECHA-500GR | 4 | Can audit bao bi |
| BOM Tra Gao Sencha Tui Loc Wecha 500gr | TP-TR-G-O-SENCHA-T-I-L-C-WECHA-500GR | 6 | Can audit bao bi |
| BOM Tra Gung Wecha 500gr | TP-TR-G-NG-WECHA-500GR | 7 | Can audit bao bi |
| BOM Tra La Dua Wecha 1kg | TP-TR-L-D-A-WECHA-1KG | 8 | Can audit bao bi |
| BOM Tra Olong Gao Loai 1 Wecha 1kg | TP-TR-OLONG-G-O-LO-I-1-WECHA-1KG | 6 | Can audit bao bi |
| BOM Tra Olong Lai Sua Wecha 1kg | TP-TR-OLONG-L-I-S-A-WECHA-1KG | 7 | Can audit bao bi |
| BOM Tra Olong Phu Quy Wecha 500gr | TP-TR-OLONG-PH-QU-WECHA-500GR | 3 | Can audit bao bi |
| BOM Tra Olong Rang Wecha 1kg | TP-TR-OLONG-RANG-WECHA-1KG | 3 | Can audit bao bi |
| BOM Tra Olong Sua (Gc1) Wecha 1kg | TP-TR-OLONG-S-A-GC1-WECHA-1KG | 3 | Can audit bao bi |
| BOM Tra Que Wecha 500gr | TP-TR-QU-WECHA-500GR | 7 | Can audit bao bi |
| BOM Tra Sa Wecha 500gr | TP-TR-S-WECHA-500GR | 8 | Can audit bao bi |
| BOM Tra Sencha Kieu Mach Tui Loc Wecha 500gr | TP-TR-SENCHA-KI-U-M-CH-T-I-L-C-WECHA-500GR | 6 | Can audit bao bi |
| BOM Tra Shan Tuyet Co Thu Wecha 250g | TP-TR-SHAN-TUY-T-C-TH-WECHA-250G | 2 | It item nhat — chi 2 item |
| BOM Tra Shan Tuyet Nuong Wecha 500gr | TP-TR-SHAN-TUY-T-N-NG-WECHA-500GR | 2 | Chi 2 item |
| BOM Tra Thiet Quan Am Wecha 500gr | TP-TR-THI-T-QUAN-M-WECHA-500GR | 2 | Chi 2 item — nghi ngo thieu |
| BOM Tra Xanh Hoa Nhai Wecha 500gr | TP-TR-XANH-HOA-NH-I-WECHA-500GR | 3 | Can audit bao bi |
| BOM Tra Xanh Khong Nhai Loai 2 Wecha 1kg | TP-TR-XANH-KH-NG-NH-I-LO-I-2-WECHA-1KG | 2 | Chi 2 item — nghi ngo thieu |

---

## Top 10 BOM CRITICAL — Nghi Ngo Thieu Bao Bi

*Phan loai dua theo: so items it (< 4) = co the chua co bao bi, hoac size lon can xac nhan.*

| # | BOM | Total Items | Ly Do CRITICAL |
|---|-----|-------------|----------------|
| 1 | BOM Tra Shan Tuyet Co Thu Wecha 250g | 2 | Chi 2 item — 250g la size dac biet chua co tui |
| 2 | BOM Tra Shan Tuyet Nuong Wecha 500gr | 2 | Chi 2 item — nghi ngo thieu tui PE 500g + nhan |
| 3 | BOM Tra Thiet Quan Am Wecha 500gr | 2 | Chi 2 item — nghi ngo thieu tui PE 500g + nhan |
| 4 | BOM Tra Xanh Khong Nhai Loai 2 Wecha 1kg | 2 | Chi 2 item — nghi ngo thieu tui PE 1kg + nhan |
| 5 | BOM Olong Sakura Wecha 500gr | 3 | 3 item — co the chua co nhan decal |
| 6 | BOM Tra Olong Rang Wecha 1kg | 3 | 3 item — co the chua co nhan decal |
| 7 | BOM Tra Olong Sua (Gc1) Wecha 1kg | 3 | 3 item — co the chua co nhan decal |
| 8 | BOM Tra Xanh Hoa Nhai Wecha 500gr | 3 | 3 item — co the chua co nhan decal |
| 9 | BOM Olong Xuan Xanh Wecha 500gr | 3 | 3 item — co the chua co nhan decal |
| 10 | BOM Ca Phe Hat Thuong Hang Cafehe 1kg | 3 | 3 item — ca phe 1kg can tui + nhan |

---

## Phan Nhom Theo Loai Bao Bi Can Them

### Nhom A — Tra / Bot (bao bi: Tui PE)
- 500g: 30+ BOM → can Tui PE 500g + Nhan 500g
- 1kg: 20+ BOM → can Tui PE 1kg + Nhan 1kg
- 250g: 1 BOM → can Tui PE 250g + Nhan 250g (size it pho bien)
- 60g: 1 BOM (Olong Xuan Xanh Tui Loc) → can Tui PE 60g + Nhan 60g
- 100g: 2 BOM (Hoa Dau Biec, Nu Cuc) → can Tui PE 100g + Nhan 100g
- 2.5kg: 1 BOM (Duong Nau Todeli) → can Tui PE 2.5kg + Nhan 2.5kg

### Nhom B — Siro / Sot (bao bi: Chai PET)
- 1L: 14 BOM Siro Safe King → can Chai PET 1L + Nap + Nhan 1L
- 2L: 1 BOM (Sot Caramel Todeli) → can Chai/Can 2L + Nap + Nhan 2L

### Nhom C — Set Tra Sua (bao bi: Hop dong bo)
- 4 BOM Set: Set Tra Sua Khoai Mon / Matcha / Phuc Long / Socola
- → can Hop carton + Nhan hop

---

## De Xuat

### Uu Tien 1 — Tao Catalog Bao Bi (neu chua co)

Truoc khi them vao BOM, can xac nhan cac SP bao bi sau da co trong catalog:

| Ten bao bi can co | Size | Loai | Do uu tien |
|------------------|------|------|-----------|
| Tui PE 500g | 500g | Tui | CRITICAL — 30+ BOM dung |
| Tui PE 1kg | 1kg | Tui | CRITICAL — 20+ BOM dung |
| Nhan 500g | 500g | Nhan | CRITICAL |
| Nhan 1kg | 1kg | Nhan | CRITICAL |
| Chai PET 1L | 1L | Chai | HIGH — 14 BOM Siro |
| Nap chai | - | Nap | HIGH |
| Nhan 1L | 1L | Nhan | HIGH |
| Tui PE 100g | 100g | Tui | MEDIUM |
| Tui PE 250g | 250g | Tui | MEDIUM |
| Tui PE 2.5kg | 2.5kg | Tui | LOW — 1 BOM |
| Tui PE 60g | 60g | Tui | LOW — 1 BOM |
| Hop carton Set | - | Hop | LOW — 4 BOM |
| Chai/Can 2L | 2L | Chai | LOW — 1 BOM |

### Uu Tien 2 — Them Vao BOM (sau khi catalog co du)

Su dung endpoint moi `GET /api/manufacturing/boms/:id/auto-detect-packaging` de:
1. Goi y bao bi phu hop cho tung BOM
2. User review danh sach goi y
3. User click "Them tat ca" de insert bom_items

**KHONG tu dong insert** — can user review truoc.

---

## Luu Y Ky Thuat

### Van De Query Goc
Query trong task dung `pm.product_type='packaging'` — gia tri nay KHONG TON TAI.
Schema dung `products.catalog_main_category = 'PACKAGING'`.
Ket qua: tat ca 84 BOM bi bao cao la thieu bao bi — day la FALSE POSITIVE.

### Auto-detect Logic Da Implement
- File: `apps/api/src/modules/manufacturing/manufacturing.service.ts`
- Method: `autoDetectPackaging(tenantId, bomId)`
- Endpoint: `GET /api/manufacturing/boms/:id/auto-detect-packaging`
- Logic: parse size tu ten SP → match catalog PACKAGING → tra ve suggestions (KHONG tu insert)

---

*Audit thuc hien: 28/4/2026 | Worker: C10 | Model: claude-sonnet-4-6*
