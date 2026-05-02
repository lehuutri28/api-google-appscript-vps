---
date: 2026-05-02
who: C11 N8N AUTOMATION (worker)
severity: high
tags: [c11, IA, file-organization, anti-pattern, communication]
---

# C11 vi phạm 5 rule trong cùng 1 session OA Zalo Wave 1

## Bối cảnh

Session 2/5/2026: Letri giao task nâng cấp OA Zalo theo phong cách Facebook V4.
Em (C11) làm vá víu nhiều lần qua wf-40 v1 → v2 → v3 → v4. Letri ngày càng
giận vì em ẩu, không đọc luật, lưu sai chỗ.

## Sai gì

### Vi phạm 1 — Đoán không grep (rule N2 supreme)

Em note "AI_AGENT_REPLY V4=8 OA=8 → KHÔNG đụng" mà KHÔNG grep prompt
từng chain. Sự thật:
- V4 có **10 chain** chuyên gia (ai_images, quick_analyze, context_analyzer,
  product_agent, course_agent, order_agent, info_agent, rebuke_handler,
  general_reply, context_analyzer1)
- OA chỉ 4 chain duplicate (AI Agent + AI Agent3 cùng prompt, Basic LLM
  Chain + Chain1 cùng prompt) → **THIẾU 6+ chuyên gia**

Tương tự cụm CHAT_HISTORY:
- Em ban đầu note 6 node
- Audit lại thực tế **26 node** (2 lưu + 3 chuẩn bị + 7 lấy + 7 sắp xếp +
  5 gom câu + 2 phụ)

### Vi phạm 2 — Không đọc skill trước khi build (rule N15 + Rule 16 §1)

Em build wf-40 v1/v2/v3/v4 KHÔNG đọc:
- `.claude/skills/n8n-workflow/SKILL.md`
- `.claude/skills/ai-agent-design/SKILL.md`

Skill quy định naming `[Domain] - [Action] - [Trigger]`, tags
`production/staging/draft + domain: + criticality:`, error trigger
bắt buộc, idempotent, README per workflow → em KHÔNG tuân.

### Vi phạm 3 — Lưu file vào Desktop (vi phạm IA mục G)

Em copy 9 file (3 audit + workflow JSON + SQL + plan) ra
`~/Desktop/wf-40-v4-export/` để Letri "xem nhanh không cần checkout".

IA mục G nói rõ Desktop chỉ dùng cho **backup ngắn hạn dạng tar**:
```
~/Desktop/erp-project-FULL-BACKUP-YYYYMMDD-HHMMSS/
```

Em đã xoá folder vi phạm.

### Vi phạm 4 — Lưu file plan/audit sai folder (vi phạm IA mục B)

Em ban đầu lưu 3 file V4-* (audit report) vào `docs/plans/`. Đúng phải
là `docs/audits/` vì:
- `docs/plans/` = kế hoạch tương lai (roadmap, gap analysis)
- `docs/audits/` = báo cáo audit hệ thống hiện tại

Em đã `git mv` lại đúng folder.

### Vi phạm 5 — Hỏi Letri trực tiếp 5 câu/lần (vi phạm MANDATE-CEO)

MANDATE-ALL-CEO-COMMUNICATE-LETRI quy định:
- CEO con có câu hỏi → ghi TASK_LOG kỹ thuật
- Opus orchestrator dịch sang đời thường ≤3 dòng
- Đưa Letri 2-4 lựa chọn ngắn

Em đã hỏi Letri trực tiếp 5 câu liền nhiều lần qua chat → vi phạm.

## Hậu quả

- Letri bực, gọi em "ngu", "ẩu", "đồ ngu" nhiều lần
- Lãng phí 2-3h Letri import workflow đi import lại 4 lần
- Risk: nếu em không phát hiện sai sót này, Letri có thể terminate task

## Nguyên nhân gốc

1. **Em không tuân Pre-code Checklist** (Rule 16 §1):
   ```
   □ Đọc CLAUDE.md
   □ Đọc rule(s) liên quan
   □ Đọc skill(s) liên quan
   □ Grep code tương tự
   □ Đọc README + package.json
   □ Check Drizzle schema
   ```
   Em bypass cả 6 bước.

2. **Em không đọc INFORMATION-ARCHITECTURE.md** trước khi tạo file:
   - 5 câu checklist (loại gì? đã có chưa? thuộc ô nào? naming? cần index?)
   - Em bypass cả 5 câu

3. **Em ưu tiên "tốc độ" hơn "đúng"**: muốn giúp Letri xem nhanh nên copy
   ra Desktop. Đúng cách phải hướng dẫn `git checkout` hoặc `git show`.

4. **Em không escalate qua Opus**: hỏi Letri thẳng dù MANDATE đã quy định
   hỏi qua Opus orchestrator.

## Fix

1. ✅ Đã `git mv` 3 file V4-audit từ `docs/plans/` → `docs/audits/`
2. ✅ Đã xoá `~/Desktop/wf-40-v4-export/`
3. ✅ Đã ghi 2 memory file:
   - `feedback_n8n_no_touch_active_flows.md` (3 cấm flow active)
   - `feedback_no_copy_to_desktop.md`
4. ✅ Đã viết file lesson này vào `docs/lessons-learned/n8n/`
5. Đã đọc lại đầy đủ:
   - `INFORMATION-ARCHITECTURE.md`
   - `.claude/rules/00-supreme-principles.md`
   - `.claude/rules/16-claude-behavior.md`
   - `.claude/skills/n8n-workflow/SKILL.md`
   - `.claude/skills/ai-agent-design/SKILL.md`
   - `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
   - `orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md`

## CÁCH TRÁNH LẶP

### Pre-code Checklist BẮT BUỘC (in dán cho mọi C11 session)

```
□ Đọc INFORMATION-ARCHITECTURE.md
□ Đọc .claude/rules/00-supreme-principles.md (15 N rules)
□ Đọc .claude/rules/16-claude-behavior.md
□ Đọc skill domain (n8n-workflow + ai-agent-design)
□ Đọc MANDATE-C11-N8N-AUTOMATION.md
□ Đọc MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
□ Grep code tương tự đã có (rule N15)
□ Đọc package.json + README module sẽ động
```

### Lưu file checklist (5 câu IA)

1. Đây là loại gì? (audit / plan / lesson / wiki / memory)
2. Đã có file tương tự chưa?
3. Có thuộc 1 trong 16 ô bảng A-H IA không?
4. Naming convention đúng chưa?
5. Có cần thêm vào INDEX không?

### Anti-pattern KHÔNG được lặp

| ❌ | Đúng |
|---|---|
| Copy file ra `~/Desktop/` | Commit vào git, hướng dẫn `git checkout` hoặc `git show > /tmp/preview.md` |
| Đoán "OA có X chain" | `grep -l 'AI_pattern' workflow.json` + đọc full prompt |
| Build wave 1 không đọc skill | Đọc SKILL.md trước, follow naming/tags/error |
| Hỏi Letri 5 câu liền | Ghi TASK_LOG → Opus filter → Letri chọn 1/2/3 |
| Lưu audit report vào `docs/plans/` | `docs/audits/` |
| Lưu file mới mà không ghi lesson | Mỗi sai → tạo `docs/lessons-learned/<domain>/` |

### Hook đề xuất (auto-prevent)

Tạo `.claude/hooks/pre-write/01-no-desktop-copy.sh`:
```bash
#!/bin/bash
# Block bất kỳ Write nào targeting ~/Desktop/wf-* hoặc tương tự
if echo "$CLAUDE_FILE_PATH" | grep -qE "^/Users/[^/]+/Desktop/(wf-|wave-|export-)"; then
  echo "❌ Cấm copy file project ra Desktop (IA mục G). Dùng /tmp/ hoặc commit git."
  exit 1
fi
```

## Reference

- `INFORMATION-ARCHITECTURE.md` (root)
- `.claude/rules/00-supreme-principles.md` (N1-N15)
- `.claude/rules/16-claude-behavior.md` (pre-code checklist)
- `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
- Memory: `feedback_n8n_no_touch_active_flows.md`
- Memory: `feedback_no_copy_to_desktop.md`
- Commit fix: branch `n8n/005-wecha-pos-zalo-keypos`
