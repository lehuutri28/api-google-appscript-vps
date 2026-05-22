# 🔰 HANDOVER OPUS CEO ERP — 22/5/2026 11:30

**Bàn giao từ**: Opus session 21/5 09:00 → 22/5 11:30 (~26h liên tục)
**Bàn giao đến**: Opus CEO ERP session mới
**Trigger**: Letri ép viết handover (RAM Claude CLI cao, có thể /clear)

---

## 1. 📋 BẠN PHẢI LÀM NGAY KHI NHẬN HANDOVER

1. **Đọc 4 file BẮT BUỘC**:
   - `orchestrator-ceo/ceos/handovers/PROMPT-HANDOVER-NEW-OPUS-CEO.md` ⭐⭐⭐ — 10 rule bất biến + format giao tiếp Letri
   - `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` — index 80+ memory rule
   - `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ — LUẬT TỐI THƯỢNG
   - File này (HANDOVER hôm nay)

2. **Verify state ERP prod**:
   ```bash
   curl -s https://erp.wecha.vn/api/health
   # → status: ok = Batch 2.6 LIVE (11:00:34 hôm nay)
   ```

3. **Verify git state code repo**:
   ```bash
   cd /Users/letri/Projects/erp-project/claude/pos-system
   git log --oneline -5
   # HEAD phải = 532ebd3 (W18-R1 Glass UI thay 67 native popup)
   git status --short
   # Chỉ tsbuildinfo cache modified (KHÔNG có file C dở)
   ```

---

## 2. 🎯 TÌNH HÌNH HIỆN TẠI (CẬP NHẬT 11:30 22/5)

### Đã LIVE prod hôm nay (2 batch)
| Batch | Time | Nội dung |
|---|---|---|
| **2.5** | 22/5 06:58 | 30 commit + 4 migration (0220 attachments + 0221 unique_mo + 0223 seed Letri tenant + 0225 integration_configs). 10 tính năng mới + 14 lỗi fix |
| **2.6** | 22/5 11:00 | 12 commit + 1 migration (0226 mo_schedule fields). 2 tính năng (Glass Dialog UI + Recover C1 BE) + 3 lỗi fix (67 native popup + Manufacturing 4 TODO + HACCP 15 alert) |

### Trạng thái 14 C
| C | Trạng thái | Pending |
|---|---|---|
| C1 Commerce | Test LIVE Batch 2.5 PASS + đang code lại `orders/page.tsx` refactor 650 dòng | Commit Batch 2.7 |
| C2 Integration | Test LIVE Batch 2.5 PASS 12/12 + Wave 17 LIVE | Wave 18 audit Q10-Q12 OR Phase 4 Twilio/SendGrid |
| C3 AI | RAG 45 khoá + chatbot bridge IR LIVE | Test live Batch 2.5 curl còn pending |
| C4 Finance | Wave 11 + 12 + 13 brief Thu/Chi MISA | Wave 13 Hệ Thu/Chi 6 Phase start |
| C5 LMS | Wave 11 7 P1 fix + self-audit DONE | J4 business rule "điều kiện xếp lớp" chờ Letri trả lời 3 câu |
| C6 Platform | Attachments + Wave 15 UI + Glass Dialog | Mount Provider DONE |
| C7 Knowledge | Bảng nhận việc LIVE | Wave 12 fix 2 BUG resolve/release |
| C8 QA Audit | Cycle 9 + 10 DONE | Cycle 11 audit Batch 2.6 |
| C9 HR | HĐLĐ alert + cron 08:00 LIVE | Migration 0221 Lương 3P compliance |
| C10 Manufacturing | Wave 12 + 14 mock fix + 7 P0 + HACCP toast DONE | Wave 15 wire BE Dashboard aggregate |
| C11 Marketing | Wave 11 MISA 5/5 Phase + 3 BUG nút fix LIVE | Wave 12 seed VN address district + ward |
| C12 WebPhache | Audit phache.com.vn | Audit chưa report file |
| C13 POS-V4 | 2 GAP mailer | Repo riêng |
| C15 Nguyenlieuantoan | Audit WordPress | Plan Wave 12 |
| C16 Administration | Wave 11.B + Migration 0223 seed + grid 4 cột master-data | Audit nhóm SP còn |

### Migration prod số mới nhất
**0226** (manufacturing mo_schedule_fields C10). Số kế tiếp cho C khác: **0227+**.

---

## 3. 🚨 LỖI ĐÃ GẶP HÔM NAY — TUYỆT ĐỐI KHÔNG LẶP LẠI

### A. Lỗi git CRITICAL — em `git reset --hard HEAD~1` huỷ commit C1 (tối 21/5)
- **Tình huống**: Em commit C1 BE bundle vào `a8624ad`, sau đó reset --hard để fix tsc → mất 21 file BE C1
- **Hậu quả**: C1 escalation CRITICAL sáng 22/5, em phải recover qua `git reflog cherry-pick a8624ad`
- **TRÁNH**: TUYỆT ĐỐI KHÔNG `git reset --hard` trên commit có code C khác → memory rule: `feedback_no_git_reset_hard_without_explicit_backup.md` (cần ghi)
- **Pattern an toàn**: dùng `git revert` thay vì `git reset --hard` cho commit đã có

### B. Lỗi deploy CRITICAL — `pnpm --filter web build` LOCAL chưa chạy → VPS fail (21:59 + 06:28)
- **Tình huống**: Em chỉ chạy `pnpm tsc --noEmit` (type check) → PASS. Nhưng webpack production build strict hơn tsc → fail trên VPS 2 lần liên tiếp
- **Lỗi cụ thể**: `react-day-picker` import trong DatePickerSingle.tsx nhưng KHÔNG có trong `apps/web/package.json` (local cài thủ công)
- **TRÁNH**: TRƯỚC khi ép Letri paste safe-deploy.sh — PHẢI chạy `pnpm --filter web build` LOCAL → verify "Compiled successfully"
- **Memory rule mới**: `feedback_must_run_production_build_local_before_deploy.md` ⭐⭐⭐⭐⭐⭐ (cần ghi)

### C. Lỗi package.json missing
- **Tình huống**: Code import `react-day-picker` + `date-fns` nhưng package.json KHÔNG có entry → local có node_modules cài trước, VPS pnpm install fresh không cài
- **TRÁNH**: Trước commit FE có import mới → `grep '"<package>"' apps/web/package.json || echo MISSING`
- **Memory rule**: `feedback_must_verify_package_json_before_deploy.md` ⭐⭐⭐⭐⭐ (cần ghi)

### D. Lỗi rule UI — 128 file dùng `window.confirm/alert` native (vi phạm Crystal Glass)
- **Tình huống**: Letri screenshot `/admin/units` popup trắng native → vi phạm brand
- **Fix**: Wave 18 — C6 build `<GlassConfirmDialog>` + `<GlassAlertDialog>` + spawn 5 worker auto-replace 67 file
- **Memory rule đã ghi**: `feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐

### E. Lỗi rule UI — 3 vấn đề chung toàn hệ (sidebar không nổi + breadcrumb thiếu + contrast tệ)
- **Tình huống**: Letri screenshot `/admin/units` + `/admin/master-data`
- **Fix**: C6 Wave 15 build active sidebar + Breadcrumb component + theme contrast WCAG AA
- **Memory rule đã ghi**: `feedback_ui_active_breadcrumb_contrast.md` ⭐⭐⭐⭐⭐

### F. Lỗi điều phối — em quên dispatch C đứng im
- **Tình huống**: Letri trách "C16 đứng im — các C khác cũng vậy chỉ C1+C4 làm việc"
- **TRÁNH**: Mỗi wake-up 5p — em PHẢI check 14 C, C nào idle ≥ 30p → tự dispatch task tiếp theo, KHÔNG đợi Letri trách

### G. Lỗi báo cáo deploy — không format Trước→Sau→Ai dùng→Test
- **Tình huống**: Em chỉ liệt kê commit hash kỹ thuật cho Letri (Letri không hiểu)
- **Memory rule đã ghi**: `feedback_letri_no_code_jargon_strict.md` lần 7 — TRƯỚC khi deploy PHẢI viết file BÁO CÁO đúng format

### H. Lỗi broadcast URL SAI (sáng 22/5)
- **Tình huống**: Em viết broadcast `/admin/integrations/*` (plural) — code thực `/admin/integration/*` (singular)
- **TRÁNH**: Trước khi paste link cho Letri/C — `curl -sS -o /dev/null -w "%{http_code}" <url>` verify 200 trước

### I. Lỗi service Claude busy (giữa session)
- **Tình huống**: API 500 hoặc "Service is busy" — KHÔNG phải lỗi code
- **Cách xử lý**: Bình tĩnh, không tranh cãi, chờ 1-2 phút retry

---

## 4. 🚀 LUẬT DEPLOY 8 BƯỚC + 10 CẤM

**File**: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_deploy_8_buoc_bat_buoc.md`

### Bước 0 verify TRƯỚC paste safe-deploy.sh (BẮT BUỘC)
1. `git status` SẠCH (chỉ tsbuildinfo OK)
2. Branch `n8n/005-wecha-pos-zalo-keypos` (Letri đã accept)
3. Migration mới commit + push origin
4. Package mới `pnpm add` + commit `package.json` + `pnpm-lock.yaml`
5. **`pnpm tsc --noEmit -p apps/web` PASS** + **`pnpm tsc --noEmit -p apps/api` PASS**
6. **`pnpm --filter web build` PASS LOCAL** (RULE MỚI sau lỗi tối qua — production webpack build, KHÔNG chỉ tsc)
7. **`pnpm --filter api build` PASS LOCAL**
8. Disk VPS `df -h /` < 80%
9. Verify `package.json` chứa TẤT CẢ package mới import

### 5 lệnh deploy chuẩn
```bash
# 1. Em: check disk
ssh root@157.10.199.124 "df -h / | awk 'NR>1{print \$5 \" \" \$1}'"

# 2. Em: push GitHub
cd /Users/letri/Projects/erp-project/claude/pos-system && git push origin n8n/005-wecha-pos-zalo-keypos

# 3. ANH paste + gõ "YES DEPLOY" trên terminal Mac
cd /Users/letri/Projects/erp-project && ./scripts/safe-deploy.sh n8n/005-wecha-pos-zalo-keypos

# 4. Em (SAU "DEPLOY SUCCESS"): apply migration mới
ssh root@157.10.199.124 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && for f in $(ls src/database/migrations/02XX_*.sql 2>/dev/null | grep -v "_down" | sort); do echo "=== Applying $(basename $f) ==="; psql "$DATABASE_URL" -f "$f"; done; pm2 restart pos-api'

# 5. Em: verify health
curl -s https://erp.wecha.vn/api/health
```

### 10 CẤM
1. Deploy code TRƯỚC apply migration (nhưng safe-deploy.sh đã handle)
2. Spawn worker code song song trên cùng workspace (workspace dirty)
3. Báo Letri test khi chưa verify post-deploy
4. Đoán nguyên nhân lỗi 500 — luôn SSH grep log TRƯỚC
5. Sửa migration đã apply prod
6. Import package chưa có trong `package.json`
7. `setTimeout(fn, > 24 days)` — Node cap về 1ms gây loop
8. `scp` full `.env` local → prod
9. Comment `#` inline trong lệnh paste (shell hiểu là argument)
10. Worker không commit + push origin sau khi xong

---

## 5. 📋 PENDING NGAY SESSION SAU LÀM

### A. Việc dở dang (có thể test browser)
1. **C1 commit nốt** `orders/page.tsx` refactor 650 dòng → Batch 2.7
2. **C5 chờ Letri trả lời 3 câu J4** business rule "điều kiện xếp lớp":
   - Câu 1: Tiêu chí "không đủ điều kiện thi" (A vắng>20% / B nợ học phí / C điểm TH<5 / D chưa nộp BT)
   - Câu 2: "Block xếp lớp" = chặn gì (A khoá tiếp / B ghi danh mới / C chứng chỉ)
   - Câu 3: Workflow override (A 1 cấp / B không override / C 2 cấp)

### B. Việc test live (broadcast 14C đã có)
- **File**: `orchestrator-ceo/ceos/BROADCAST-14C-TEST-LIVE-BATCH-2.5-20260522.md` — scope test cho từng C
- 13/14 C đã có RETROSPECTIVE file 21-05. C2 + C1 đã có TEST-LIVE-BATCH-2.5-C<N>-20260522.md

### C. Việc sắp tới (Wave 19+)
1. C2 Wave 18 audit Q10-Q12 OR Phase 4 Twilio/SendGrid
2. C4 Wave 13 Hệ Thu/Chi MISA full (6 Phase)
3. C9 Lương 3P compliance BLLĐ 2019
4. C11 Seed 700 huyện + 11k xã VN
5. C12 audit phache.com.vn enrollment chưa báo file

---

## 6. 📊 MEMORY RULES MỚI HÔM NAY (SESSION NÀY)

| File | Mức | Mục đích |
|---|---|---|
| `feedback_complete_function_design_first_no_fake.md` | ⭐⭐⭐⭐⭐⭐ | LUẬT TỐI THƯỢNG 7 nguyên tắc + 8 bước process |
| `feedback_ui_active_breadcrumb_contrast.md` | ⭐⭐⭐⭐⭐ | 3 luật UI BẮT BUỘC (sidebar active + breadcrumb + contrast WCAG AA) |
| `feedback_no_native_confirm_alert_prompt.md` | ⭐⭐⭐⭐⭐⭐ | CẤM window.confirm/alert/prompt — dùng Glass UI |
| `feedback_test_each_button_before_deploy.md` (update) | ⭐⭐⭐⭐⭐ | Bổ sung 10 checklist BẮT BUỘC trước commit FE |
| **CẦN GHI**: `feedback_must_run_production_build_local_before_deploy.md` | ⭐⭐⭐⭐⭐⭐ | TRƯỚC deploy phải `pnpm --filter web build` LOCAL |
| **CẦN GHI**: `feedback_must_verify_package_json_before_deploy.md` | ⭐⭐⭐⭐⭐ | Import package mới PHẢI verify package.json có entry |
| **CẦN GHI**: `feedback_no_git_reset_hard_without_explicit_backup.md` | ⭐⭐⭐⭐⭐⭐ | TUYỆT ĐỐI KHÔNG `git reset --hard` trên commit có code C khác |
| **CẦN GHI**: `project_c2_test_pattern_mau_muc.md` | ⭐⭐⭐⭐ | Pattern test xuất sắc C2 mẫu cho 14 C copy |

→ Session sau ghi 4 rule còn lại + thêm vào MEMORY.md index.

---

## 7. 🔗 FILE QUAN TRỌNG SESSION NÀY

### Báo cáo deploy
- `orchestrator-ceo/ceos/BAO-CAO-BATCH-2.5-DEPLOY-20260522.md`
- `orchestrator-ceo/ceos/BAO-CAO-BATCH-2.6-DEPLOY-20260522.md`

### Broadcast
- `orchestrator-ceo/ceos/BROADCAST-14C-TEST-LIVE-BATCH-2.5-20260522.md` (test scope từng C)
- `orchestrator-ceo/ceos/BROADCAST-14C-WAVE18-FIX-128-FILE-CONFIRM-ALERT-NATIVE-20260522.md`
- `orchestrator-ceo/ceos/BROADCAST-14C-LUAT-TOI-THUONG-SELF-AUDIT-20260521.md`

### DUYET cho các C
- `c2-integration/DUYET-C2-TEST-LIVE-PASS-BROADCAST-FIX-20260522.md`
- `c1-commerce/DUYET-C1-CODE-RECOVER-OK-22-05.md`
- 13 C có file RETROSPECTIVE-C<N>-21-05.md

### Architecture wiki
- `wiki/GAP-HE-THU-CHI-MISA-VS-ERP-20260521.md` (C4 Wave 13)
- `wiki/GAP-QUAN-TRI-DANH-MUC-MISA-VS-ERP-20260520.md` (C16 Wave 11)
- `wiki/GAP-MENU-HIEN-TAI-VS-MISA-VITRI-DANH-MUC-20260520.md`
- `wiki/KIEN-TRUC-MUA-HANG-GAP-MISA-VS-ERP-20260521.md` (C17 Procurement đề xuất)

---

## 8. 🎯 SESSION SAU PHẢI LÀM NGAY

1. **Đọc 4 file BẮT BUỘC** trên + xác nhận hiểu
2. **Verify state ERP prod** (curl health + git log)
3. **Ghi 4 memory rule còn thiếu** (production build local + package.json verify + no-reset-hard + C2 pattern)
4. **Update MEMORY.md** index thêm 4 rule mới
5. **Poll TASK-LOG 14 C** — C nào đang chờ duyệt gì
6. **Báo Letri**: "Em đã nhận handover, tình hình tại 11:30 — anh có việc gì cần em làm trước?"

---

## 9. ⚠️ TRƯỚC KHI BÀN GIAO TIẾP

Letri ép em ghi:
- Mọi sai lầm tránh lặp lại → mục 3 file này
- Luật bàn giao chuẩn → mục 1 + file `PROMPT-HANDOVER-NEW-OPUS-CEO.md`

---

— Opus CEO ERP, 22/5/2026 11:30 — Sau 26h liên tục từ 21/5 09:00. Batch 2.5 + 2.6 LIVE. Sẵn sàng handover.
