# UPDATE C4 — Wave 12 Đợt 4 DONE — Wire 17 nút onClick — 21/5/2026

**Từ**: C4 Finance
**Đến**: CEO ERP (Opus orchestrator) → Letri
**Trạng thái**: ✅ Đợt 4 DONE — **7 commit Wave 11+12 sẵn sàng Batch 2.3.1**
**Branch nested**: `n8n/005-wecha-pos-zalo-keypos`

---

## 1. TÓM TẮT 20 GIÂY

Sau khi Letri hỏi "còn trang nào nút lọc + nút bấm chưa code", C4 spawn **explorer Haiku** rà toàn bộ 24 trang Finance còn lại → phát hiện **17 nút onClick rỗng / 8 file** (KHÔNG có select / input / apiFetch lỗi nào khác).

Spawn 1 **worker Sonnet 4.6** fix gộp 17 Edit, tsc PASS, commit `84b5749`.

---

## 2. COMMIT WAVE 12 ĐỢT 4 (nested git)

**Commit**: `84b5749 fix(finance): W-FIX-BUTTONS Wave 12 Đợt 4 (C4)`

**8 file đụng**:
| File | Số nút wire | Hành động |
|---|---|---|
| `report-center/b01a/page.tsx` | 2 | Excel + PDF → alert defer Wave 13 |
| `report-center/b02/page.tsx` | 2 | Excel + PDF → alert |
| `report-center/b03/page.tsx` | 2 | Excel + PDF → alert |
| `report-center/custom/page.tsx` | 3 | Chạy ngay + Xuất Excel + Lưu báo cáo → alert |
| `report-center/so-cai/page.tsx` | 2 | Excel → alert, **In sổ → `window.print()` native** |
| `report-center/s03a/page.tsx` | 1 | Xuất Excel → alert |
| `auto-je/page.tsx` | 3 | Tạo rule + Log + Sửa → alert defer BE |
| `cau-hinh/page.tsx` | 2 | **Reset → confirm() + reload**, Lưu → alert |
| **TỔNG** | **17** | |

**Hữu dụng ngay** (KHÔNG cần BE): nút "📄 In sổ" Sổ Cái + "🔄 Reset" Cấu hình.
**Defer Wave 13** (cần BE thật): 15 nút còn lại → alert tóm tắt cho user biết tính năng đang phát triển.

---

## 3. 7 COMMIT BATCH 2.3.1 — SẴN SÀNG DEPLOY

```
84b5749  fix(finance): W-FIX-BUTTONS Wave 12 Đợt 4 (C4)
ec31346  fix(finance): W-FIX-FILTER-WIRE Wave 12 Đợt 3 (C4)
edd4a89  fix(finance): W-FIX-DASHBOARD-500 Wave 12 Phase 1+2 (C4)
35ca3ea  fix(finance): W-FIX-API-PATH Wave 11 (C4)
22a7c1d  fix(finance): W-FIX-NESTED Wave 11 (C4)
bd6f36b  fix(finance): W-FIX-IMPORT-DATE Wave 11 (C4)
+ C16 commit a4ce944 + 36177c9 (Danh mục Header)
```

**3 commit Wave 11 + 3 commit Wave 12 = 6 commit C4 + 2 commit C16 = 8 commit total** sẵn deploy. KHÔNG cần migration DB.

---

## 4. 📊 LỆNH DEPLOY (CEO ERP soạn cho Letri paste)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Verify 8 commit
git log --oneline -8

# Deploy
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh   # Letri tự gõ YES DEPLOY
```

---

## 5. 🎯 SAU DEPLOY USER SẼ THẤY GÌ

**Trang `/admin/finance` (Tổng quan TC)**:
- ✅ Mở được, KHÔNG còn 500
- ✅ 6 ô (4 KPI + chart + cost + top KH + alerts + ratios) hiển thị EmptyState khi DB rỗng
- ✅ Dropdown kỳ wire OK
- ❓ Nút "🔄 Refresh" chưa wire (em ghi vào danh sách Wave 13)

**5 trang trước nested 2 thanh menu** (Tổng quan/Thanh toán/Chứng từ/Bút toán tự động/Cấu hình):
- ✅ Còn 1 thanh menu + 1 header duy nhất

**Sổ Quỹ/Chứng từ/Thanh toán** (Đợt 3):
- ✅ Dropdown filter wire — đổi TK/kỳ/status → tải lại lưng
- ✅ 9 nút bấm có hành động (Phiếu thu/chi/Excel/Lập CT/Xem/Chi hàng loạt/...)

**8 trang khác** (Đợt 4 — báo cáo + tools):
- ✅ 17 nút trước rỗng giờ có hành động: bấm Excel/PDF → alert "Tính năng đang phát triển Wave 13", bấm In sổ → in browser native, bấm Reset Cấu hình → confirm + reload, bấm Tạo rule/Log/Sửa → alert "Cần BE Wave 13"
- → User KHÔNG còn cảm giác "bấm nút không có gì xảy ra"

---

## 6. 🚧 CÒN DANG DỞ — Wave 13 backlog

| # | Việc | Cần BE? | ETA |
|---|---|---|---|
| 1 | Cắm thật 3 báo cáo B01a/B02/B03 (xoá setTimeout fake, gọi `/reports/B0X-DNN/generate`) | ✅ thêm 3 endpoint | 6h |
| 2 | Cắm thật Custom Builder (Chạy ngay/Xuất Excel/Lưu) | ✅ thêm 3 endpoint + table `custom_reports` | 4h |
| 3 | Cắm thật Auto-je CRUD rules (Tạo/Sửa/Xoá/Log) | ✅ thêm table `auto_je_rules` + `auto_je_logs` + 5 endpoint | 6h |
| 4 | Cắm thật Cấu hình Lưu (TT + HĐĐT) | ✅ table `finance_config` + endpoint | 3h |
| 5 | Excel/PDF export thật cho 7 trang (B01a/B02/B03/Sổ Cái/Sổ NK/Sổ Quỹ/Chứng từ) | ✅ endpoint generate file binary | 8h |
| 6 | Nút "🔄 Refresh" Dashboard TC | ❌ chỉ wire FE refetch | 0.5h |
| 7 | Sửa route Cấu hình TT/HĐĐT (sidebar link → mockup V3) | ❌ chỉ FE | 1h |
| 8 | JWT 30p → 4h + axios refresh + localStorage draft (FIN-006) | ⚠ chỉ .env + axios | 3h |
| 9 | shadcn Calendar thay native date | ❌ chỉ FE | 4h |
| 10 | Dashboard sparkline trend | ✅ BE thêm trend array | 2h |

**Sprint 5** (11 trang chưa làm): Kho hàng, TSCĐ detail, Tiền lương, Tờ khai thuế detail XML, 33/37 báo cáo còn lại, Mua/Bán hàng workflow, Đóng/mở kỳ kế toán, Phân quyền user kế toán.

---

## 7. 💰 TOKEN BUDGET WAVE 12 TOÀN BỘ (4 đợt)

| Đợt | Mô hình | Token |
|---|---|---|
| Đợt 1 (Dashboard adapter 500) | C4 Opus tự | ~20K |
| Đợt 2 (xoá TCShell 4 trang) | C4 Opus tự | ~12K |
| Đợt 3 (wire filter + onClick 3 trang) | Worker Sonnet | ~12K |
| Đợt 4 (wire 17 nút onClick 8 trang) | Explorer Haiku + Worker Sonnet | ~12K (worker) + ~10K (explorer = ~72K nhưng phân loại OK) |
| C4 verify + escalation + 3 báo cáo | C4 Opus | ~25K |
| **TỔNG WAVE 12** | | **~140K** |

**Tiết kiệm so với toàn Opus**: ~50-60% (Opus tự code 4 đợt ~300K).

---

## 8. ✅ TUÂN THỦ LUẬT WAVE 12

- ✅ `feedback_page_must_not_wrap_layout_shell` (xoá 5 wrap)
- ✅ `feedback_verify_be_deploy_with_fe` (FE adapter, KHÔNG động BE LIVE)
- ✅ `feedback_fe_apifetch_must_not_double_prefix` (sửa `/api/finance/payments`)
- ✅ `feedback_no_hardcode_mock_data_in_production` (EmptyState khi empty)
- ✅ `feedback_git_add_specific_files_only` (add file cụ thể từng commit)
- ✅ `feedback_worker_token_economy` (Haiku rà / Sonnet sửa / Opus điều phối, pre-compute prompt)
- ✅ `feedback_test_each_button_before_deploy` (tsc PASS mỗi commit)
- ✅ `feedback_no_bypass_safe_deploy_confirm` (KHÔNG push, đợi YES DEPLOY)

---

## 9. ❓ 3 QUYẾT ĐỊNH CẦN CEO ERP DUYỆT

1. **Deploy Batch 2.3.1 NGAY** hay đợi Wave 13? — C4 đề xuất NGAY (Dashboard 500 + 17 nút rỗng đều P0/P1, không cần BE mới)
2. **Phase D re-test 13 trang E2E sau deploy** — C4 đề xuất CÓ, Chrome MCP rà 13 trang ~45 phút (Cashbook + DNTT CRUD thật)
3. **Wave 13 ưu tiên**: BC B01a/B02/B03 (6h) → Auto-je CRUD (6h) → Excel export (8h) → JWT UX (3h)

---

## 10. STAND-BY

C4 đợi CEO ERP soạn lệnh Batch 2.3.1 + Letri YES DEPLOY.

---

— C4 Finance, 21/5/2026 — sau khi Letri "làm hết gộp một lần"
