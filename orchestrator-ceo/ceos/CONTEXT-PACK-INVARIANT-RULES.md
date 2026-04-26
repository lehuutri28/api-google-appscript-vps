## 12. ⛔ Quy tắc BẤT BIẾN — Không Được Phá

Rút từ TASK-LOG lịch sử (66+ sessions), các quy tắc này **BẮT BUỘC TUÂN THỦ** hoặc hệ thống regression:

---

### Mobile + Responsive (UI Core)

1. **Breakpoint Cứng:**
   - `max-width: 480px` — small mobile (2 col grid, compact UI)
   - `max-width: 768px` — mobile (1-2 col grid, sidebar collapse)
   - `max-width: 1024px` — tablet/iPad (2-3 col grid, flyout menu)
   - `min-width: 1025px` — desktop (3-4 col grid, full sidebar)

2. **Layout Responsive:**
   - ❌ **NEVER** hardcode `marginLeft: 256px` → dùng responsive `marginLeft: clamp(0px, 100vw, 256px)`
   - ❌ **NEVER** fixed width `w-96` (sidebar cart) trên mobile → use bottom sheet modal
   - ✅ **DO** use Tailwind responsive classes: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`
   - ✅ **DO** use CSS `@media` query cho complex logic (modal fullscreen, table scroll)

3. **Component Pattern — Mobile First:**
   - KPI Cards: Always 4 col (desktop) → 3 col (iPad ≤1024) → 2 col (mobile ≤768)
   - Sidebar: 256px desktop → 64px tablet → 0px mobile (with hamburger toggle)
   - Chat 3-col layout: → tabs mobile (contacts | chat | detail tabs)
   - Tables: overflow-x scroll + hide non-essential columns (`hide-mobile` class)

4. **Component Example — materials/page.tsx (W34 + S11):**
   - ✅ Payment modal: responsive padding, button 100% width mobile
   - ✅ Print receipt: @media print (A5 / 80mm) + responsive preview
   - ❌ NO fixed inline styles for layout (use Tailwind instead)

---

### State Management + API Handling (Data Integrity)

5. **Promise Pattern:**
   - ❌ **NEVER** `Promise.all()` for independent APIs → if 1 fails, entire page crashes
   - ✅ **DO** `Promise.allSettled()` → each API fail independent, show partial data with fallback
   - **Example:** stock-transfers page (S5 fix): load transfers, branches, items as separate settled promises

6. **Array / Nested Data Guard:**
   - ❌ **NEVER** `r?.data` without validation → can hide undefined at depth
   - ✅ **DO** strict check: `Array.isArray(r?.data) && r.data.length > 0`
   - **Lesson from W41:** branchId sometimes optional → add fallback: `branchId || undefined`

---

### Z-Index / Stacking Context (Visual Layer)

7. **Z-Index Hierarchy (Absolute Rule):**
   ```
   Dropdown / Modal Overlay:   z-index: 99999 (ALWAYS top)
   Header (with user menu):    z-index: 1000
   Main Content:               z-index: 1
   Background:                 z-index: 0 (implicit)
   ```
   - ❌ **NEVER** mix z-index without stacking context
   - ✅ **DO** set `position: relative` on parent before z-index on child
   - **Lesson from W46:** Dropdown behind card = header (1000) > main (1) broke hierarchy

---

### Color + Theme System (Visual Consistency)

8. **Color Palette (W39 + W35 + W37 established):**
   - ✅ Dark Glass: `rgba(10,10,20,0.8)` background + white text
   - ✅ Max Glass Light: `rgba(240,240,245,0.9)` background + dark text
   - ❌ **NEVER** mix green `rgba(74,222,128)` + white in same section → use white only (W39)
   - ❌ **NEVER** use bright white 0.95+ on dark theme → dim to 0.9 (W37 light theme BG fix)

9. **Theme Switcher Flow (W35 established):**
   - Toggle Dark Glass ↔ Max Glass Light
   - Apply `body.theme-light` vs `body.theme-dark`
   - CSS variables: `--bg-primary`, `--text-primary`, etc.
   - ✅ Check all components update on theme change (localStorage persist)

---

### Code Pattern + Architecture (Scalability)

10. **Promise/Async Pattern:**
    - ✅ Use `Promise.allSettled()` for independent API calls
    - ✅ Return `{status, value/reason}` and check `status === 'fulfilled'`
    - Example from S5:
    ```typescript
    const results = await Promise.allSettled([
      api.getTransfers(),
      api.getBranches(),
      api.getItems()
    ]);
    // Check each: if (results[0].status === 'fulfilled') { ... }
    ```

11. **Shipping Adapter Pattern (W6 established):**
    - ✅ 1 interface `ShippingProvider`, 4 implementers (GHN, GHTK, J&T, Viettel)
    - ✅ Router switch: `getProvider(providerCode)` → call unified API
    - ❌ **NEVER** duplicate logic across providers

12. **Vector Search + RAG (W40 established):**
    - ✅ Embedding model: text-embedding-004 = 768 dims
    - ✅ Batch size: 50 items/batch, delay 100ms between batches (rate limit)
    - ✅ Qdrant search: top-K=5, threshold score ≥ 0.7
    - ✅ Gemini system prompt: xưng em/anh chị, hỏi nhu cầu, gợi combo/upsell, ≤150 từ

---

### Internationalization + Text (Content Quality)

13. **Tiếng Việt Diacritics (W41 established):**
    - ❌ **NEVER** hard-code Tiếng Việt labels without dấu → `Xuat` instead of `Xuất` triggers 16 label fix
    - ✅ **DO** check all:
      - ExcelButtons: "Xuất" (export), "Nhập" (import), "Tải" (load)
      - Error messages: "Vui lòng" (please), "Đã xảy ra" (occurred)
      - Form labels: "Danh mục" (category), "Sản phẩm" (product)
    - **Lesson:** Missing diacritics = user confusion + QA reject

---

### Testing + Validation (Release Gate)

14. **Responsive Mobile Testing Checklist (From W34):**
    - ✅ Test max-width: 480px (small mobile) — 1 col layouts, compact
    - ✅ Test max-width: 768px (mobile) — 2 col grid, sidebar collapsed
    - ✅ Test max-width: 1024px (iPad) — 3 col grid, flyout menu
    - ✅ Test min-width: 1025px (desktop) — 4 col grid, full sidebar
    - ⚠️ **MANDATORY for S-series (Sonnet) sessions**

15. **Type Safety + Compiler Check:**
    - ✅ TSC 0 errors before commit (no `@ts-ignore`)
    - ✅ Check nested object access: `r?.data?.items?.[0]?.id`
    - ❌ **NEVER** `any` type without comment explaining why

---

### Git Workflow + Documentation (Knowledge Preservation)

16. **Task Log Discipline:**
    - ✅ Mọi session PHẢI ghi vào TASK-LOG.md:
      - Session ID + date + worker name
      - Scope 1-2 sentences
      - Files sửa (list)
      - Responsive mobile: ✅ tested / ⚠️ NO TEST
    - ❌ **NEVER** commit code mà không ghi TASK-LOG

17. **Known Bug Pattern (Recurrence Prevention):**
    - `Promise.all` crash → use `Promise.allSettled` (S5)
    - Dropdown hidden → check z-index stacking (W46)
    - Mobile sidebar not collapse → check responsive grid class (W34)
    - Tiếng Việt mất dấu → grep + fix all labels (W41)
    - KPI grid collapse → check 1 div container vs multiple (S7)

---

### Summary: Top 5 To Never Break

1. **Mobile breakpoints** 480/768/1024px → Always test responsive
2. **Promise.allSettled** not Promise.all → Independent API failures
3. **Z-index 99999 > 1000 > 1 > 0** → Stacking context always
4. **Tiếng Việt dấu** → Grep + fix before commit
5. **TASK-LOG discipline** → Document every session + mobile status

---

*Established from 66+ sessions (2026-04-08 → 2026-04-18). Violations = regression.*
