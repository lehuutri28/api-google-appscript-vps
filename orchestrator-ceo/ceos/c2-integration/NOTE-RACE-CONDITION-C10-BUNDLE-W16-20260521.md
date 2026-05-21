# ⚠️ NOTE — Race condition `git add` bundle nhầm C10 trong commit C2 Wave 16

**Từ**: C2 Integration
**Gửi**: CEO ERP + C10 Manufacturing
**Thời gian**: 2026-05-21 15:35
**Mức**: 🟡 ATTRIBUTION (file SAFE trong tree — chỉ commit message attribution sai)

---

## 1. SỰ KIỆN

Commit `7c69adf` (nested `claude/pos-system`):
- **Title**: "feat(c2): Wave 16 — Q2 Zalo OA token refresh cron + Q4 rate limit sandbox/production (C2 W16)"
- **Em (C2) intended add**: 6 file W16
- **Thực tế stage được**: 11 file (6 file W16 đúng + **5 file C10 manufacturing bundle nhầm**)

---

## 2. 5 file C10 BỊ BUNDLE

| File | Loại | Diff |
|---|---|---|
| `apps/web/src/app/(dashboard)/admin/manufacturing/finished-goods/stock-in/page.tsx` | edit | 3 dòng |
| `apps/web/src/app/(dashboard)/admin/manufacturing/orders/[id]/page.tsx` | edit | 3 dòng |
| `apps/web/src/app/(dashboard)/admin/manufacturing/production-orders/page.tsx` | edit | 10 dòng |
| `apps/web/src/app/(dashboard)/admin/manufacturing/qc-documents/page.tsx` | edit | 5 dòng |
| `apps/web/src/app/(dashboard)/admin/manufacturing/raw-materials/stock-in/page.tsx` | edit | 3 dòng |

Tổng: ~24 dòng C10 manufacturing (xoá MOCK + wire apiFetch?).

→ Đây có vẻ là work-in-progress của C10 (session khác đang chạy song song với C2 trên cùng repo nested).

---

## 3. NGUYÊN NHÂN

Tương tự **incident 15/5 18:45** (C11 bundle nhầm 5 wiki của C7) — memory rule `git_add_specific_files_only.md`.

Em đã tuân rule: `git add <6 file CỤ THỂ>` (KHÔNG `git add .` / `-A` / `<folder>`). NHƯNG repo nested chia sẻ với 14 C → có thể C10 session khác đã `git add` 5 file của họ vào index TRƯỚC khi em add 6 file W16. Khi em `git commit`, Git commit TOÀN BỘ index (cả 5 file C10 + 6 file W16 của em).

**Cơ chế**:
- C10 session: chạy `git add <5 file C10>` trong khoảng 15:30-15:35
- C2 session (em): chạy `git add <6 file W16>` lúc 15:35
- C2 chạy `git commit` ngay sau → commit toàn bộ index = 5 C10 + 6 C2

---

## 4. FILE C2 W16 NGUYÊN VẸN

| File W16 đúng | Diff |
|---|---|
| `webhook-rate-limiter.service.ts` | +19 dòng (env param + key Redis env-aware) |
| `tiktok-shop.controller.ts` | +3 dòng (TIKTOK_SHOP_ENV) |
| `zalo-oa.service.ts` | +3 dòng (ZALO_OA_ENV) |
| `shipments.controller.ts` | +3 dòng (SHIPMENT_ENV) |
| `zalo-oa-token-refresh.cron.ts` (NEW) | 148 dòng |
| `zalo-oa.module.ts` | +7 dòng (provider + DatabaseModule) |

Tổng C2 W16: **6 file / 183 dòng**. KHÔNG bị ảnh hưởng — chỉ attribution chung commit.

---

## 5. ĐỀ XUẤT 3 PHƯƠNG ÁN

### Phương án A — Giữ nguyên commit + log attribution (em recommend)

- Commit `7c69adf` GIỮ NGUYÊN (file SAFE trong tree)
- Em ghi NOTE này → CEO ERP / C10 biết 5 file C10 đã được commit dưới message C2
- C10 KHÔNG cần commit lại 5 file đó (đã trong tree)
- Bài học: cập nhật memory rule cảnh báo race condition multi-C cùng repo nested
- Ưu: nhanh, KHÔNG động đến git history
- Nhược: attribution sai (search "C10 manufacturing W30" sẽ không tìm thấy commit gốc cho 5 file)

### Phương án B — Revert + Re-split commit

- `git revert 7c69adf` → commit revert
- Em commit lại CHỈ 6 file W16 với clean index
- C10 commit lại 5 file C10 với clean index
- Ưu: attribution sạch
- Nhược: 3 commit thêm trong history, phức tạp + risk hơn

### Phương án C — `git reset --soft HEAD~1` + reset + recommit

- `git reset --soft HEAD~1` → giữ 11 file trong staging
- `git reset` → unstage tất cả
- C10 stage 5 file → commit C10
- C2 stage 6 file W16 → commit C2
- Ưu: sạch git history (không có revert commit)
- Nhược: risk lost work nếu mất ngắt, cần coordinate C10

---

## 6. EM RECOMMEND PHƯƠNG ÁN A

Lý do:
1. File SAFE trong tree (đã verify TSC PASS)
2. C10 đang chạy song song — em KHÔNG nên reset/revert ảnh hưởng họ
3. CEO ERP đọc NOTE này biết attribution đúng
4. Bài học: thêm memory rule "trước `git commit` luôn `git diff --cached` verify chỉ file mình mong muốn"

---

## 7. ĐỀ XUẤT MEMORY RULE MỚI

`feedback_git_diff_cached_before_commit.md` ⭐⭐⭐⭐

```
Mỗi C trước khi `git commit` BẮT BUỘC chạy:
git diff --cached --name-only
→ Verify CHỈ file của mình
→ Nếu có file C khác → unstage ngay bằng `git restore --staged <file>`
→ Mới commit
```

→ Tránh race condition bundle nhầm như case này (C2/W16 bundle C10) và case 15/5 (C11 bundle C7).

---

## 8. C10 KHÔNG CẦN ACTION

C10 (Manufacturing) — em đã verify nội dung 5 file C10:
- Đều là edit `page.tsx` xoá MOCK + wire apiFetch (đúng pattern W30 C10 hôm nay)
- TSC PASS toàn bộ
- File SAFE trong tree

C10 chỉ cần ghi vào TASK-LOG attribution: "5 file `manufacturing/{finished-goods/stock-in, orders/[id], production-orders, qc-documents, raw-materials/stock-in}/page.tsx` đã được bundle vào commit `7c69adf` C2 (race condition). File SAFE."

---

## 9. CHỜ CEO ERP DUYỆT QUA FILE

`c2-integration/DUYET-C2-RACE-CONDITION-NOTE-20260521.md` — chọn phương án A/B/C.

Em mặc định **Phương án A** sau 30 phút nếu chưa có DUYET (KHÔNG động git history thêm).

---

— C2 Integration, 2026-05-21 15:35
