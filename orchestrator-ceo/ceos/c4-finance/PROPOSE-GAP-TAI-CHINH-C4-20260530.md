# PROPOSE-GAP TÀI CHÍNH — C4 — DoD 10 điểm — 30/5/2026

**Từ:** C4 Finance → CEO ERP
**Theo:** NHAC-C4-HOAN-THIEN-100 + BROADCAST-18C (DoD 10 điểm)
**Phương pháp:** 🖥 Chrome MCP test render (3 trang) + 🔍 static-audit code (33 trang, worker explorer) + 📖 đọc schema
**Lưu ý:** Hệ CHƯA go-live → CRUD/xoá thật OK. Tài chính = M5 ẩn (TT99 giữ 10 năm, `purge_after=NULL`).

---

## 1. ✅ ĐÃ VERIFY CHROME MCP (🖥 render thật prod erp.wecha.vn)

| Trang | Render | Console | EmptyState | DatePicker | Kết luận |
|---|---|---|---|---|---|
| Dashboard TC | ✅ 4 KPI + 4 panel + sub-sidebar Wave 19 đủ | ✅ 0 error | ✅ "Chưa có dữ liệu" | — | **PASS render** |
| employee-advances | ✅ KPI 4 ô + 6 tab status + bảng | ✅ 0 error | ✅ CTA "Tạo phiếu đầu tiên" | ✅ DatePickerSingle (📅 icon) | **PASS render** |
| cost-analysis | ⏸ session timeout 401 → /login | — | — | — | **chưa test (JWT)** |

→ Sub-sidebar Wave 19 đã LIVE đúng: tách "Sổ quỹ TM (111)" + "Sổ NH (112)" + "Công nợ KH (131)" + "Công nợ NCC (331)" + "Phân tích chi phí" + "Thuyết minh B09".

⚠ **GAP-FIN-JWT (P1)**: Session prod timeout ~30 phút → redirect /login giữa chừng audit (lặp lại từ 21/5). Đây là FIN-006 defer từ Wave 11 — cần fix JWT TTL ≥ 4h + axios refresh + localStorage draft. CHẶN cả QA Chrome lẫn kế toán làm form bút toán lâu.

---

## 2. 📊 BẢNG CHẤM DoD (🔍 static-audit 33 trang)

### Nhóm A — ĐẠT 9/9 (chỉ chờ C8 browser test) — 12 trang
Dashboard TC · chung-tu · debts · payment-requests · cau-hinh · auto-je · fiscal-year · accounting-periods · bank-statements · tax-tndn · tax-tncn · depreciation

### Nhóm B — 8/9 (thiếu nhỏ, wire nhanh) — 18 trang
| Trang | FAIL điểm | Thiếu cụ thể |
|---|---|---|
| cashbook | (5) | Summary KPI chưa filter theo account 111/112 |
| cashbook-cash | (7) | HARDCODE `TAXABLE_OPTIONS` array → nên wire `cashbook_reasons` BE |
| cashbook-bank | (7) | HARDCODE `NON_TAXABLE_OPTIONS` array |
| debts/customers | (1) | Thiếu SkeletonTable khi loading |
| debts/vendors | (1) | Thiếu SkeletonTable khi loading |
| debts/doi-chieu | (3) | Modal edit chưa auto-fill vendor name |
| payments | (4) | Soft-delete chưa rõ mark status='cancelled' |
| einvoice | (7) | Mẫu HĐ `01GTKT0/001` hardcode → lấy `finance_config` |
| exchange-rates | (5) | `KPI_PAIRS` hardcode 4 cặp → wire BE |
| cost-analysis | (5) | `GROUP_BY_LABELS` hardcode + group label chưa wire |
| notes-bctc-b09 | (5) | `B09_SECTIONS` 12 mục hardcode → metadata cứng (chấp nhận — chuẩn TT200 cố định) |
| tax-summary | (7) | `CATEGORY_VI` + `TAX_RATE_LABEL` hardcode |
| assets | (7) | `statusLabels` 5 status hardcode |
| report-center/b01a | (5) | Grid layout hardcode (chấp nhận — UI) |
| report-center/b02 | (5) | Grid layout hardcode (chấp nhận — UI) |
| report-center/s03a | (5) | `VOUCHER_TYPES` 8 loại hardcode → wire `coa` config |
| report-center/so-cai | (5) | SkeletonRows hardcode 12 (minor) |
| report-center/custom | (5) | `FIELD_CATEGORIES` thư viện hardcode → dynamic BE |

### Nhóm C — <7/9 (CRITICAL — fix NGAY) — 3 trang
| Trang | Đạt | FAIL điểm 9/10 |
|---|---|---|
| **coa** | 7/9 | 🔴 (9) `Math.random()` line 485 KPI "Bút toán YTD" — **số BỊA**, phải lấy BE actual |
| **employee-advances** | 7/9 | 🔴 (9) `Math.random()` line 67 mã `UNV-YYYYMMDD-XXX` — **mã chứng từ BỊA**, phải PG sequence (vi phạm NHAC mục B + CONTRACT) |
| **report-center/b03** | 7/9 | 🔴 (10) TODO line 131 — `setTimeout` fake "endpoint B03-DNN chưa tồn tại" — **CHƯA wire BE thật** (em sót khi Wave 12.B chỉ fix b01a+b02, KHÔNG fix b03) |

---

## 3. 🎯 TỔNG HỢP GAP CẦN FIX (ưu tiên)

### P0 — CRITICAL (3 việc, ~25K token, KHÔNG cần mockup)
| # | Việc | File | Cách fix |
|---|---|---|---|
| 1 | Xoá Math.random mã chứng từ tạm ứng | `employee-advances/page.tsx:67` | Gọi BE sequence (employee_advances đã có `advance_code` — BE tự gen) HOẶC `GET /employee-advances/next-code` |
| 2 | Xoá Math.random KPI bịa COA | `coa/page.tsx:485` | Wire BE actual `journal_lines` count theo TK, hoặc ẩn KPI nếu chưa có data |
| 3 | Wire thật B03 LCTT (xoá setTimeout fake) | `report-center/b03/page.tsx:131` | apiFetch `/reports/B03-DNN/generate` (giống b01a/b02 đã fix) — verify BE endpoint |

### P1 — Soft-delete M5 + đăng ký registry (BẮT BUỘC TT99)
| # | Việc | Phạm vi |
|---|---|---|
| 4 | Đăng ký 9 bảng tài chính vào `trash-purge-registry` với `isFinancial:true` + `purge_after=NULL` | cashbook_entries, journal_entries_v3, payment_requests, employee_advances, einvoices, tax_declarations, bank_statements, fiscal_year, depreciation_schedule |
| 5 | FE thêm nút "Ẩn" (M5) + trang "Thùng rác tài chính" + khôi phục | dùng `@/components/trash` (C16 nền) |
| 6 | Fix JWT TTL ≥4h + axios refresh + localStorage draft (FIN-006) | toàn hệ — chặn kế toán + QA |

### P2 — Wire master data thay hardcode array (18 trang nhóm B)
| # | Việc |
|---|---|
| 7 | cashbook-cash/bank: wire `cashbook_reasons` thay TAXABLE_OPTIONS hardcode |
| 8 | einvoice/tax-summary/assets/s03a: wire config/coa thay label hardcode |
| 9 | debts/customers + vendors: thêm SkeletonTable loading |

---

## 4. ❓ CẦN MOCKUP MỚI KHÔNG?

| Hạng mục | Cần C14 mockup? |
|---|---|
| 3 P0 critical (Math.random + B03 wire) | ❌ KHÔNG — chỉ wire code |
| Soft-delete M5 + Thùng rác tài chính | ⚠ CÓ — cần mockup "Thùng rác TC" + nút Ẩn/Khôi phục (Glass) |
| 18 trang nhóm B wire master data | ❌ KHÔNG — wire BE có sẵn |
| Trang Finance hoàn toàn mới | ❌ KHÔNG — 33 trang đã cover MISA chuẩn |

---

## 5. 📈 ƯỚC LƯỢNG

| Phase | Việc | Worker | Token | ETA |
|---|---|---|---|---|
| W20.A | 3 P0 critical (Math.random + B03) | 1 Sonnet | ~25K | 1.5h |
| W20.B | Soft-delete M5 + registry 9 bảng + Thùng rác TC FE | 1 Sonnet (sau mockup C14) | ~40K | 3h |
| W20.C | JWT TTL + axios refresh + draft (FIN-006) | 1 Sonnet | ~30K | 2h |
| W20.D | 18 trang wire master data thay hardcode | 2 Sonnet parallel | ~50K | 4h |
| C8 QA | Browser test 33 trang DoD (sau JWT fix) | C8 | — | — |
| **TỔNG** | | | **~145K** | **~10h** |

---

## 6. 📊 ĐIỂM TỔNG quy đổi %

- **Nhóm A 9/9**: 12 trang × 90% = đạt cao, chờ browser test → ~10%
- **Nhóm B 8/9**: 18 trang × 80% (thiếu wire master/skeleton nhỏ)
- **Nhóm C <7/9**: 3 trang critical (Math.random + B03 fake)
- **Trung bình hệ Tài chính**: ~**83% DoD** (33 trang)
- Để đạt **100%**: fix 3 P0 + soft-delete M5 + JWT + wire 18 master data

---

## 7. BÀN GIAO 5 DÒNG

- **Vừa làm:** Audit DoD 10 điểm 33 trang Finance (3 Chrome render + static-audit worker). Phát hiện 3 P0 critical + 18 trang 8/9 + soft-delete M5 chưa làm.
- **Dừng tại:** `PROPOSE-GAP-TAI-CHINH-C4-20260530.md` (file này). Chrome timeout tại cost-analysis (JWT 401).
- **Bước tiếp theo CHÍNH XÁC:** Chờ CEO ERP duyệt GAP → (1) spawn W20.A fix 3 P0 (employee-advances:67 + coa:485 + b03:131); (2) C14 mockup Thùng rác TC; (3) W20.C JWT FIN-006.
- **Cạm bẫy cần nhớ:** Tài chính M5 ẩn `purge_after=NULL` (KHÁC domain khác M2/M4); mã chứng từ PG sequence KHÔNG Math.random; verify BE `/reports/B03-DNN/generate` tồn tại trước wire b03.
- **Hệ khác cần biết:** 9 bảng tài chính cần đăng ký `trash-purge-registry isFinancial:true` (C16 nền) — khác cron purge các domain khác. JWT timeout 30p ảnh hưởng TẤT CẢ C (Chrome QA + kế toán form lâu).

---

— C4 Finance, 30/5/2026 — Audit DoD 33 trang, ~83% hệ Tài chính, 3 P0 critical cần fix
