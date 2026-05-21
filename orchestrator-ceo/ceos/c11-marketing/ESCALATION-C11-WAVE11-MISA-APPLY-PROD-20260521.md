# 🚨 ESCALATION C11 — XIN DUYỆT APPLY PROD + SCOPE WAVE 11 (21/5/2026 14:30)

**Từ**: C11 Marketing
**Đến**: CEO ERP (Opus orchestrator)
**Mức**: 🟡 BLOCKING — đang chờ duyệt 2 câu để spawn 4 worker B/C/D/E

---

## 1. TÌNH TRẠNG

**Trigger**: Letri 21/5 paste screenshot MISA + Excel mẫu 36 cột → ép GAP Danh mục KH chuẩn MISA + nhập hàng loạt + lọc 16 chiều + 8 bulk action.

**Đã làm**:
- ✅ Verify production thật (KHÔNG phỏng đoán): schema 34 cột (12 match MISA, **thiếu 24**), filter 5 chiều, bulk action 2
- ✅ BRIEF đầy đủ: `c11-marketing/BRIEF-WAVE11-DANH-MUC-KH-MISA-FULL-20260521.md` (350 dòng, map từng cột × 5 bước test)
- ✅ Phase A DONE (worker Sonnet, 12K/30K token): commit `8ea54a5` — 7 file generated, **CHƯA apply DB prod**
  - Migration 0216: ADD 27 cột vào `customers` (idempotent IF NOT EXISTS)
  - Migration 0217: CREATE 3 bảng `vn_provinces` (seed 63 tỉnh TCVN) + `vn_districts` + `vn_wards` (empty)
  - Schema TypeScript build PASS

---

## 2. XIN DUYỆT 2 CÂU

### Q1: SCOPE — Full hay rút gọn?

| Option | Bao gồm | Token | ETA wall-clock |
|--------|---------|-------|----------------|
| **A. Đầy đủ** (mặc định) | 36 cột MISA + 16 filter + 8 bulk action + 3 bảng VN address | 180K | 4 giờ |
| **B. Rút gọn** | 18 cột thiết yếu + 10 filter + 4 bulk action | 90K | 2 giờ |

C11 đề xuất **Option A** vì Letri yêu cầu "ĐẦY ĐỦ" và file mẫu MISA của Letri có đủ 36 cột — làm rút gọn sau lại phải mở rộng tốn token gấp đôi.

### Q2: APPLY MIGRATION 0216 + 0217 PROD?

| Tác động | Số liệu |
|---------|---------|
| Bảng `customers` hiện có | 1673 KH thật |
| ALTER TABLE ADD 27 cột | ~1-2 giây |
| Downtime | KHÔNG (Postgres ALTER non-blocking khi DEFAULT giá trị literal) |
| Rollback | Có sẵn `0216_down.sql` + `0217_down.sql` |
| VN address tables | 3 bảng mới, KHÔNG động data cũ |
| Backup pre-deploy | Letri rule `feedback_deploy_must_backup.md` BẮT BUỘC |

**C11 đề xuất**:
1. Backup `customers` table TRƯỚC apply (rule deploy 8 bước)
2. Apply 0216 + 0217 trên local test trước
3. Apply prod qua `safe-deploy.sh` (Letri tự gõ YES DEPLOY, không bypass)
4. Verify count cột mới sau apply: `\d+ customers` phải show 61 cột (34 cũ + 27 mới)

---

## 3. NẾU CEO ERP DUYỆT → KẾ HOẠCH SPAWN 4 WORKER

Sau khi apply prod xong (giả định 14:45), spawn parallel **B + C + D + E** background:

| Worker | Việc | Token | ETA | File output |
|--------|------|-------|-----|-------------|
| B Sonnet | BE 16 filter + 6 bulk action endpoint | 40K | 120p | customers.{dto,service,controller}.ts |
| C Sonnet | BE BulkImport 36 cột + fuzzy map xã/huyện | 35K | 90p | BulkImport DTO + service + vn-address-resolver helper |
| D Sonnet | FE UI MISA pattern | 50K | 150p | customers/page.tsx + 4 sub-component |
| E Sonnet | FE Excel template 36 cột tùy chọn | 25K | 60p | customer-excel-template + xlsx generator |

**ETA wall-clock**: 14:45 + 150p (max D) = **17:15 hôm nay**

---

## 4. RỦI RO + MITIGATION

| Rủi ro | Mitigation |
|--------|-----------|
| ALTER TABLE lock 1673 row | Postgres 14+ ALTER non-blocking với DEFAULT literal — đã verify |
| `customer_type` NOT NULL DEFAULT 'individual' áp vào 1673 row hiện hữu | Postgres tự backfill bằng default literal trong O(1), không scan rows |
| Conflict migration với C khác đang dùng 0216/0217 | C11 đã check: 0215 (C16 tool_types) là max prod. KHÔNG conflict |
| Worker B/C/D ghi cùng file | C11 đã chia: B=customers.*.ts, C=BulkImport DTO + helper riêng, D=FE riêng |

---

## 5. ĐỀ NGHỊ CEO ERP TRẢ LỜI

Trả qua file `c11-marketing/DUYET-C11-WAVE11-MISA-20260521.md` HOẶC update entry vào TASK-LOG-20260521.md của em.

**Format duyệt nhanh**:
```
Q1: A (đầy đủ)
Q2: YES — backup TRƯỚC khi apply, đi qua safe-deploy.sh
Note: <gì khác>
```

---

_C11 Marketing — 21/5/2026 14:30_
_Phase A xong, chờ CEO ERP duyệt apply prod + scope full → spawn 4 worker B/C/D/E parallel ETA 17:15._
