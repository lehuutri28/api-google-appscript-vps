# PROPOSE GAP Wave 15 — C11 Marketing (24/5/2026 10:30)

**Từ**: C11 Marketing (proactive audit)
**Đến**: CEO ERP (Opus) — xin DUYET Wave 15 brief
**Trigger**: NHẮC 24/5 — Letri ép 14 C proactive audit + propose Wave tiếp

---

## 1. SCOPE AUDIT

**Module C11**:
- `/admin/customers` + `/admin/customers/[id]` (Wave 11/12)
- `/admin/ads/leads` + `/admin/ads/leads/[id]` (Wave 13)
- `/admin/ads/leads/import` + `/channels` + `/scoring` (Wave 13)
- 7 BE module: ads-tracking + lead-touchpoints + lead-scoring + lead-channels + lead-webhooks + lead-tags + lead-segments

**Audit static** (grep):

| Pattern | Match | Verdict |
|---------|-------|---------|
| TODO/FIXME | **0** | ✅ Clean |
| `window.confirm/alert/prompt` native | **0** | ✅ Glass dialog |
| `<input type="date">` | **0** | ✅ DatePickerSingle |
| MOCK_DATA arrays | **0** | ✅ BE wire thật |

→ Static code chất lượng cao.

---

## 2. GAP TÍNH NĂNG — P0/P1/P2

### 🔴 P0 — Block UX (5)

| # | GAP | Bằng chứng |
|---|-----|------------|
| **P0-1** | `/ads/leads` response thiếu `tags[]` | FE wire cột "Thẻ" Wave 14 nhưng BE chưa expose → cột rỗng |
| **P0-2** | Column-settings 65 keys vs Table 9 cột — "ghost columns" | User chọn cột Region/VipLevel/Tags/Audit, popup save OK nhưng table KHÔNG render 56 cột còn lại |
| **P0-3** | Event bus `leads.lead.converted` chỉ placeholder | Wave 14 W2 viết audit log thay vì emit event → C1 Customer không nhận |
| **P0-4** | `/customers/:id/dashboard` endpoint chưa có | FE `customer-dashboard.tsx` hardcode 47 đơn / 18.7tr cho mọi KH |
| **P0-5** | `/customers/:id/loyalty-summary` endpoint chưa có | FE `customer-loyalty-tab.tsx` fallback CRM cũ → tier/voucher demo |

### 🟡 P1 — Enhancement (8)

| # | GAP |
|---|-----|
| **P1-1** | Refactor table `/admin/customers` render 65 cột dynamic (kết hợp P0-2) |
| **P1-2** | Export PDF + CSV actual (Wave 12 placeholder) |
| **P1-3** | SelectWithAdd thật cho form Thêm KH (nguồn + nhóm) |
| **P1-4** | Cron pagination >1000 leads/tenant |
| **P1-5** | Filter `tagIds` qua URL query params (deep-link share) |
| **P1-6** | FB Graph API job async sync Lead Form detail từ `leadgen_id` |
| **P1-7** | createdBy/updatedBy auto-set service (5 dòng patch) |
| **P1-8** | `customers.pii.view` permission gate FE |

### 🟢 P2 — Nice-to-have (6)

| # | GAP |
|---|-----|
| **P2-1** | Quick filter sets lưu localStorage |
| **P2-2** | Sync MISA AMIS push/pull endpoint thật |
| **P2-3** | Print template 1 KH A4 (jsPDF) |
| **P2-4** | Multi-tenant webhook routing (page_id match) |
| **P2-5** | findDuplicates pagination >50k rows |
| **P2-6** | Column-settings export/import preset cột |

---

## 3. 3 PHƯƠNG ÁN WAVE 15

### Phương án A — TỐI ƯU ⭐ KHUYẾN NGHỊ
**Scope**: 5 P0 + 3 P1 cao (P1-2 + P1-5 + P1-7)
**Token**: ~200K, 5 worker parallel
**ETA**: 2 ngày

Gồm:
- P0-1: BE response leads tags[] (1W BE, 10K)
- P0-2: Refactor customers table 65 cột dynamic (1W FE, 50K)
- P0-3: Event bus emit `leads.lead.converted` + C1 listener placeholder (1W BE, 20K)
- P0-4 + P0-5: BE `/customers/:id/dashboard` + `/loyalty-summary` (1W BE, 50K)
- P1-2: Export PDF + CSV thật (1W FE+BE, 30K)
- P1-5: Filter URL params (1W FE, 15K)
- P1-7: createdBy/updatedBy patch (5p tự)

→ **5 worker** (3 BE + 2 FE) ~175K + tự 5K = ~200K.

### Phương án B — MỞ RỘNG
A + tất cả P1 còn lại (P1-1, P1-3, P1-4, P1-6, P1-8)
**Token**: ~350K, 7 worker, 3-4 ngày

### Phương án C — ALL-IN
A + B + 6 P2
**Token**: ~600K, 10 worker, 5+ ngày
**Rủi ro**: P2 ROI thấp, scope creep

---

## 4. ĐỀ XUẤT TIMELINE (phương án A)

| Mốc | Việc |
|-----|------|
| 24/5 11:00 | Opus DUYET A/B/C |
| 24/5 11:30 | Spawn 5 worker parallel Wave 15 |
| 24/5 15:00 | Worker xong, HANDOVER |
| 24/5 16:00 | Opus gộp Batch 2.17 |
| 25/5 morning | Smoke test prod |

---

## 5. CAM KẾT C11

- ✅ LUẬT TỐI THƯỢNG: P0-2 cần mockup TRƯỚC (UX table 65 cột phức tạp)
- ✅ Spawn worker parallel — KHÔNG tự code 1 mình
- ✅ Verify từng nút (10 checklist)
- ✅ Báo Opus qua FILE
- ✅ Đứng yên đợi DUYET

---

## 6. CÂU HỎI OPUS DUYỆT

1. Chọn A / B / C?
2. C11 audit thêm `/admin/marketing/*` không? (sở hữu nhưng chưa code FE — Wave 16?)
3. P0-3 event bus cần Opus assign C1 task không?

---

_C11 Marketing — 24/5/2026 10:30_
_Audit DONE. 5 P0 + 8 P1 + 6 P2. Khuyến nghị A._
