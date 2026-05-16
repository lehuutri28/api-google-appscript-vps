---
name: git add CỤ THỂ FILE — KHÔNG `git add .` / `git add -A` / `git add <thư mục>`
description: 10 CEO con chia sẻ workspace pos-system → `git add .` rộng bundle file C khác → race condition. BẮT BUỘC add file cụ thể.
type: feedback
---

## Bài học từ incident

**Commit `2a1988f`** (C11 17:58 15/5/2026):
- C11 chạy `git add .` trong lúc C7 cũng đang commit (race condition)
- Kết quả: 5 file wiki C7 bị bundle vào commit C11 → Git history lẫn lộn
- Tác hại: Handover bị contaminate, audit tracking khó, revert phức tạp

## ✅ Pattern ĐÚNG

```bash
# Cách 1: Add file cụ thể
git add apps/web/src/components/marketing/MarketingSidebar.tsx
git add apps/web/src/contexts/marketing-context.tsx
git add c11-marketing/HANDOVER-*.md

# Cách 2: Add folder cụ thể (nếu folder đó là của 1 C duy nhất)
git add c11-marketing/
git add wiki/KIEN-TRUC-MENU-MARKETING.md
```

## ❌ Pattern SAI

```bash
git add .              # ← KHÔNG
git add -A             # ← KHÔNG
git add apps/          # ← KHÔNG (quá rộng, bundle file C khác)
git add .              # ← KHÔNG LẶP LẠI
```

## Ví dụ thực tế

**SAI (race condition risk):**
```bash
git add apps/
# C11 add ngành /admin/marketing/ → bao gồm luôn file C9 sửa
```

**ĐÚNG (safe):**
```bash
git add apps/web/src/contexts/marketing-context.tsx
git add apps/web/src/components/marketing/MarketingHeader.tsx
git add apps/web/src/components/marketing/MarketingSidebar.tsx
git add apps/web/src/app/\(dashboard\)/admin/marketing/layout.tsx
# Chỉ add file C11 đang sửa → không contaminate C9
```

## Cảnh báo C5

**C8 Cycle 4 phát hiện** systemic risk: 3 CEO (C2/C9/C11) viết wiki KHÔNG audit production xong → bump v1.1 tốn token.  
**Qui tắc mới**: Mỗi CEO commit wiki **BẮT BUỘC verify production trước** (chrome MCP screenshot).

## Lịch sử

- **15/5/2026 21:18**: Letri ép quy tắc sau race condition commit `2a1988f`
- **Áp dụng**: 10 CEO C1-C11 chia sẻ workspace `pos-system`

---

*Memory rule v1.0 — updated 2026-05-15*
