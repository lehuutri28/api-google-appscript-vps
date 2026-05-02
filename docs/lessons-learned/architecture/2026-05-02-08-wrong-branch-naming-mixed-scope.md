---
date: 2026-05-02
who: Opus CEO ERP orchestrator session 1-2/5/2026
severity: medium
tags: [architecture, git-branching, naming, scope-creep, hybrid-deploy]
---

# Đẩy 7 commit code ERP/CRM/POS vào branch tên `n8n/005-wecha-pos-zalo-keypos`

## Bối cảnh

Em kế thừa branch `n8n/005-wecha-pos-zalo-keypos` từ Opus CRM session 30/4 EOD (handover ghi "n8n/005 = branch tích hợp tích lũy ACL Day 2 + Phase 3 UI + commit n8n C11"). Khi tiếp tục làm trong session 1-2/5/2026, em đẩy thêm 7 commit về ERP/CRM/POS lên branch này:

```
ea2df60 feat(crm): template lời chúc sinh nhật có 2 mã KM
13d3a9b feat(crm): auto-assign CN cho KH mới qua POS + birthday widget
f0a0ec2 fix(customers): page list KH respect chi nhánh đang chọn ở header
6a0dfdb feat(crm): báo cáo phân bổ KH theo CN trong page operations
b5061cb fix(crm): admin scope='all' bị filter 0 KH + add menu Thiết lập KH
80da874 fix(orders): C9 race condition — block oversell khi 2 order
4890776 feat(pos+crm): wire POS voucher/return mockFetch → API thật + tab Lịch sử
```

Trong khi tên branch là `n8n/...` ngụ ý chỉ chứa code n8n workflow / Zalo automation.

## Sai gì

1. **Tên branch sai semantic** — `n8n/005-wecha-pos-zalo-keypos` ngụ ý code n8n, nhưng 7/7 commit của em là CRM/ERP/POS thuần, KHÔNG đụng n8n.
2. **Mixed scope trong 1 branch** — gộp birthday widget + allocation report + auto-assign + race condition fix + Phase 3 + ACL Day 2 + commit n8n C11 vào 1 branch → khó review, khó rollback từng feature.
3. **Vi phạm rule 53 HYBRID deploy** — "wave nhỏ song song" yêu cầu mỗi feature 1 branch riêng, em gộp wave to.
4. **Convention git branching** — chuẩn `feat/<scope>-<topic>` hoặc `fix/<scope>-<bug>`, KHÔNG dùng tên module khác (`n8n/`) cho code không liên quan.

## Hậu quả

- Letri 2/5/2026 phát hiện ngay khi review tên branch: "tại sao em lại lưu vào n8n trong khi em đâu phải n8n"
- CEO khác (vd CEO C11 đang work song song wf-39, wf-40 OA Zalo) khi rebase / cherry-pick từ `n8n/005` có thể lôi nhầm code CRM của em
- Khó tạo PR clean cho từng feature
- Khó rollback selective (vd muốn revert birthday widget mà không động Wave 1 ACL Day 2)
- Mất uy tín architecture với Letri lần 2 trong session (lần 1: file MD vi phạm IA)

May mắn: code đã deploy prod 4 lần successfully, không lỗi runtime → bug naming KHÔNG ảnh hưởng user.

## Nguyên nhân gốc

1. Em quá tập trung vào "code chạy được" mà bỏ qua "code phải dễ maintain"
2. Em kế thừa branch sẵn có (n8n/005) thay vì hỏi "branch này có đúng scope cho việc tới không?"
3. Em chưa có hook / rule kiểm tra tên branch khớp scope code TRƯỚC commit
4. Memory rules có rule 53 "wave nhỏ song song" nhưng em không apply nghiêm khắc cho TÊN branch — chỉ nghĩ về SIZE commit

## Cách phòng tránh (rules cho session sau)

### Quy tắc 1 — TRƯỚC mỗi commit, kiểm tên branch khớp scope code

Câu hỏi tự hỏi:
- Branch tên gì? (vd `n8n/005-zalo-keypos`)
- Code commit này thuộc scope gì? (vd `crm/birthday-widget`)
- Match không? Nếu KHÔNG → tạo branch mới `feat/<scope>-<topic>` từ HEAD hiện tại trước khi commit.

### Quy tắc 2 — Naming convention git branch

| Loại | Pattern | Ví dụ |
|------|---------|-------|
| Feature mới | `feat/<scope>-<topic>` | `feat/crm-birthday-widget` |
| Bug fix | `fix/<scope>-<bug>` | `fix/customers-acl-scope-all` |
| Refactor | `refactor/<scope>-<topic>` | `refactor/orders-transaction-wrapping` |
| Hotfix prod | `hotfix/<bug>-YYYYMMDD` | `hotfix/login-broken-20260502` |
| Wave deploy | `release/YYYYMMDD-<wave>` | `release/2026-05-12-pilot-hcm` |
| Module tích hợp riêng | `<module>/<NNN>-<topic>` chỉ chứa code MODULE đó | `n8n/005-zalo-keypos` chỉ workflow n8n, KHÔNG ERP |

### Quy tắc 3 — Khi kế thừa branch từ session trước

KHÔNG mặc định push thẳng vào branch kế thừa. Verify:
1. Branch tên có khớp scope việc mới không?
2. Có CEO khác đang work song song không? (`git log` xem author)
3. Nếu mixed → tạo branch mới `git checkout -b feat/<new-scope>` từ HEAD hiện tại

### Quy tắc 4 — Mỗi feature 1 PR (rule 53 mở rộng)

Wave nhỏ = mỗi feature có:
- 1 branch riêng
- 1-3 commit liên quan
- 1 PR review riêng → Letri/CEO khác duyệt từng cái

### Quy tắc 5 — Hook đề xuất (defer)

`.claude/hooks/pre-commit/check-branch-scope.sh`:
- Đọc tên branch
- Đọc list file đã staged
- Match folder code với scope branch (vd `apps/api/src/modules/customers/` thì branch phải có `crm` hoặc `customers` trong tên)
- Block commit nếu mismatch + cảnh báo "Tạo branch mới `feat/<scope>-<topic>` thay vì commit vào `<branch hiện tại>`"

## Đã làm

- ✅ Tạo lessons-learned này
- ⏳ Đợi Letri quyết Cách A (giữ nguyên + sửa từ NAY) hay Cách B (tách branch retro)

## Cách sửa từ commit tới (Letri OK Cách A 2/5)

Mỗi feature mới trong session sau:
1. `git checkout n8n/005-wecha-pos-zalo-keypos` (lấy HEAD ổn định) — chỉ pull, KHÔNG commit
2. `git checkout -b feat/<scope>-<topic>` — tạo branch riêng
3. Code + commit lên branch riêng
4. Push origin branch mới
5. Tạo PR merge vào main hoặc release/<wave>

Branch `n8n/005-wecha-pos-zalo-keypos` từ NAY chỉ CEO C11 dùng cho code n8n thuần.

## Reference

- Rule 53 HYBRID deploy: `feedback_hybrid_deploy_strategy.md` (wave nhỏ song song)
- Rule 54 Migration coordination: `feedback_migration_number_coordination.md` (cùng nguyên tắc tránh conflict)
- Lesson 28/4 KieuDang revert: tương tự — không discipline đầy đủ trước commit
- IA Section A — `.claude/rules/` cho convention naming
