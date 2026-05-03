# Wecha SaaS Pattern — Mục Lục Tổng

> Pattern chuẩn để build mọi sản phẩm SaaS của Wecha.
> Học từ POS-FNB v4 (build xong 3/2026). Áp dụng cho HRM, ERP, LMS, future apps.
> Cập nhật: 2026-05-03 | Owner: Letri | Version: 1.0

---

## Danh sách file

| File | Nội dung | Đọc khi nào |
|------|----------|-------------|
| `01-architecture.md` | Kiến trúc 4 layer tổng | Bắt buộc đọc đầu tiên |
| `02-skeleton-backend.md` | NestJS skeleton + module list + convention | Khi init backend app mới |
| `03-skeleton-apps-script.md` | Apps Script skeleton + folder structure | Khi init client sheet |
| `04-payment-flow.md` | VietQR + Sepay + license auto-cấp | Khi build payment/license |
| `05-license-system.md` | Format key, guard, plan, sheet binding | Khi build license module |
| `06-deploy-process.md` | 10-step deploy, safe-deploy.sh, rollback | Trước mọi lần deploy |
| `07-replicate-checklist.md` | Checklist build app mới từ POS-FNB | Khi start app mới (HRM/LMS/ERP) |
| `08-legacy-website-redesign-playbook.md` | ⭐ Pattern redesign website legacy có sẵn + tích hợp ERP CRM | Khi redesign website brand (phache, nguyenlieuantoan, future) |

---

## Map "Muốn build app X" → Đọc theo thứ tự

### Muốn build Wecha HRM

1. `01-architecture.md` — hiểu tổng thể 4 layer
2. `07-replicate-checklist.md` — làm theo checklist HRM
3. `02-skeleton-backend.md` — copy skeleton, đổi prefix `apipos_` → `apihrm_`
4. `05-license-system.md` — đổi prefix key `WECHA-` → `WHRM-`
5. `03-skeleton-apps-script.md` — init client sheet HRM
6. `04-payment-flow.md` — cấu hình VietQR + Sepay cho HRM
7. `06-deploy-process.md` — deploy lên VPS port 3120

### Muốn build Wecha LMS

1. `01-architecture.md` — hiểu tổng thể 4 layer
2. `07-replicate-checklist.md` — làm theo checklist LMS
3. `02-skeleton-backend.md` — copy skeleton, đổi prefix `apipos_` → `apilms_`
4. `05-license-system.md` — đổi prefix key `WECHA-` → `WLMS-`
5. `03-skeleton-apps-script.md` — init client sheet LMS (ngành: pha chế/mở quán)
6. `04-payment-flow.md` — cấu hình VietQR + Sepay cho LMS
7. `06-deploy-process.md` — deploy lên VPS port 3130

### Muốn build Wecha ERP

1. `01-architecture.md` — hiểu tổng thể 4 layer
2. `07-replicate-checklist.md` — làm theo checklist ERP
3. `02-skeleton-backend.md` — copy skeleton, đổi prefix `apipos_` → `apierp_`
4. `05-license-system.md` — đổi prefix key `WECHA-` → `WERP-`
5. `03-skeleton-apps-script.md` — client sheet ERP (ngành: kế toán/kho)
6. `04-payment-flow.md` — cấu hình payment ERP
7. `06-deploy-process.md` — deploy lên VPS port 3140

---

## Port mapping chuẩn Wecha SaaS

| App | Port API | DB name | Key prefix | Subdomain |
|-----|----------|---------|------------|-----------|
| POS-FNB | 3110 | `phache_pos_db` | `WECHA-` | `api-pos.phache.com.vn` |
| HRM | 3120 | `phache_hrm_db` | `WHRM-` | `api-hrm.phache.com.vn` |
| ERP | 3140 | `phache_erp_db` | `WERP-` | `api-erp.phache.com.vn` |
| LMS | 3130 | `phache_lms_db` | `WLMS-` | `api-lms.phache.com.vn` |

---

## Nguyên tắc bất biến

1. **Backend dấu code** — khách không bao giờ thấy source, chỉ gọi HTTPS API
2. **License auto-cấp** — không nhập tay, Sepay webhook xử lý hoàn toàn
3. **Brand Wecha matcha green** — mọi UI giữ `#4CAF50` + font Be Vietnam Pro
4. **Header tiếng Việt** — sheet template tiếng Việt, key English
5. **Sheet CaiDat dynamic** — shop_name + logo_url đọc từ sheet, không hardcode

---

## References

- Memory rule: `~/.claude/projects/.../memory/rule_wecha_saas_pattern.md`
- SOP deploy: `wiki/sop/SOP-PRE-DEPLOY-10-STEPS.md`
- Brand master: `src/KieuDang.html` (POS-FNB v4)
- UI feedback: `memory/feedback_ui_wecha_crystal_glass.md`
