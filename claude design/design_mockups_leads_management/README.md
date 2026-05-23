# Leads Management Mockups — Wave 13 Phase A

**C11 Marketing · 23/5/2026**

---

## Design Tokens

```js
const TC = {
  bgBase:'#0d1a0e', gold:'#C9A84C', goldDk:'#A88830',
  green:'#3A6B2A', greenDk:'#2D5020', greenLt:'#4CAF50',
  amber:'#D4813A', coffee:'#8B5E3C',
  textP:'#E8E0D0', textS:'#9A9080', textM:'#5A5448',
  warn:'#F5A623', err:'#E53935', info:'#42A5F5', cream:'#E8FFD0',
  glass: {
    background:'rgba(15,28,15,0.70)',
    backdropFilter:'blur(16px) saturate(1.4)',
    WebkitBackdropFilter:'blur(16px) saturate(1.4)',
    border:'1px solid rgba(90,130,60,0.35)',
    boxShadow:'0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.05)',
  },
};
```

Font: `'Be Vietnam Pro', 'Lexend', 'Nunito', sans-serif`

---

## Lead Type — 4 loại

| Giá trị | Hiển thị | Màu | Mô tả |
|---------|----------|-----|-------|
| `general` | Thường | xám | Lead thông thường chưa phân loại |
| `lms` | LMS | xanh lá | Học viên tiềm năng khoá pha chế |
| `b2b` | B2B | cam | Doanh nghiệp đặt sỉ nguyên liệu |
| `retail` | Bán buôn | xanh dương | Khách bán lẻ mua số lượng lớn |

Letri ép Option A: filter `lead_type='lms'` trong trang chung, không tách trang riêng.

---

## Status Flow

```
Mới → Đã liên hệ → Quan tâm → Báo giá → Đã chuyển đổi
                                        ↘ Mất
```

---

## Schema Extension (ads_leads → Wave 13 migration 0251)

7 cột mới bổ sung vào table `ads_leads` hiện có:

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `lead_type` | varchar(20) | general / lms / b2b / retail |
| `assigned_to` | uuid → users | NV phụ trách |
| `lead_score` | int default 0 | 0–100 auto scoring |
| `estimated_value` | numeric(15,2) | Giá trị ước tính |
| `converted_customer_id` | uuid → customers | Sau convert |
| `next_follow_up_at` | timestamptz | Lịch follow-up |
| `metadata` | jsonb | Custom fields |

3 table mới (migration 0252–0254):
- `lead_touchpoints` — timeline call/email/zalo/meeting/note
- `lead_scoring_rules` — engine config (condition + delta)
- `lead_channel_configs` — FB/GG/Zalo/Landing config

---

## 5 Mockup

| File | Tính năng chính |
|------|-----------------|
| `01-leads-list.html` | List + 4 KPI + funnel + filter lead_type tabs + bulk + mega-menu |
| `02-lead-detail-timeline.html` | 4 tab + timeline + convert modal + touchpoint log |
| `03-lead-import-wizard.html` | Wizard 4 bước: upload → mapping 13 cột → preview → kết quả |
| `04-lead-sync-channels.html` | 4 card FB/GG/Zalo/Landing + audit log 20 lần |
| `05-lead-scoring-rules.html` | Rules table + histogram + recompute + modal add/edit |

---

## Lưu ý Implement

### React Portal cho dropdown

Khi parent có `backdrop-filter`, dropdown con bị clip. Dùng `ReactDOM.createPortal` render ra `document.body`:

```tsx
// Trong mega-menu / filter dropdown
return ReactDOM.createPortal(
  <div style={{ position:'fixed', top:y, left:x, zIndex:9999 }}>
    {children}
  </div>,
  document.body
);
```

### PII Demo Data

Toàn bộ mockup dùng dữ liệu ẩn danh:
- SĐT: `09•••123` (mask 3 số giữa)
- Email: `n***a@gmail.com` (mask phần user)
- Tên: `Nguyễn Văn A...` (tên viết tắt + dấu ...)

### Mobile CSS limits

Tuân thủ rule `feedback_mobile_safe_css_limits.md`:
- `animation` chỉ `fadeIn`, `spin`, `slideIn` (3 loại ≤ 5)
- `backdrop-filter` chỉ trong `.glass` — đếm instance ≤ 15 mỗi page
- Không dùng `background-attachment: fixed`

---

## Phase B Tiếp theo (đợi Letri DUYET)

1. Migration 0251: extend `ads_leads` + 7 cột
2. Migration 0252: `lead_touchpoints`
3. Migration 0253: `lead_scoring_rules`
4. Migration 0254: `lead_channel_configs`
5. BE 3 module: leads / lead-touchpoints / lead-scoring
6. FE 5 trang: list / detail / import / channels / scoring

Token ước tính Phase B+C+D: ~345K · ETA wall-clock 3-4h (parallel workers)

---

_C11 Marketing — 23/5/2026 · Wave 13 Phase A DONE_
