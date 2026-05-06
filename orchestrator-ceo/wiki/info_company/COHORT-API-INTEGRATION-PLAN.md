# 📅 PLAN — TÍCH HỢP LỊCH KHAI GIẢNG ERP → LANDING PAGE

> **Mục đích**: Lịch khai giảng cố định quản lý trong ERP Wecha → push API → 3 landing page tự cập nhật. KHÔNG hardcode đợt cố định lên HTML.
>
> **Bối cảnh**: Letri yêu cầu 2026-05-06 — "lịch khai giảng có tính linh động khách chọn nên tốt nhất chọn khoảng ngày khách tự chọn nếu khách muốn học vào thời gian đó nhân viên gọi lại chăm sóc xếp lịch vào thời gian khách chọn" + "lịch học cố định sẽ xếp trong ERP rồi lấy lịch đó đẩy sang website".

---

## 🏗️ KIẾN TRÚC 3 PHASE

```
┌─────────────────┐   API JSON   ┌──────────────────┐
│  ERP Wecha      │ ─────────→   │  Landing Page    │
│  Module Cohort  │              │  Section #cohort │
│  (C5/C1 build)  │              │  fetch + render  │
└─────────────────┘              └──────────────────┘
        ↑                                  ↑
   Anh + admin                       Khách thấy
   xếp lịch nội bộ                   lịch tự cập nhật
```

---

## 📅 PHASE 1 — Frontend linh động (DONE 2026-05-06 wave 9)

### Đã làm
- ✅ Bỏ section 4 đợt cố định (đợt 15/05, 22/05, 28/05, 05/06)
- ✅ Thay bằng section "Lịch linh động" với 3 dropdown:
  - 📅 Tháng học mong muốn (T5-T9/2026 + Linh động)
  - 📆 Tuần ưu tiên (Tuần 1-4 + Bất kỳ)
  - 🕐 Khung giờ ưu tiên (Sáng/Chiều/Tối/Cuối tuần/Bất kỳ)
  - 💬 Ghi chú thêm (textarea)
- ✅ Banner ERP placeholder: "Đợt khai giảng cố định đang đồng bộ từ hệ thống ERP Passion Link"
- ✅ Update sticky bar 3 file:
  - "Còn 3/5 chỗ đợt 15/05" → "Lịch linh động · Cọc 500k giữ chỗ"
  - "Còn 3/12 chỗ đợt 15/05" → "Lịch linh động · Cọc 500k giữ chỗ"
  - "Còn 2/8 chỗ Premium đợt 15/05" → "Lịch linh động · Cọc 500k Premium"
- ✅ Function JS `openModalFlex()` — lưu lựa chọn vào `window._flexSchedule` trước khi mở modal

### Còn để sau Phase 1
- ⏳ Modal đăng ký step 2 — bind `window._flexSchedule` vào hidden field để gửi lên endpoint
- ⏳ Toast confirm: "✅ Cọc thành công! Nhân viên sẽ gọi anh/chị trong 15 phút theo Tháng X / Tuần Y / Khung giờ Z bạn chọn."

---

## 📅 PHASE 2 — Apps Script trung gian (CHỜ Letri share Google Sheets MENU MASTER)

### Schema sheet `COHORTS` (thêm vào file MENU MASTER hiện tại)

| Col | Header | Kiểu | Ví dụ |
|---|---|---|---|
| A | cohort_id | TEXT | C-2026-05-001 |
| B | course_code | TEXT | 552 / 553 / 635 |
| C | course_name | TEXT | Tổng Hợp Cao Cấp |
| D | start_date | DATE | 15/05/2026 |
| E | end_date | DATE | 18/05/2026 |
| F | total_seats | NUMBER | 5 |
| G | seats_left | NUMBER | 3 |
| H | location | TEXT | TP.HCM / Hà Nội / Cần Thơ / Đà Nẵng / Online |
| I | time_slot | TEXT | Sáng 9-12h / Chiều 14-17h / Tối 18-21h |
| J | status | TEXT | OPEN / FULL / CLOSED / ARCHIVED |
| K | note | TEXT | "Có học bổng 10%" |

### Apps Script Web App

```javascript
// Pseudocode - C12 build sau
function doGet(e) {
  const courseCode = e.parameter.course; // 552 / 553 / 635
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('COHORTS');
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  const cohorts = rows
    .filter(r => r[1] == courseCode && r[9] == 'OPEN' && new Date(r[3]) > new Date())
    .slice(0, 8) // limit 8 đợt sắp tới
    .map(r => Object.fromEntries(headers.map((h,i) => [h, r[i]])));
  
  return ContentService.createTextOutput(JSON.stringify({
    course: courseCode,
    cohorts: cohorts,
    last_sync: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}
```

### Deploy
- Deploy as Web App → public access
- URL: `https://script.google.com/macros/s/{ID}/exec?course=552`
- Cache 5-10 phút bằng `CacheService` để giảm load Sheets

### Frontend integration

```javascript
// Trong v8-tong-hop-cao-cap-552.html
async function loadCohorts(){
  try{
    const res = await fetch('https://script.google.com/macros/s/{ID}/exec?course=552');
    const data = await res.json();
    renderCohorts(data.cohorts);
  }catch(e){
    // fallback: ẩn section cohort, giữ form linh động
  }
}
function renderCohorts(cohorts){
  if(!cohorts.length) return;
  const wrap = document.querySelector('.flex-erp-note');
  wrap.innerHTML = '<strong>Đợt sắp tới:</strong>' +
    cohorts.map(c => `<div>${c.start_date} · ${c.location} · Còn ${c.seats_left}/${c.total_seats} chỗ</div>`).join('');
}
loadCohorts();
```

---

## 📅 PHASE 3 — Module ERP thật (C5/C1 build sau)

### Database schema (PostgreSQL)

```sql
-- Bảng cohort (đợt khai giảng)
CREATE TABLE lms_cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_code TEXT UNIQUE NOT NULL,        -- C-2026-05-001
  course_id UUID REFERENCES lms_courses(id),
  course_code TEXT NOT NULL,               -- 552/553/635
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_seats INT NOT NULL,
  seats_left INT NOT NULL,
  location TEXT,                            -- HCM/HN/CT/DN/ONLINE
  time_slot TEXT,                           -- MORNING/AFTERNOON/EVENING/WEEKEND
  status TEXT DEFAULT 'OPEN',               -- OPEN/FULL/CLOSED/ARCHIVED
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_cohort_course_status_date 
  ON lms_cohorts(course_code, status, start_date);
```

### API endpoint

```
GET /api/public/cohorts?course=552&from=now&limit=8

Response:
{
  "course": "552",
  "course_name": "Tổng Hợp Cao Cấp",
  "cohorts": [
    {
      "cohort_code": "C-2026-05-001",
      "start_date": "2026-05-15",
      "end_date": "2026-05-18",
      "total_seats": 5,
      "seats_left": 3,
      "location": "HCM",
      "time_slot": "MORNING",
      "status": "OPEN"
    }
  ],
  "last_sync": "2026-05-06T12:00:00Z"
}
```

### Module UI ERP (C5 owner)

- Trang `/admin/lms/cohorts` — CRUD cohort
- Filter theo course / status / location / month
- Tích hợp với module enrollment (form đăng ký từ landing → push thẳng vào ERP)
- Nhân viên thấy danh sách "đăng ký linh động đang chờ xếp lịch" — gọi điện xếp vào cohort phù hợp

### Switch frontend khi có ERP

```javascript
// Đổi 1 dòng từ Apps Script → ERP API
const res = await fetch('https://erp.wecha.vn/api/public/cohorts?course=552');
```

---

## 🔄 LUỒNG LÀM VIỆC TỔNG THỂ

```
1. Khách vào landing → tích checklist + chọn tháng/tuần/khung giờ → cọc 500k

2. Form data push vào endpoint:
   POST /api/public/enrollments
   {
     name, phone, email,
     course: '552',
     deposit: 500000,
     preferred_month: '2026-06',
     preferred_week: 'w2',
     preferred_time: 'morning',
     note: 'Em bận T3-T5'
   }

3. ERP nhận → tạo enrollment status=PENDING_SCHEDULE
   → push notification cho nhân viên CN tương ứng (theo location khách chọn)

4. Nhân viên thấy enrollment + preferences:
   a. Nếu KHỚP cohort cố định OPEN → assign cohort_id, status=CONFIRMED
   b. Nếu KHÔNG KHỚP → tạo cohort MỚI (mở lớp riêng nếu đủ 2-5 HV) hoặc đề xuất cohort gần nhất

5. Nhân viên gọi khách trong 15 phút → confirm xếp lịch → khách thanh toán còn lại
```

---

## ⚠️ LƯU Ý

- **KHÔNG hardcode lịch trên landing nữa** — đã loại bỏ wave 9
- **Khách KHÔNG đợi** đợt cố định — chọn ngày → nhân viên xếp riêng
- **ERP là nguồn DUY NHẤT** — Sheet là intermediate, không phải nguồn cuối cùng
- **Apps Script chỉ là tạm** — sau khi C5 build module thật thì chuyển sang ERP API

---

**📍 File path**: `orchestrator-ceo/wiki/info_company/COHORT-API-INTEGRATION-PLAN.md`
**👤 Owner**: Letri (decision) + C12 (frontend) + C5 (backend ERP) + Opus (orchestrate)
**📅 Created**: 2026-05-06 wave 9
