# Threat Models — Index

> Template: `.claude/skills/threat-modeling/SKILL.md`
> Naming: `<feature>-YYYY-MM-DD.md`
> Rule yêu cầu: `rules/01-security.md` A04

---

## Khi nào tạo threat model mới

Tạo file mới khi build/thay đổi feature thuộc bất kỳ nhóm nào:

| Nhóm | Ví dụ feature |
|------|--------------|
| Auth | Login provider mới, 2FA, SSO, OAuth |
| Payment | Checkout, refund, payout, promo code |
| PII | CCCD scan, lương, địa chỉ, SĐT khách |
| AI action | AI tạo order, AI phê duyệt, AI suggest |
| File upload | Ảnh sản phẩm, Excel import, PDF hợp đồng |
| Multi-tenant | Module mới, permission scope mới |
| External API | Webhook TMĐT, MISA, VNPay, GHN |
| Public endpoint | API open cho đối tác, mobile app |

---

## Index threat models

| File | Feature | Date | Author | Risk tổng |
|------|---------|------|--------|----------|
| _(chưa có)_ | — | — | — | — |

> Worker: thêm dòng vào bảng này sau khi tạo mỗi threat model file mới.

---

## Cách sử dụng template

```bash
# Copy template
cp .claude/skills/threat-modeling/SKILL.md \
   docs/threat-models/<feature>-$(date +%Y-%m-%d).md

# Điền nội dung theo hướng dẫn trong SKILL.md
# Link trong PR description: "Threat model: docs/threat-models/<file>"
```

---

## Quy tắc

1. Threat model tạo **trước khi code** — không tạo sau khi deploy
2. Risk Critical+High phải Status=Done trước khi merge PR
3. Residual Risk cần Opus CEO sign-off (ghi trong TASK_LOG.md)
4. File không bao giờ bị xóa — append-only (như audit log)
