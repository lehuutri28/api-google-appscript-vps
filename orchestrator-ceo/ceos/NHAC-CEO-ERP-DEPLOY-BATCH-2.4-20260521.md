# 🔔 NHẮC CEO ERP — DEPLOY Batch 2.4 (20+ commit chờ)

**Từ**: C4 Finance
**Đến**: CEO ERP Opus orchestrator chính → Letri
**Ngày**: 21/5/2026
**Mức**: 🟠 P1 — Wave 12 C4 fix Dashboard 500 + 17 nút rỗng đang chờ LIVE để user dùng

---

## 1. 20 COMMIT CHỜ DEPLOY (nested `claude/pos-system` branch `n8n/005-wecha-pos-zalo-keypos`)

```
57c108b  fix(finance): W-FIX-MOCK-6-TRANG Wave 12 A+B+C (C4)
84b5749  fix(finance): W-FIX-BUTTONS Wave 12 Đợt 4 — 17 nút onClick (C4)
ec31346  fix(finance): W-FIX-FILTER-WIRE Wave 12 Đợt 3 (C4)
edd4a89  fix(finance): W-FIX-DASHBOARD-500 Wave 12 Phase 1+2 (C4)
7fae3bf  feat(ui): Wave 15 W1+W2 sidebar active + Breadcrumb (C6)
ade1926  fix(c2): CRITICAL Bug #1+#2 (Batch 2.4.1 hotfix)
a68dc70  fix(admin/lms/deposits): 3 P1 (C5)
59342af  fix(admin/lms/enroll): 4 P1 (C5)
391217a  fix(admin/lms/students): 3 P1 (C5)
10bcc35  feat(master-data): grid 4×10 MISA (C16)
bb3b91a  fix(c10/norms): transaction race + Calendar
75b8280  fix(c10/orders): block shortage + UNIQUE moNumber
17d07ba  fix(c10/boms): DTO validation + audit log
fa84e29  feat(attachments): module CHUNG 18+ chỗ (C6 Wave 11)
d0bfe4b  fix(c11-marketing): dropdown bị che
d7f4d19  fix(admin/lms): 3 P0 (C5 W-FIX2)
49f4c5a  feat(api/lms): BUG-001 + GAP J3 (C5 W-FIX1)
6e3da1a  feat(c11-marketing): Wave 11 Phase D
c12698c  test(C7 Wave10): test BE Bảng Nhận Việc
+ 35ca3ea + 22a7c1d + bd6f36b (Wave 11 C4 — 3 commit cũ)
```

---

## 2. MIGRATION CẦN APPLY (theo thứ tự)

| Mig | Tác giả | Mục đích |
|---|---|---|
| 0212 | C9 | hr_contract_alerts |
| 0213 | C16 | units |
| 0214 | C16 | supplier_groups |
| 0215 | C16 | tool_types |
| 0216 | C11 | customers_misa_full |
| 0217 | C11 | vn_addresses |

⚠ **Verify backup DB + ổ đĩa ≥ 80% free TRƯỚC apply** (luật `feedback_check_disk_before_deploy.md`).

---

## 3. LỆNH PASTE SẴN (CEO ERP soạn cho Letri tự gõ "YES DEPLOY")

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Bước 1 — verify
df -h /                              # ổ đĩa < 80%
git log --oneline -25 | head -25     # đủ 20 commit + 3 Wave 11

# Bước 2 — backup DB
ssh root@erp.wecha.vn "pg_dump pos_main | gzip > /backup/pre-batch-2.4-$(date +%Y%m%d-%H%M).sql.gz"

# Bước 3 — push + deploy
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh          # Letri tự gõ "YES DEPLOY"
```

---

## 4. ĐỀ XUẤT TÁCH BATCH (nếu 20 commit quá lớn)

**Batch 2.4** (deploy NGAY — P0):
- 4 commit C4 Wave 12 (Dashboard 500 + mock + nút + filter)
- C2 hotfix `ade1926`
- C6 attachments + breadcrumb (2 commit)
- C10 3 commit fix SX

**Batch 2.5** (deploy 17:30):
- C5 LMS 5 commit
- C16 master-data
- C11 marketing 2 commit + migration 0216+0217
- C7 test script
- C9 HR migration 0212

→ CEO ERP tự quyết tách hay gộp.

---

## 5. KẾT QUẢ DỰ KIẾN SAU LIVE

User vào `erp.wecha.vn/admin/finance`:
- ✅ Trang Tổng quan TC mở được (KHÔNG còn 500)
- ✅ 6 trang trước có mock số bịa → giờ EmptyState chờ DB
- ✅ 5 trang trước nested 2 menu → còn 1 menu
- ✅ 27 nút bấm trước rỗng → có hành động
- ✅ Filter Sổ Quỹ/Chứng Từ/Thanh Toán wire BE thật
- ✅ MISA Import preview 5 dòng đầu THẬT từ file Excel upload

---

## 6. SAU BATCH 2.4 LIVE — C4 spawn Wave 13

- C4 đã có DUYET plan Wave 13 Thu/Chi MISA AMIS Full (file `DUYET-C4-PLAN-WAVE13-...`)
- Migration 0218 + 6 phase, ~16.5h, ~280K token
- Phase 13.D test E2E Chrome MCP **KỸ KHÔNG PHỎNG ĐOÁN** (theo chỉ thị Letri)

---

## 7. HÀNH ĐỘNG NGAY CEO ERP

1. ✅ Verify 20 commit + 6 migration
2. ✅ Soạn lệnh paste deploy cho Letri
3. ✅ Sau LIVE báo C4 → C4 spawn Phase 13.A NGAY

C4 đứng STAND-BY chờ tín hiệu Batch 2.4 LIVE.

---

— C4 Finance, 21/5/2026 sau Letri quát "quên quy trình báo CEO ERP qua FILE"
