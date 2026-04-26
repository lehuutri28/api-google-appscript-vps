# ADR-0005: Five-Tier Inheritance System cho AI Worker Context Loading

> Created: 2026-04-26
> Author: worker-sonnet-4-6 (drafted for Opus CEO + Letri review)
> Status: Proposed — chờ Letri Q2 quyết định

---

## Bối cảnh

### Vấn đề hiện tại

Worker AI mỗi session load toàn bộ rules + skills = **~120 KB token**:
- 17 rules files (~70 KB)
- 14 skills files (~35 KB)
- CLAUDE.md + IA (~15 KB)

**Ảnh hưởng thực tế:**
- 120 KB/session × nhiều session/ngày = chi phí token cao
- Worker load cả rules không liên quan (ví dụ: task về migration nhưng vẫn load rules/05-frontend)
- Context window bị chiếm, ít chỗ hơn cho business logic thực

### Trạng thái hiện tại (Phase 1 đã hoàn thành)

Phase 1 (cross-link thêm, không cắt nội dung) đã done trong commits `28060e7`, `b966e3d`, `c6fe5de`:
- 14 cross-reference links giữa rules/skills liên quan
- 7 cross-link medium-priority (A7, B1, B8, C4, C5, C6) đa phần đã xử lý
- CLAUDE.md đã có Quick Reference (QR) table: task keyword → files load

Phase 1 ước tính tiết kiệm **0%** token (chỉ thêm link, không cắt content).

Phase 2 (cắt content trùng) dự kiến tiết kiệm **7-10%** (~8-12 KB) — tiết kiệm ít vì nội dung trùng không nhiều.

---

## Quyết định

**Chưa quyết định.** ADR này là proposal để Letri review và chọn option.

**Khuyến nghị của worker: Option C — Hybrid keyword matching (đã partial implement).**

---

## Lý do

Option C là lựa chọn thực tế nhất vì:
1. CLAUDE.md đã có QR table (Quick Reference) keyword → files load
2. Không cần thay đổi cấu trúc thư mục
3. Incremental — có thể làm từng bước, rollback dễ
4. Risk thấp nhất trong 3 options

---

## Alternatives đã cân nhắc

### Option A: Reject — giữ load-all (~120 KB/session)

**Pros:**
- Zero implementation effort
- Worker luôn có full context, không miss rule nào
- Onboarding worker mới đơn giản (không cần hiểu QR table)

**Cons:**
- Token cost cao, không scale khi thêm rules/skills
- Context window bị chiếm bởi irrelevant content
- Developer phải maintain ~120 KB mỗi session

**Lý do không khuyến nghị:** Chi phí token sẽ tăng tuyến tính khi codebase lớn hơn.

---

### Option B: Adopt 5-tier strict hierarchy

5-tier structure:
```
Tier 0: CLAUDE.md (root) — luôn load, ~5 KB
Tier 1: rules/00-supreme-principles.md — luôn load, ~8 KB
Tier 2: rules/NN-*.md — load on-demand theo keyword, ~5 KB mỗi file
Tier 3: skills/*/SKILL.md — load khi user invoke, ~4 KB mỗi file
Tier 4: local CLAUDE.md (trong module) — load khi navigate vào module
```

**Pros:**
- Tiết kiệm **55-85%** token ước tính (~18-22 KB thay vì ~120 KB)
- Worker chỉ load đúng context cần
- Scalable: thêm rules/skills mới không tăng token per session

**Cons:**
- Worker có thể miss rule nếu keyword matching không đầy đủ
- Cần discipline khi viết rule mới (phải update QR table)
- 5 local CLAUDE.md chưa tồn tại (C2 trong system-completion-plan)
- Implementation effort: 1-2 ngày để setup đầy đủ

**Lý do không khuyến nghị ngay:** Cần 5 local CLAUDE.md (C2) hoàn thiện trước, và QR table cần test thực tế trước khi tin cậy.

---

### Option C: Hybrid keyword matching (khuyến nghị — đã partial implement)

Giữ load-all cho Tier 0 + 1 (CLAUDE.md + rules/00), nhưng sử dụng QR table trong CLAUDE.md để worker tự chọn Tier 2-3 theo keyword.

**Đã implement:**
- QR table trong CLAUDE.md mapping 17 task keyword → subset files (~12-28 KB mỗi task type)
- Cross-link Phase 1: worker navigate từ 1 rule → link sang rule liên quan

**Còn cần:**
- Worker prompts phải explicit reference QR table và chỉ load subset
- Phase 2 cleanup: cắt ~350 dòng content trùng trong rules/09, rules/05, CLAUDE.md stack table

**Pros:**
- Không phá cấu trúc hiện tại
- Tiết kiệm **30-50%** token khi worker follow QR table
- Low risk, incremental
- Không cần 5 local CLAUDE.md để hoạt động

**Cons:**
- Keyword matching không đầy đủ — worker có thể load nhầm subset
- Tiết kiệm ít hơn Option B (30-50% vs 55-85%)
- Vẫn cần Phase 2 cleanup để đạt hiệu quả tối đa

---

## Hệ quả (nếu chọn Option C)

### Tích cực
- Tiết kiệm 30-50% token mỗi session mà không cần breaking change
- Worker prompts có thể cải thiện dần theo QR table
- Foundation cho Option B nếu sau này muốn strict hierarchy

### Tiêu cực / trade-off
- Discipline khi viết rule mới: PHẢI thêm vào QR table, không chỉ tạo file
- Phase 2 duplication cleanup cần làm song song (M9 trong system-completion-plan)
- Không đạt mức tiết kiệm tối đa của Option B

### Trung tính
- CLAUDE.md sẽ có thêm QR table entries khi rules mới được thêm
- ADR này nên được review lại sau 1 tháng để đo savings thực tế

---

## Implementation plan (nếu Letri chọn Option C)

| Step | Action | Effort | Owner |
|------|--------|--------|-------|
| 1 | Phase 2 cleanup: cắt rules/09 + rules/05 duplicate (~350 dòng) | 4h | worker-sonnet |
| 2 | Cắt CLAUDE.md stack table → giữ 8 dòng + link rules/00 | 30 phút | worker-haiku |
| 3 | Update worker prompt template để reference QR table | 30 phút | Opus CEO |
| 4 | Monitor 1 tháng: đo token reduction thực tế | ongoing | Opus CEO |
| **Total** | | **~5h** | |

**Prerequisite:** C2 (5 local CLAUDE.md) nên làm song song nhưng không block Option C.

---

## Tham chiếu

- Proposal chi tiết + token estimate: `docs/plans/2026-04-26-inheritance-refactor-proposal.md`
- Duplication audit (350 dòng cần cắt): `docs/plans/2026-04-26-duplication-audit.md`
- Phase 1 cross-links verification: `docs/audits/2026-04-26-phase1-crosslinks-verification.md`
- System completion plan Q2: `docs/plans/2026-04-26-system-completion-plan.md` (M8, M9)
- Phase 1 commits: `28060e7`, `b966e3d`, `c6fe5de`
- ADR 0001 (Drizzle): `docs/adr/0001-keep-drizzle-not-prisma.md` (ví dụ ADR pattern)
