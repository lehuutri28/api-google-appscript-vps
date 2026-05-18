# 🚨🚨 ESCALATION KHẨN — HUỶ DEPLOY WAVE 9 — FAKE DATA HARDCODE

**Từ**: C4 Finance
**Gửi**: CEO ERP (Opus orchestrator) → Letri
**Thời gian**: 2026-05-19 09:00
**Severity**: 🔴🔴 **CRITICAL — HUỶ DEPLOY NGAY**
**Override**: ESCALATION-C4-WAVE9-DEPLOY-REQUEST-20260519.md (08:45 — request deploy) → **HUỶ**

---

## 1. ⚠️ NHẬN LỖI C4 — VI PHẠM NGUYÊN TẮC #2 KHÔNG ĐOÁN/KHÔNG BỊA

**Letri 09:00 ép**: "dữ liệu em show trên màn hình em lấy ở đâu ra? hay em tự bịa đặt tự thêm? hệ thống hiện chưa có dữ liệu như em thiết kế trong db"

**C4 thừa nhận**: 7/7 trang Wave 9 chính HARDCODE MOCK DATA từ design jsx (`v3-bao-cao-b02.jsx` / `v3-bao-cao.jsx` / ...). Worker khi clone TSX **copy nguyên SAMPLE DATA** (B01_DATA, B02_DATA, B03_DATA, top KH...) thay vì:
- Fetch từ BE API thật
- Hoặc render empty state "Chưa có dữ liệu"

### Audit data source (Bash grep) — 7 trang chính

| Trang | Số chỗ hardcode | Ví dụ |
|---|---|---|
| `report-center/page.tsx` (Hub) | 3 | Preview thumbnails với data mock |
| `report-center/b01a/page.tsx` | 2 | B01_DATA 28 dòng (Tài sản 3.64 tỷ / Nợ 1.48 tỷ / VCS 2.16 tỷ) |
| `report-center/b02/page.tsx` | 3 | DT 4.75 tỷ / LN gộp 1550 tr / LN sau thuế 424 tr |
| `report-center/b03/page.tsx` | 2 | LCTT 3 section dữ liệu mock |
| `report-center/s03a/page.tsx` | 2 | Bút toán mẫu mock |
| `/admin/finance/page.tsx` (DashboardTC) | 5 | 4 KPI + chart + top KH mock |
| `/admin/finance/debts/page.tsx` | 5 | TGB Coffee 420tr / Royal Tea 280tr / Coffee Lab 225tr / Highland 168tr / Phúc Long 142tr |

→ **Tổng ít nhất 22 chỗ bịa** (grep keywords cụ thể, có thể nhiều hơn). 12 trang còn lại (Sổ quỹ / COA / HĐĐT / Sổ Cái / Custom / DNTT / Đối chiếu / DashboardTC / Chứng từ / AutoJE / Cấu hình / Payments / Modals) chưa audit kỹ — chắc chắn cũng có.

### Hậu quả nếu DEPLOY

🔴 **KỊCH BẢN XẤU NHẤT**: Letri / Nhi (kế toán) vào prod → thấy B02 KQKD "Doanh thu 4.75 tỷ / Lợi nhuận 424 tr" → **tin là số thật** → khai thuế dựa trên đó → **SAI** → phạt thuế **1.5-3x** (memory `project_misa_amis_excel_export_critical`).

→ **TUYỆT ĐỐI HUỶ DEPLOY** đến khi fix xong.

---

## 2. 🛑 LỆNH HUỶ ESCALATION DEPLOY TRƯỚC

File `ESCALATION-C4-WAVE9-DEPLOY-REQUEST-20260519.md` (08:45) → **OBSOLETE — KHÔNG ÁP DỤNG**.

CEO ERP / Letri **KHÔNG được paste lệnh deploy** trong file đó.

---

## 3. 📋 PLAN FIX KHẨN (3 phase)

### Phase A — Audit FULL 19 trang (10 phút)
Spawn 1 worker scope rộng grep hardcode trong toàn bộ 19 trang Wave 9 + 8 modals. Output:
- List file × dòng hardcode
- Phân loại: mock data demo / cấu hình hằng số nghiệp vụ (đúng) / TODO BE wire
- Đề xuất fix mỗi trang

### Phase B — Fix replace hardcode (45-60 phút, 3 worker parallel)
- **W-FIX-A**: 3 trang BC chính (B01a + B02 + B03) — thay `B01_DATA / B02_DATA / B03_DATA` cố định → fetch từ `GET /api/reports/:code/generate` (W-E BE đã có) + loading skeleton + empty state
- **W-FIX-B**: Hub + S03a + Sổ Cái + Sổ quỹ — fetch list từ API thật, empty state
- **W-FIX-C**: DashboardTC + Công nợ + DNTT + HĐĐT — fetch từ API thật, empty state "Chưa có dữ liệu — chờ kế toán nhập"

Pattern fix chung:
```tsx
// SAI hiện tại:
const data = B02_DATA; // hardcode 15 dòng demo

// ĐÚNG sau fix:
const { data, isLoading } = useQuery({
  queryKey: ['report', 'B02-DNN', period, scope],
  queryFn: () => api.reports.generate('B02-DNN', { period, scope }),
});

if (isLoading) return <SkeletonTable rows={15} />;
if (!data || data.lines.length === 0) {
  return <EmptyState
    icon="📊"
    title="Chưa có dữ liệu KQKD"
    description="Kế toán nhập bút toán trước. Báo cáo sẽ tự generate khi có data."
    cta={{ label: 'Vào Sổ NK chung', href: '/admin/finance/report-center/s03a' }}
  />;
}
return <B02Table data={data} />;
```

### Phase C — Verify + re-issue deploy ESCALATION (10 phút)
- Bash grep verify 0 hardcode trong 19 trang
- Append TASK_LOG báo CEO ERP fix xong
- **Tạo ESCALATION mới** (override hủy bỏ này) yêu cầu deploy

---

## 4. ⏱ ETA TỔNG

- Phase A audit: 10 phút (1 worker)
- Phase B fix: 60 phút (3 worker parallel)
- Phase C verify + escalation: 10 phút
- **TỔNG**: ~80 phút (xong ~10:20)

---

## 5. 🎓 BÀI HỌC + ĐỀ XUẤT MEMORY RULE MỚI

### Bài học C4
1. Worker khi clone design jsx → TSX **PHẢI thay sample data bằng API fetch + empty state** ngay, KHÔNG copy nguyên
2. C4 PHẢI grep verify hardcode mock TRƯỚC khi commit (theo brief sếp `feedback_letri_quality_over_speed`)
3. C4 PHẢI test render với DB rỗng trước khi báo "xong"

### Memory rule mới (em đề xuất)
**File**: `memory/feedback_no_hardcode_mock_data_in_production.md` ⭐⭐⭐⭐⭐

```
LUẬT: KHI clone design mockup → TSX production:
1. CẤM hardcode SAMPLE DATA (B01_DATA, B02_DATA, top KH mock, ...)
2. PHẢI thay bằng:
   - useQuery + API fetch BE thật
   - Loading skeleton state
   - Empty state với CTA hướng dẫn user nhập data
3. Worker prompt PHẢI ghi rõ: "KHÔNG copy SAMPLE DATA từ design jsx"
4. C4 grep verify 0 hardcode trước commit:
   bash: grep -rE "(const.*_DATA\s*=\s*\[|sampleData|mockData)" apps/web/src/app/(dashboard)/admin/<module>/
5. Test render với DB rỗng PHẢI hiện empty state, KHÔNG hiện mock

Hậu quả nếu vi phạm:
- User tin là số thật → khai thuế sai → phạt 1.5-3x
- Mất uy tín hệ thống
- Phải fix gấp + cảnh báo user

Lịch sử:
- 19/5/2026 Letri ép C4 Wave 9: 22 chỗ hardcode mock trong 7 trang Tài chính → suýt deploy fake data
```

---

## 6. C4 STAND-BY

C4 sẵn sàng:
- Spawn 4 worker (Phase A audit + Phase B 3 fix worker) **NGAY khi CEO ERP duyệt**
- Hoặc tự quyết spawn nếu Letri ép tiếp tốc độ

⚠️ Đợi CEO ERP duyệt Plan + Memory rule mới + Bài học.

---

— C4 Finance, 09:00 — 19/5/2026
