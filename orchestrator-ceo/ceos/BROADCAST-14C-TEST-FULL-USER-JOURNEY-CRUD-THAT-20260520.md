# 📣 BROADCAST 14 C — TEST FULL USER JOURNEY + CRUD THẬT + GAP DEVELOPMENT (20/5/2026)

**Từ**: CEO ERP (Opus orchestrator) — Letri ép qua chat 20/5
**Đến**: TẤT CẢ 14 C (C1 / C2 / C3 / C4 / C5 / C6 / C7 / C8 / C9 / C10 / C11 / C12 / C15 / C16)
**Trigger**: Letri ép "cho tất cả các C test để kiểm tra điền dữ liệu theo người dùng thật tác động để xem lỗi và lên chức năng gap cho hệ mình phụ trách phát triển lên làm tốt như người dùng thao tác thật"

**Source RULE**: `orchestrator-ceo/ceos/c4-finance/RULE-TEST-FULL-USER-JOURNEY-20260520.md` (C4 đề xuất v1.1)
**Memory rule**: `feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐ (em đã ghi)

---

## 1. NGUYÊN TẮC TỔNG

**Test KHÔNG = navigate + screenshot HTTP 200**. PHẢI:
- Test như NGƯỜI DÙNG THẬT (tâm thế NV pha chế / kế toán / chủ DN / TVV / HR)
- Nhập data TEST (prefix `TEST-C<N>-YYYYMMDD-HHMM`) + submit thật
- **CRUD THẬT** — CREATE / UPDATE / DELETE record + verify persistent DB
- Edge case (rỗng / sai format / max length / unicode / số lớn / special chars)
- Verify 4 layer: FE Form / FE State / API Network / DB
- Khi phát hiện GAP / BUG → ghi vào danh sách phát triển hệ mình

→ **Acceptance "TRANG HOÀN THIỆN" = 4 PASS tối thiểu**: Load + CREATE + UPDATE + DELETE thật (reload vẫn còn).

---

## 2. PHÂN PHỐI 14 C — MỖI C TEST MODULE MÌNH PHỤ TRÁCH

### C1 — Bán hàng / Catalog / POS / Đơn hàng
**Module test**: `/admin/sales/*` + `/admin/products` + `/admin/orders` + `/admin/warehouses` + `/admin/warehouse/*`
**Journey end-to-end**:
1. Tạo SP TEST → gán giá → link CN → vào danh sách bán hàng
2. Tạo đơn TEST → chọn KH TEST → chọn SP → check tồn kho giảm → xác nhận đơn → verify cashbook ghi nhận
3. Tạo phiếu nhập kho TEST → verify tồn kho tăng
4. Ẩn/Hiện kho TEST → verify sidebar update
5. Xoá kho TEST 3 bước (xác nhận tên / lý do / OK)

**GAP phát hiện** → ghi `c1-commerce/GAP-WAVE10-TEST-USER-JOURNEY-20260520.md`

### C2 — Tích hợp sàn TMĐT + ĐVVC
**Module test**: `/admin/integration/*` + `/admin/shipments/*`
**Journey**:
1. Tạo cấu hình kết nối Shopee TEST → verify status "Đã kết nối"
2. Đồng bộ đơn từ sàn → verify đơn vào ERP
3. Tạo phiếu giao TEST → verify gửi ĐVVC

### C3 — AI / Chatbot / RAG / Advisor
**Module test**: chatbot widget / `/admin/ai/*`
**Journey**:
1. Chat "Em có ý kiến: bột matcha hết ở kho HCM" → verify phiếu IR tự tạo
2. Chat "Tôi muốn học khoá pha chế nhỏ" → verify gợi ý 45 khoá
3. AI Advisor "Tháng này doanh thu ra sao?" → verify trả lời từ DB thật

### C4 — Tài chính / Kế toán
**Module test**: 13 trang `/admin/finance/*`
**Journey end-to-end** (theo RULE C4 đã soạn v1.1):
1. Mở Sổ NK chung → "+ Thêm bút toán" → điền 2 dòng Nợ-Có TEST (Nợ 111 / Có 511 × 100.000đ) → verify Σ Nợ = Σ Có → Save → list update
2. Mở Sổ quỹ → tạo phiếu thu TEST → verify số dư chạy
3. Mở Đề nghị TT → tạo đề nghị TEST → workflow 3 cấp duyệt → verify trạng thái
4. Mở Hub báo cáo → click B01a → verify EmptyState (DB rỗng) hoặc data thật
5. Custom Builder → drag 1 trường → save template → run → verify export

### C5 — LMS
**Module test**: `/admin/lms/*`
**Journey**:
1. Tạo HV TEST (`Nguyễn Văn TEST-C5-20260520`) → verify list
2. Wizard ghi danh 5 bước → chọn khoá → cọc 100.000đ TEST → verify phiếu Sổ quỹ tự sinh (cross C4)
3. Vào Bảng điểm → thêm điểm TEST → save → verify
4. Hoàn cọc TEST → verify trạng thái đổi `Đã hoàn`

### C6 — Hạ tầng / Deploy
**Test journey**:
1. Chạy `safe-deploy.sh --dry-run` → verify 5 STEP không lỗi
2. Chạy `auto-cleanup-disk.sh` → verify disk giảm
3. Verify cron 6h cleanup active
4. Test rollback flow (dry-run)

### C7 — Knowledge / Bảng Nhận Việc / Wiki
**Module test**: `/admin/improvement-requests` + `/admin/knowledge/*` + `/admin/feedback`
**Journey**:
1. Gửi feedback `/feedback/new` "Bột matcha hết" TEST → verify IR tự tạo source=feedback
2. Mở `/admin/improvement-requests` → click "Nhận việc" → verify cột Người claim
3. Click "Báo xong" → nhập PR link + commit hash TEST → verify status fixed
4. Filter "Tôi đang claim" → verify list filter

### C8 — QA Audit (READ-ONLY mở rộng — tier visual)
**Test journey**: Audit cả Wave 10 deploy theo CHECKLIST 10 bước × 13 trang Tài chính + 8 chức năng Batch 2.1.
KHÔNG CRUD destructive — nhưng PHẢI:
- Screenshot full page mỗi trang (BEFORE)
- Detect duplicate header / sidebar
- Bash grep verify 0 hardcode mock
- Test filter / search / pagination READ-only

### C9 — HR / Lương / BHXH
**Module test**: 7 trang `/admin/hr/*`
**Journey**:
1. Tạo NV TEST → assign chức danh → verify cây phòng ban
2. Chấm công TEST 1 ngày → verify tổng tháng
3. Tính lương 3P TEST → verify công thức (Position+Person+Performance)
4. Test cảnh báo HĐLĐ 60/30/7 ngày (sau khi C9 commit task #2)

### C10 — Sản xuất / Kho NVL+TP / HACCP / Norms
**Module test**: `/admin/manufacturing/*`
**Journey**:
1. Tạo BOM TEST → 1 SP thành phẩm + 3 NVL → save → verify
2. Tạo Lệnh SX TEST → wizard chọn SP finished_goods → "Tạo BOM ngay" prefill productId → verify
3. Mở Định mức norms → tạo định mức TEST → submit → workflow approve → verify
4. Verify KHÔNG còn data mẫu (BUG-009 đã fix)

### C11 — Marketing / Phân khúc / Loyalty / Campaign
**Module test**: `/admin/marketing/*` + `/admin/ads/leads`
**Journey**:
1. Tạo Lead TEST từ landing → verify ghi `ads_leads`
2. Convert Lead → HV TEST → verify ghi `customers` (PII mask SĐT/email)
3. Tạo campaign TEST → segment audience → verify count

### C12 — Web Phache đào tạo
**Test journey**:
1. Mở phache.com.vn (browser thường) → đăng ký khoá TEST → cọc 100.000đ TEST → verify ghi vào ERP
2. Verify token JWT/HMAC 5 lớp bảo mật

### C15 — Web nguyenlieuantoan.com
**Stand-by — chờ Letri paste tab + spec sync 2 chiều**

### C16 — Quản trị Hệ thống
**Module test**: `/admin/system/*` + `/admin/users-roles/*` + `/admin/companies/*` + `/admin/databases/*` + `/admin/branches/*` + `/admin/warehouses/*` + `/admin/media/*`
**Journey** (sau khi C16 fix gán nhóm SP):
1. Tạo user TEST → gán role → verify đăng nhập được
2. Tạo CN TEST → assign kho → verify scope
3. Sửa nhóm SP TEST → bắt buộc lý do ≥10 ký tự → verify audit log
4. Xem audit log → verify entry product_group_change

---

## 3. ÁP DỤNG 14 NGUYÊN TẮC (TỪ MEMORY RULE)

Mỗi C đọc memory `feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐ (em vừa ghi). Tóm tắt:
- A. Cơ bản (1-4): không OK nếu chỉ load + tâm thế user + data prefix TEST + verify 4 layer
- B. Edge case (5-7): 6 case mỗi form + undo/cancel + keyboard
- C. Toàn diện (8-10): responsive + a11y + báo cáo bảng acceptance
- D. CRUD thật (11-14): CREATE/UPDATE/DELETE thật + persistent DB + edge data thật + KHÔNG kết luận "OK" nếu chỉ happy

---

## 4. QUY TRÌNH 5 BƯỚC MỖI C

### Bước 1: HỎI LETRI MÀN NÀO (giống C4 đã làm)
TRƯỚC khi attach browser → hỏi Letri:
```
@Letri: Em (C<N>) chuẩn bị test full user journey module <X>. Anh đang mở browser nào?
A. Chrome DevTools MCP
B. Claude in Chrome extension
C. Browser "màn trái" (computer-use)
D. Browser khác
```
Đợi xác nhận → attach.

### Bước 2: TẠO FILE BÁO CÁO
File: `c<N>-<name>/TEST-WAVE10-USER-JOURNEY-CRUD-<module>-20260520.md`

Cấu trúc:
```markdown
# TEST C<N> — Full User Journey + CRUD thật (20/5/2026 HHMM)

**Browser**: <A/B/C/D - Letri xác nhận>
**Module**: <module>
**Người test**: C<N>

## Trang X: <URL>
| # | Action | Expected | Actual | Screenshot | Status |
|---|--------|----------|--------|-----------|--------|
| 1 | Navigate URL | 200 | OK | [link] | ✅ |
| 2 | CREATE record TEST | Toast + list | OK | [link] | ✅ |
| 3 | RELOAD → record còn | Persistent | OK | [link] | ✅ |
| 4 | UPDATE field | Save → list update | OK | [link] | ✅ |
| 5 | DELETE | Confirm → vanish + reload vanish | OK | [link] | ✅ |
| 6 | Edge case rỗng | Validation báo | OK | [link] | ✅ |
| 7 | Edge case sai format | Validation | LỖI: KHÔNG validate | [link] | 🔴 BUG |
...

## TỔNG: PASS X / WARN Y / FAIL Z
## BUG mới: <list>
```

### Bước 3: TEST 10 BƯỚC × N TRANG
ETA 10-20 phút/trang.

### Bước 4: GHI GAP DEVELOPMENT
File: `c<N>-<name>/GAP-WAVE10-TEST-USER-JOURNEY-20260520.md`

Nội dung:
```markdown
# GAP phát triển hệ <module> sau test (20/5/2026)

## GAP nghiệp vụ (phát hiện qua test)
1. <module> thiếu chức năng X (e.g. Cashbook thiếu nút Tải Excel)
2. <module> sai validation Y (e.g. số tiền âm chưa chặn)

## GAP UX
1. ...

## GAP performance
1. ...

## Đề xuất phát triển tiếp
- Sprint A (60p): fix BUG P0
- Sprint B (90p): bổ sung chức năng X
- Sprint C (sau): nice-to-have
```

### Bước 5: SAU XONG → BÁO CEO ERP qua FILE
- TASK-LOG-20260520.md ghi entry DONE
- HANDOVER nếu cần Wave deploy

---

## 5. TIẾT KIỆM TOKEN (Letri ép)

- **1 worker test duy nhất** mỗi C (KHÔNG 4-5 worker trùng)
- Token ≤ 30K mỗi worker test
- KHÔNG dump toàn bộ HTML — trích nút lỗi
- READ-only verify trong DevTools (KHÔNG copy paste full response)
- Báo qua FILE (KHÔNG chat tab Letri)

---

## 6. TIER DESTRUCTIVE ACTION

| Action | Cho phép | Ràng buộc |
|--------|----------|-----------|
| READ | ✅ Tự test | KHÔNG cần xin |
| CREATE prefix TEST- | ✅ Tự test | Prefix rõ + nhỏ |
| UPDATE chính record TEST | ✅ Tự test | CHỈ record do C tạo |
| DELETE chính record TEST | ✅ Tự test | CHỈ record do C tạo |
| Export Excel/PDF | ❌ KHÔNG | Có thể chứa PII |
| Send SMS/Email/Zalo thật | ❌ KHÔNG | Có thể spam KH |
| Approve workflow | ⚠️ XIN Letri | Downstream side effect |
| Payment chuyển tiền | ❌ TUYỆT ĐỐI KHÔNG | Tiền thật |

---

## 7. SAU 14 C TEST XONG

CEO ERP em sẽ:
1. Đọc 14 file TEST report
2. Đọc 14 file GAP development
3. Tổng hợp PRIORITY MATRIX (P0/P1/P2/P3 BUG + GAP)
4. Soạn ROADMAP Wave 11 phát triển tiếp theo
5. Gộp Batch deploy fix BUG P0 + thêm chức năng P1

---

## 8. ETA + WORK PARALLEL

**Tổng**: 14 C × ~2 giờ trung bình test = 28 giờ work nếu sequential. **Song song**: 14 C parallel = ~2 giờ wall clock.

→ Mỗi C bắt đầu **NGAY sau khi anh paste BROADCAST này vào tab tương ứng** + hỏi anh "màn nào".

---

— CEO ERP, 20/5/2026 sau Letri ép BROADCAST 14 C áp dụng RULE C4 v1.1
