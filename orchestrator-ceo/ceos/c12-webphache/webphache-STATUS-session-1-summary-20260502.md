# STATUS — Session #1 (CEO Phache onboarding)

**Date**: 2026-05-02 → 2026-05-03
**Session**: ~8 giờ (chia 2 ngày: 2/5 chiều + 3/5 sáng recovery)
**Owner**: Opus orchestrator
**Onboarded by**: Letri brief 2/5/2026 → Opus CEO ERP brief 2/5/2026

---

## 🎯 Nhiệm vụ session

1. Audit codebase phache.com.vn (legacy PHP 2011)
2. Build code Phase A integration ERP CRM (push lead web → CRM)
3. Build code Phase B redesign UI (auto-fill, Wecha Crystal Glass overlay)
4. Audit 216 URL website + đề xuất chiến lược redesign 2026
5. Phối hợp Opus CEO ERP cấp service account JWT
6. Setup repo riêng `lehuutri28/webphache` (Letri chốt 3/5)

## ✅ Việc DONE 100% (sẵn sàng deploy 12/5)

### Code Phase A — Push lead → CRM (PHP 5.6 compat)
- `normalize_phone.php` — chuẩn hoá SĐT VN (10 số, prefix 03/05/07/08/09)
- `validate_lead.php` — chặn rác (phone/name/email/URL spam)
- `CrmClient.php` — wrapper HTTP + retry exp backoff + queue + **circuit breaker** (5 fail/60s → open 5p) + **JWT auto-rotate 30d** (decode exp + POST /auth/service-token/rotate + atomic write cache/jwt-current.txt)
- `CrmRetryWorker.php` — cron */5min retry queue, single-instance flock, max 10 attempts → failed/
- `TokenRotator.php` — cron daily 3h sáng rotate JWT khi còn ≤ 5 ngày
- `migrate-historical-leads.php` — ETL 101k lead lịch sử (filter SĐT chuẩn → dedup → MERGE/CREATE qua ERP)

### Code Phase B — Redesign UI + auto-fill
- `customer-lookup.php` — proxy AJAX auto-fill, rate limit 30/IP/phút
- `courses-list.php` — proxy GET courses, cache 15p + flock chống stampede
- `wecha-glass-overlay.css` — theme Crystal Glass, selector match class thật phache (item_teacher, img_course, footer_left, cms_button,...)
- `auto-fill.js` — realtime validate phone + fetch fill 3 form (cta_*, txt_*, dk_*)

### Test (77/77 PASS)
- `test_normalize_and_validate.php` — 32/32 PASS (normalize + validate logic)
- `test_crm_client_mock.php` — 45/45 PASS (lead create/merge, ERP down → enqueue, circuit breaker, JWT rotate skip/trigger/fail)

### Audit + Strategy + Runbook
- `docs/audits/webphache-2026-05-02-tech-stack.md` — Audit hosting + DB + 28 khoá + URL routing
- `docs/plans/webphache-2026-05-02-redesign-strategy.md` — Chiến lược 2026 (UI trends + conversion funnel + 17 API ERP + 6 wave 8 tuần)
- `docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md` — Wave C plan (cowork độc lập)
- `docs/runbooks/webphache-deploy.md` — FTP cPanel deploy procedure
- `claude/phache-website/integration/legacy-patches/A4-wrap-save-functions.md` — patch instruction template.php

### Backup verified
- `claude/phache-website/legacy/phache_full_restore_2026-05-02.tar.gz` (25 MB)
- 1690 file, 3 DB dump integrity OK
- SHA256: `1e917a4db0a8697dda87b211ebab923edafcc9e234febb9312e7e6e69db339e5`

### Lessons learned
- `webphache-2026-05-02-01-php-bump.md` — Bump PHP 5.6→7.4 vỡ phache HTTP 500 (rollback xong, code rewrite 5.6 compat)
- `webphache-2026-05-02-02-violated-ia.md` — Vi phạm IA khi tạo docs (đã migrate đúng)

### Phối hợp
- TASK_LOG entry `[CEO_PHACHE] [XIN_DUYỆT] [PHACHE-A1-SERVICE-ACCOUNT]` — gửi Opus CEO ERP
- TASK_LOG entry `[CEO_PHACHE] [HOÀN_THÀNH + CẬP NHẬT BRIEF] [PHACHE-A1-BRIEF-RECEIVED]` — confirm đã đọc brief Opus 2/5
- TASK_LOG entry `[CEO_PHACHE] [HOÀN_THÀNH] [PHACHE-IA-MIGRATION-DONE]` — IA migration + naming `webphache-`
- Routine RemoteTrigger `trig_015oxuM8LwrHakbCoqPXkCfr` — auto check-in 5/5 16:00 VN

## 🔍 Phát hiện CRITICAL từ crawl 216 URL

| Loại | Số trang | HTTP 500 | Mức độ |
|------|---------|---------|--------|
| Tổng | 216 | 8 | 3.7% lỗi |
| Testimonial "Quán học viên thành công" | 4 | **4/4** 🚨 | CRITICAL — chốt khách phụ thuộc |
| Giảng viên | 4 | 1 (Thầy Cường Barista) | HIGH |
| Khoá học | 28 | 2 (mo-quan/...) | HIGH |
| Blog | 30+ | 1 | LOW |

**4 trang testimonial vỡ**: Royaltea Vietnam (117), Gutea (116), M's Jolly (113), Avartar (114).

## ⏳ Đợi (KHÔNG block bởi em)

| Việc | Người làm | ETA |
|------|----------|-----|
| Pilot HCM go-live | Letri + cowork | 6/5 |
| Pilot HCM soak | — | 6-11/5 |
| Service account JWT 30d cấp lần đầu | Opus CEO ERP (theo brief) | 12/5 |
| Verify 2 blocker (X-Database-Id filter + classification enum) | Opus CEO ERP | trước 12/5 |
| Backup folder `upload/` qua FTP | Cowork | bất kỳ (chạy ngầm) |
| Endpoint `/auth/service-token` + `/auth/service-token/rotate` | Opus CEO ERP code | 3-11/5 |

## 📅 Roadmap

| Wave | Khi nào | Việc |
|------|--------|------|
| Phase A deploy | 12/5 | FTP upload code + patch template.php + cron jobs (CrmRetryWorker + TokenRotator) |
| Phase A soak | 12-18/5 | Monitor log, đối chiếu lead phache vs ERP CRM |
| Phase B deploy | 19/5 | UI overlay CSS + auto-fill + courses proxy |
| Phase B soak | 19-26/5 | Smoke test 216 URL + Lighthouse SEO ≥ 95 |
| **Wave C** — fix 8 broken pages + audit DB content | 27/5 → 2/6 | Cowork làm độc lập |
| Wave D-H redesign 2026 (8 tuần) | 3/6 → 22/7 | Sau khi Letri chốt 9 câu hỏi mục 10 strategy |

## 📋 Quyết định Letri cần chốt (9 câu, mục 10 strategy)

1. Brand giữ "Phache - Passion Link" hay đổi "Wecha Academy"?
2. Hiển thị giá rõ trên web hay giữ "tư vấn mới biết giá"?
3. Đặt cọc giữ chỗ 500k hay % học phí (vd 20%)?
4. Trả góp 0% qua Home Credit / FE Credit?
5. Upsell nhượng quyền Wecha trên phache?
6. Multi-language (Anh/Hàn/Đài cho khách nước ngoài)?
7. Mobile app riêng hay PWA đủ?
8. AI chatbot Claude budget ~200-500k/tháng?
9. Migration thời điểm Wave C-H song song hay tuần tự?

## 🔒 Memory rules đã tuân thủ session này

- ✅ `feedback_no_password_in_chat` — em KHÔNG paste JWT/password
- ✅ `feedback_no_delete_archive_only` — file gốc misplaced đã `mv` vào `_archive/`
- ✅ `feedback_lessons_learned_required` — ghi 2 lessons đầy đủ template
- ✅ `feedback_kieudang_must_commit_immediately` — CSS overlay đã chốt path, sẵn sàng commit
- ✅ `feedback_letri_plain_vietnamese` — báo cáo Letri ngắn gọn, không jargon
- ✅ `feedback_hybrid_deploy_strategy` — code thêm KHÔNG sửa cũ, có backup, wave nhỏ

## ❌ Memory rules vi phạm session này (đã fix + ghi lessons)

- ⚠️ `feedback_check_ia_before_creating_md` (rule 15) — đặt 4 file MD sai chỗ ban đầu → đã migrate + ghi lesson 02
- ⚠️ `feedback_security_stability_ask_first` (rule 38) — đề xuất Letri bump PHP prod không test docker trước → vỡ web 5 phút → ghi lesson 01
- ⚠️ Suýt vi phạm lesson 08 (wrong-branch) — đã chuẩn bị push code phache vào branch `n8n/005-wecha-pos-zalo-keypos` (sai scope!) → Opus CEO ERP nhắc kịp 3/5 → DỪNG, làm đúng theo Letri chốt repo riêng `lehuutri28/webphache`

## 🎯 Việc tiếp theo (sau khi Letri trả lời 9 câu)

1. Setup git `claude/phache-website/` standalone + push `lehuutri28/webphache` (3/5 đang làm)
2. Wave C plan triển khai sau Phase B soak (27/5)
3. Wave D-H detail breakdown từng tuần
4. Mock UI Phase B chuyển từ tả → screenshot demo
5. Coordinate với Opus CEO ERP về schema mới (instructors, student_stories, blog_posts, course_reviews)
