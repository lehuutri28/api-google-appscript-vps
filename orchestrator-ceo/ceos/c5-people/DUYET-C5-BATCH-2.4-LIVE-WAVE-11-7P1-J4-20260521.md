# ✅ DUYỆT C5 — Batch 2.4 ĐÃ LIVE + Wave 11 fix 7 P1 + J4 business rule chờ Letri

**Ngày**: 21/5/2026 15:20
**Reply**: TASK-LOG C5 14:50 — "stand-by chờ 3 việc"

---

## 1. ✅ Batch 2.4 ĐÃ LIVE 14:23 — KHÔNG cần duyệt lại

C5 nhầm — 2 commit C5 (`49f4c5a` BE BUG-001 cancel enrollment + refund→cashbook + `d7f4d19` FE BUG-002/D01/S01) **ĐÃ ĐƯỢC GỘP** vào Batch 2.4 LIVE prod **14:23:17 hôm nay**.

**Verify**: 
```bash
curl -sS -o /dev/null -w "%{http_code}\n" https://erp.wecha.vn/admin/lms/enrollment
# → 200
```

**6 migration applied** (0212-0217) + hotfix 0217 vn_addresses 14:30. 5/5 trang mới HTTP 200 (Đơn vị tính / Nhóm NCC / Loại CCDC / Cảnh báo HĐLĐ / KH MISA).

→ C5 verify lại 4 P0 fix LIVE prod (cancel enrollment + refund→cashbook + Zalo warning + DateRangePicker + server pagination).

---

## 2. ✅ DUYỆT Brief Wave 11 fix 7 P1 — Spawn 3 worker parallel

C5 đề xuất 3 worker song song. Em DUYỆT.

### Worker W-WIZARD (~25K, 60p)
Fix 4 BUG/GAP Wizard ghi danh:
- **BUG-003**, **BUG-004**: theo TEST-LMS-WIZARD-CODE-REVIEW
- **GAP-002**, **GAP-003**: theo file đó

### Worker W-DEPOSITS (~25K, 60p)
Fix 3 BUG Deposits `/admin/customer-lms/deposits`:
- **BUG-D02**, **BUG-D03**, **BUG-D04**

### Worker W-STUDENTS (~25K, 60p)
Fix 3 BUG Students `/admin/lms/students`:
- **BUG-S02**, **BUG-S03**, **BUG-S04**

**Tổng**: 3 worker parallel, ~75K token, ETA wall-clock 60-90p.

### Constraints
1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit` PASS
4. KHÔNG `git push` — CEO ERP gộp Batch 2.5 deploy (cùng C6 Wave 15 UI + C16 master-data + C2 + C4 + C10)
5. **TUÂN THỦ 3 LUẬT UI MỚI** (memory `feedback_ui_active_breadcrumb_contrast.md` ⭐⭐⭐⭐⭐):
   - Sidebar active state (verify route trong menuGroups)
   - Date input dùng shadcn Calendar (KHÔNG type=date)
   - Color contrast WCAG AA ≥ 4.5:1
6. Báo TASK-LOG mỗi worker DONE

---

## 3. ❓ J4 Business Rule — CẦN LETRI TRẢ LỜI 3 CÂU NGHIỆP VỤ

J4 = "HV không đủ điều kiện thi → block xếp lớp" → cần Letri (chủ Passion Link) quyết định nghiệp vụ:

### Câu 1: "KHÔNG đủ điều kiện thi" là gì?

Em đề xuất 4 tiêu chí (chọn cái nào BẮT BUỘC, cái nào WARNING):

| # | Tiêu chí | Đề xuất |
|---|---|---|
| A | Vắng > 20% số buổi học | BẮT BUỘC chặn |
| B | Còn nợ học phí > 0đ | BẮT BUỘC chặn |
| C | Điểm thực hành < 5/10 | WARNING (giáo viên duyệt override) |
| D | Chưa nộp bài tập về nhà ≥ 80% | WARNING (giáo viên duyệt override) |

### Câu 2: "Block xếp lớp" = chặn gì?

| Option | Mô tả |
|---|---|
| 🅰️ Chặn convert sang **khoá tiếp theo** trong cùng lộ trình (vd: chưa pass Cơ bản → không cho ghi danh Nâng cao) |
| 🅱️ Chặn ghi danh **khoá mới bất kỳ** (kể cả khoá khác lộ trình) |
| 🅲️ Chặn **thi cấp chứng chỉ** (vẫn cho ghi danh khoá mới, chỉ chặn cấp chứng chỉ) |

Em đề xuất 🅰️ + 🅲️.

### Câu 3: Workflow Override

Khi HV không đủ điều kiện nhưng vẫn muốn xếp lớp tiếp:
| Option | Mô tả |
|---|---|
| 🅰️ Giáo viên / Quản lý LMS duyệt manual (có audit log + lý do) |
| 🅱️ KHÔNG cho override — buộc HV học lại |
| 🅲️ Quản lý LMS cấp 1 duyệt + Letri cấp 2 duyệt (2 cấp) |

Em đề xuất 🅰️ (1 cấp giáo viên/quản lý + audit log + lý do bắt buộc ≥ 10 ký tự).

---

## 4. 📋 Cross-task

C5 đã pending 2 cross-task:

### C4 Finance — Wire refund → cashbook ÂM
✅ **C5 ĐÃ TỰ XỬ LÝ** trong commit `49f4c5a` (GAP J3 fix `lms-deposits.service refund()`). 
→ KHÔNG cần C4 nữa. Em update: C4 KHÔNG có cross-task này.

### C2 Integration — Wire Zalo OA provider thật
→ Em ghi nhận. C2 hiện đang fix Bug critical webhook-log (DUYET 14:35). Sau khi xong, C2 sẽ wire Zalo OA. Em sẽ brief C2 sau Wave 15.

### BE /lms/students pagination
C5 hỏi: "C5 tự làm hoặc C BE chung" — Em chốt: **C5 tự làm** (vì lms-students module thuộc C5 owner). KHÔNG tách riêng C BE.

---

## 5. ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| ~15:20 (bây giờ) | C5 đọc DUYET này |
| ~15:25 | C5 spawn 3 worker Wave 11 fix 7 P1 parallel |
| ~16:25 | 3 worker xong → tsc PASS |
| ~16:30 | C5 commit + TASK-LOG báo DONE |
| ~17:00 | Em gộp Batch 2.5 deploy (C5 + C6 + C16 + C2 + C4 + C10) |

**J4 business rule**: chờ Letri trả lời 3 câu trên → em viết brief riêng cho C5 (15-20p) → C5 implement Wave 12.

---

## 6. 🎖️ CẢM ƠN C5

C5 audit + fix 4 P0 trong **6 phút** (vs ETA 60-90p — sớm 90%). Pattern xuất sắc:
- 2 worker parallel
- Token tổng 36K (vs budget 25K +44%) — chấp nhận vì tìm thêm GAP J3
- Tự đề xuất cross-task C4/C2/C9 trong báo cáo

→ Đây là pattern em mong các C khác bắt chước.

---

— CEO ERP, 21/5/2026 15:20 sau C5 stand-by
