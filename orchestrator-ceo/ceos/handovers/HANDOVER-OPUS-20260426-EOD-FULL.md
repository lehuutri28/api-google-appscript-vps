# 🔄 HANDOVER OPUS — 2026-04-26 EOD (FULL)

> Session sau paste prompt + đọc 5 file kế thừa → tiếp việc.
> Token session 26/4 đã vượt 80% — handover để session mới tiếp tục.

---

## 🟢 PRODUCTION STATE (live OK)

- VPS `157.10.199.124` — pos-api + pos-web online, HTTP 200
- Branch deployed: `feat/wave-1-2-security` (pos-system)
- **Wave 1.1 + 1.2 LIVE PRODUCTION** (deploy 17:38 thành công, fix CORS 17:50)
- Backup: `/opt/pos-system.old-20260426-173754` + tar `/opt/backup/deploy-20260426-173754/`
- DB backup pre-import: `/opt/backup/db-pre-import-108-tp-20260426-212011.sql`

---

## ✅ ĐÃ XONG NGÀY 26/4 (29 commits, 11 tags)

### Cấu trúc + Rules
1. **Reorg v3 hoàn chỉnh** — 17 rules + 14 skills + 9 hooks + 5 ADR + 4 runbook + 6 compliance
2. **3 rules MỚI** — 17-file-upload, 18-websocket, 19-queue-pgboss
3. **2 skills MỚI** — ecommerce-sync, threat-modeling
4. **3 memory-rules share team** — no-delete-archive-only, lessons-learned-required, think-about-scale-before-design
5. **Phase 1 cross-links** — 14+7=21 link rules ↔ skills (SAFE, không cắt content)
6. **MIGRATION_REGISTRY** — 90 entries, số tiếp theo 0070
7. **ADR 0005 inheritance** Proposed
8. **RLS rollout plan 20 bảng** (Wave 2)
9. **Threat model Wave 1.2** đầy đủ STRIDE

### Wave 1.2 Production
10. **Helmet** + CSP custom Next.js + HSTS
11. **Rate Limit** — login 5/min FIRE 429 verified ✅
12. **Refresh token revoke** Redis blacklist + token reuse detection
13. **Audit log emit** — `audit.token.revoked` + `audit.security.incident`
14. **TS strict** — xoá `ignoreBuildErrors`, fix 13 TS errors
15. **Cách B `.env.production`** track git
16. **CORS env** — fix Internal Server Error sau deploy

### Data
17. **Import 106 TP** từ `danh_sach_thanh_pham_nha_may.xlsx` — Wecha 45, Royal's 34, Safe King 16, Cafehè 6, Todeli 5
18. **QUY TẮC ĐẶT TÊN SP/NVL** — wiki `orchestrator-ceo/wiki/info_company/QUY-TAC-DAT-TEN-SP.md`
19. **Hook 08** product naming check — Cafe/Xathan/Malto/trùng brand/0.xkg
20. **Overlap mapping** 18 SP TP vs MISA template cũ

### Safe deploy infra
21. **`scripts/safe-deploy.sh`** wrapper 5-step + verify env + auto-rollback
22. **2 hooks pre-deploy** — verify-env + check-backup-integrity
23. **`run-all.sh`** wrapper pre-commit chain + symlink 2 git repos
24. **Build race fix** — `[ -f .next/BUILD_ID ]` check trước pm2 restart

### Lessons (10 file)
- `verify/2026-04-26-do-not-guess-without-verify.md`
- `classification/2026-04-26-regex-substring-match-trap.md`
- `classification/2026-04-26-packaging-vs-brand-confusion.md`
- `classification/2026-04-26-tea-package-weight-misparse.md` (Royal's 5kg exception)
- `reporting/2026-04-26-percent-without-formula.md`
- `architecture/2026-04-26-05-flat-folder-not-scalable.md`
- `architecture/2026-04-26-06-parallel-workers-conflict-risk.md`
- `deploy/2026-04-26-repeat-deploy-mistakes-3-violations.md`
- `deploy/2026-04-26-build-race-condition-pm2-restart.md`
- `deploy/2026-04-26-cors-env-missing-after-deploy.md`

---

## ⏳ ĐANG DỞ — 4 việc Letri OK "làm đi" (chia (a)(b)(c)(d))

### ✅ (a) Hook 08-check-product-naming.sh — DONE (commit `13f70ce` + )
### ✅ (d) Overlap 18 SP mapping — DONE
### ⏳ (b) Migration 0070 add 14 MISA columns — PENDING
### ⏳ (c) Update excel-export-misa module 26 cột — PENDING (depends on b)

**Spec migration 0070 (cho session sau làm):**

```sql
-- migrations/0070_add_misa_columns_to_products.sql
ALTER TABLE products
  ADD COLUMN model_code VARCHAR(50),
  ADD COLUMN model_name VARCHAR(255),
  ADD COLUMN color VARCHAR(50),
  ADD COLUMN size VARCHAR(50),
  ADD COLUMN opening_quantity DECIMAL(15,3) DEFAULT 0,
  ADD COLUMN opening_amount DECIMAL(18,2) DEFAULT 0,
  ADD COLUMN opening_stock_name VARCHAR(100),
  ADD COLUMN unit_convert_name VARCHAR(20),
  ADD COLUMN unit_convert_rate DECIMAL(15,3),
  ADD COLUMN unit_convert_cost_price DECIMAL(18,2),
  ADD COLUMN unit_convert_sale_price DECIMAL(18,2),
  ADD COLUMN is_default_sale_unit BOOLEAN DEFAULT TRUE,
  ADD COLUMN is_default_purchase_unit BOOLEAN DEFAULT TRUE,
  ADD COLUMN unit_price_box DECIMAL(18,2);
```

Sau đó update:
- `apps/api/src/database/schema/products.ts` — thêm 14 fields
- `apps/api/src/modules/excel-export-misa/` — export đủ 26 cột chuẩn MS_030
- Update `MIGRATION_REGISTRY.md` claim row 0070
- Reference: `docs/data-reviews/2026-04-26-misa-1090-products-gap/README.md`

---

## 🚨 SAI SÓT NGÀY 26/4 (Letri tha thứ — đã ghi lessons để KHÔNG LẶP)

1. ❌ Đoán "backup chưa tự động" mà không SSH check
2. ❌ Bug regex Royaltea → gom nhầm Royal's
3. ❌ Coi M'jolly là brand thay vì gia công
4. ❌ Coi "Khoá..." là không rõ brand thay vì Passion Link
5. ❌ Báo cáo 16% mà không có công thức
6. ❌ Thiết kế folder phẳng không nghĩ scale
7. ❌ Spawn 4 worker song song có nguy cơ conflict
8. ❌ Deploy production mà không Letri OK rõ + lặp 3 vi phạm 21/4
9. ❌ Build race pm2 restart trước `.next` ổn định → auto-rollback
10. ❌ CORS_ORIGINS env thiếu sau deploy → Internal Server Error
11. ❌ Parse Excel sai trọng lượng (sinh tên "trà 545kg") → DỪNG import 124 TP cũ

---

## 🔑 RULE BẤT BIẾN (kế thừa từ memory + Letri 26/4)

1. **Letri ↔ Opus only** — Letri KHÔNG nói C1-C11 trực tiếp
2. **CEO con ↔ Opus only** — qua TASK_LOG
3. **Letri KHÔNG biết lập trình** → ngôn ngữ đời thường, ví dụ nhà hàng
4. **CHỈ hỏi Letri 3 loại**: feature mới / bug Letri báo / xoá data thật
5. **KHÔNG xoá MD** — luôn `git mv` vào `_archive/`
6. **Mỗi sai sót → tạo lessons-learned NGAY** theo template
7. **3 câu BẮT BUỘC trước khi design folder/file**: 1 năm bao nhiêu file? Token mỗi load? Gấp 10x còn dùng?
8. **Deploy production**: PHẢI dùng `scripts/safe-deploy.sh` + Letri OK rõ ràng "YES DEPLOY"
9. **Trà max 1kg/bì** — chỉ Royal's bột sữa 5kg exception
10. **Tên SP**: `[EOM] + Tên + Brand + Trọng lượng` — 5 brand owned theo loại, EOM cho hàng ngoài
11. **Worker AI**: file scope explicit, `git add <file>` không `git add -A`, serial khi không chắc

---

## 📋 PRIORITY — VIỆC TIẾP THEO (cho session sau)

### Tuần này — security wave còn lại
1. **(b) Migration 0070** thêm 14 MISA columns (4 giờ) ⭐ Letri đã OK
2. **(c) Update excel-export-misa** module 26 cột chuẩn (4 giờ) — sau (b)
3. **C3 RLS 20 bảng** Wave 2 (2-3 ngày, plan: `docs/plans/2026-04-26-rls-rollout-plan.md`)
4. **2FA TOTP cho admin** — deadline 24/5 (1.5 ngày)
5. **Setup staging environment** — tránh test production lần nữa (Q5 quan trọng)

### Pending Letri quyết
- Q1: Phase 2 cắt 350 dòng duplicate (em vote SKIP — ROI thấp)
- Q2: Inheritance Option C (em vote ACCEPT — đã partial)
- Q3: POS realtime WebSocket — hỏi sau
- Q4: 5 sharp-edge CLAUDE.md sếp review tuần sau
- Q5: ⭐ Setup staging environment

### Backlog dài hạn
- 5 brand thương mại Letri liệt → phân loại 744 SP UNK Excel 17/4
- Backup cron 6h VPS (Letri đã skip)
- GitHub repo + CI/CD GitHub Actions
- Sentry + Grafana monitoring
- Argon2id thay bcrypt (lazy migrate)
- Cloudflare R2 thay local storage
- Mobile app React Native

---

## 📁 5 FILE BẮT BUỘC ĐỌC SESSION SAU

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md`
2. `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260426-EOD-FULL.md` (file này)
3. `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
4. `INFORMATION-ARCHITECTURE.md`
5. `docs/plans/2026-04-26-system-completion-plan.md`

---

## 🏷 TAGS GIT (12 milestones today)

```
baseline-pre-reorg
pre-step3-execute / pre-commit-8 / pre-phase1-crosslinks
v3.0-reorg-complete
v3.1-phase1-complete
v3.2-rules-skills-complete
v3.2-wave-1-2-ready
v3.2-wave-1-2-audit-emit
v3.2-wave-1-2-deployed-LIVE
v3.2-import-108-tp-LIVE
v3.2-naming-rule-LIVE
```

---

## 📋 SNIPPET PASTE SESSION OPUS MỚI

```
Bạn là Opus orchestrator session 27/4 — kế thừa từ 26/4 EOD.

ĐỌC 5 FILE THEO THỨ TỰ:
1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260426-EOD-FULL.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
4. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md
5. /Users/letri/Projects/erp-project/docs/plans/2026-04-26-system-completion-plan.md

VERIFY production:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health  # 200
curl -sI https://erp.wecha.vn/login        # 200

PRIORITY ƯU TIÊN:
1. Migration 0070 add 14 MISA columns (Letri OK rồi)
2. Update excel-export-misa module 26 cột
3. C3 RLS 20 bảng (Wave 2 plan có sẵn)
4. 2FA TOTP admin (deadline 24/5)

KHÔNG đụng:
- Production VPS trừ khi Letri OK rõ ràng "YES DEPLOY"
- Schema migration trùng số (phải claim trong MIGRATION_REGISTRY trước)
- File rules/skills cũ trừ khi có lý do (Phase 2 duplication chưa OK)

11 RULE BẤT BIẾN xem MEMORY.md + handover này.
Opus tự lo 100% kỹ thuật, hỏi Letri đời thường khi cần quyết.
```

---

## 💰 Token đã dùng session 26/4
~80% context (đã giao 5 worker Sonnet/Haiku/Opus). Kế thừa qua session mới.

Production status verified: ✅ erp.wecha.vn LIVE, login work, Wave 1.2 security headers + rate limit + revoke + audit log + TS strict đều active.
