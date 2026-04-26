# Memory rule: Mỗi sai sót → tạo lessons-learned NGAY

> Severity: **HIGH** | Apply: worker, dev, AI sau khi commit fix bug

## Rule

**Mỗi lần phát hiện sai sót / bug / decision sai → tạo file lessons-learned NGAY trước khi quên.**

Path: `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md`

## Khi nào BẮT BUỘC tạo

| Trigger | Bắt buộc |
|---|---|
| Bug production | ✅ |
| Rollback / revert commit | ✅ |
| Worker overstepped scope | ✅ |
| Decision sai phải đổi | ✅ |
| User feedback "tưởng làm thế" | ✅ |
| Test failed mà không hiểu sao | ✅ |
| Code review reject với pattern | ✅ |
| Deploy gây downtime | ✅ |

## Template (BẮT BUỘC dùng)

```markdown
---
date: YYYY-MM-DD
who: [opus / worker-X / letri / dev-Y]
severity: low | medium | high | critical
tags: [tag1, tag2]
---

# [Tên ngắn]

## Bối cảnh
[Đang làm gì khi lỗi xảy ra]

## Sai gì
[Mô tả cụ thể, có line/file/command]

## Hậu quả
[Ai/cái gì bị ảnh hưởng]

## Nguyên nhân gốc
[Tại sao sai? Logic sai ở đâu?]

## Fix
[Đã fix bằng cách nào, link commit]

## CÁCH TRÁNH LẶP
[Quy tắc cụ thể. Hook automation? Pre-commit check?]

## Reference
- [link file/commit]
```

## Subfolder theo domain (BẮT BUỘC)

`docs/lessons-learned/<domain>/...` — chống tốn token khi nhiều file (lesson #05).

Hiện có: architecture/, classification/, deploy/, n8n/, reporting/, security/, ui/, database/, verify/

Domain mới → tạo subfolder + README riêng.

## Workflow

```
Phát hiện sai
  ↓
Fix code (commit fix)
  ↓
NGAY → tạo docs/lessons-learned/<domain>/...md
  ↓
Update docs/lessons-learned/README.md (subfolder count)
  ↓
Nếu pattern lặp ≥3 lần → update _PATTERNS.md
  ↓
Nếu có thể automate → tạo hook trong .claude/hooks/
```

## Reference

- IA Section H
- Index: `docs/lessons-learned/README.md`
- Letri yêu cầu 26/4: "những kinh nghiệm sai sót tránh lặp phải lại lần nữa"
