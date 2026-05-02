# 📚 Wiki Wecha POS — Mục lục

**Module**: Wecha POS-FNB v4 (auto-cấp PosKey AI 100%)
**URL production**: `https://api.phache.com.vn`
**Branch git chính**: `feat/auto-poskey-flow` (sẽ merge `main` sau Letri OK)

---

## 🗂️ Cấu trúc

| File | Nội dung | Đối tượng đọc |
|---|---|---|
| `00-INDEX.md` (file này) | Mục lục + map task → file | Tất cả CEO |
| `01-architecture.md` | Kiến trúc tổng thể: backend NestJS + DB schema + auto-flow | CEO POS-V4, FE, n8n |
| `02-auto-poskey-flow.md` | Chi tiết luồng AUTO 100%: form → mã KM → QR → bank webhook → cấp key | CEO POS-V4, FE |
| `03-api-reference.md` | Danh sách 14 endpoint mới + request/response schema | CEO FE landing, n8n |
| `04-db-schema.md` | DB tables + columns + indexes + migration | CEO POS-V4 |
| `05-deploy-runbook.md` | Quy trình deploy 5 wave + rollback + 7-step pre-deploy mới | CEO POS-V4, Opus |
| `06-troubleshooting.md` | FAQ + 16 GOTCHA đã gặp + fix recipe | Tất cả CEO khi gặp bug |
| `07-pricing-promo.md` | Bảng giá + 5 mã KM demo + cách Letri tạo mã mới | Letri qua Swagger |

---

## 🎯 Map task → file đọc

### "Em là CEO FE — cần làm landing đăng ký"
1. Đọc `01-architecture.md` (hiểu flow)
2. Đọc `02-auto-poskey-flow.md` (5 bước UI)
3. Đọc `03-api-reference.md` (4 endpoint public phải gọi)
4. Đọc `07-pricing-promo.md` (4 gói + 5 mã KM)
5. Brief đầy đủ: `briefs/2026-05-02-BRIEF-FE-LANDING-DANG-KY-POS.md`

### "Em là CEO n8n — cần làm Telegram alert"
1. Đọc `01-architecture.md` (hiểu module Notifications)
2. Đọc `03-api-reference.md` mục webhook nội bộ
3. Brief đầy đủ: `briefs/2026-05-02-BRIEF-N8N-TELEGRAM-ALERT-ADDON.md`

### "Em là CEO POS-V4 mới (handover) — bắt tay vào việc"
1. Đọc `01-architecture.md` + `04-db-schema.md`
2. Đọc `06-troubleshooting.md` (16 GOTCHA)
3. Đọc handover gần nhất `orchestrator-ceo/ceos/handovers/HANDOVER-CPOS-V4-*.md`

### "Letri muốn tự tạo mã KM mới qua Swagger"
1. Đọc `07-pricing-promo.md` mục "Tạo mã KM"

### "Có sự cố production"
1. Đọc `05-deploy-runbook.md` mục "Rollback"
2. Đọc `06-troubleshooting.md` tìm symptom

---

## 🔗 Reference ngoài wiki

- **Plan tổng**: `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md`
- **Memory rules**: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/`
  - `playbook_deploy_app_wecha.md` (16 GOTCHA đã ghi)
  - `feedback_no_bypass_safe_deploy_confirm.md`
  - `feedback_deploy_must_backup.md`
  - `feedback_no_password_in_chat.md`
  - `feedback_n8n_docker_dont_touch.md`
- **Handover gần nhất**: `orchestrator-ceo/ceos/handovers/HANDOVER-CPOS-V4-20260501-EOD.md`
- **Lessons-learned**: `POS-FNB-V4/docs/lessons-learned/2026-05-02-deploy-auto-poskey-4-incidents.md`
- **Code workspace**: `/Users/letri/Projects/erp-project/POS-FNB-V4/backend/`

---

**Last updated**: 2026-05-02 by CEO POS-V4 (sau khi deploy auto-poskey production)
