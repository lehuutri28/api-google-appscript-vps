# 🚨 LUẬT MỚI C9 (Letri ép 17/5 07:40) — Workflow runtime audit + rà từng nút

**Letri ép**: 2026-05-17 07:40 sau Wave 8 BHXH/TNCN/3P/Shift/Dept commit xong.

---

## NỘI DUNG LUẬT (áp dụng MỖI session C9 từ giờ)

### 6 bước BẮT BUỘC mỗi session

1. **MỞ TRÌNH DUYỆT** (Chrome DevTools MCP hoặc Claude in Chrome) soi production https://erp.wecha.vn — xem bản deploy mới nhất đã có gì, đã đủ tính năng đêm qua/sáng nay chưa, có 404/500/error nào không
2. **RÀ TỪNG CHUYÊN MỤC** trong khu HR (`/admin/hr/*`) — click từng menu, từng nút, từng tab. Note chuyên mục nào ĐÃ có / CHƯA có / lỗi UI / lỗi API
3. **ĐỌC TRƯỚC KHI CODE** — bám 5 bước kiến trúc:
   - B1: Hỏi 5 câu IA (folder/naming/type/collision/scale)
   - B2: Audit production Chrome MCP (KHÔNG phỏng đoán)
   - B3: Đọc rule + skill + memory + grep code tương tự
   - B4: Vẽ kiến trúc + mockup ASCII + GAP 4 cấp
   - B5: Viết wiki + roadmap + commit local
4. **ĐÚNG SKILLS** — chọn skill chuẩn cho mỗi task:
   - File Excel → `anthropic-skills:xlsx`
   - File PDF → `anthropic-skills:pdf`
   - HR report → `human-resources:people-report`
   - Cải thiện skill → `data:data-context-extractor`
   - (Liệt mọi skill phù hợp TRƯỚC khi spawn worker)
5. **CHIA NHIỀU WORKER** — KHÔNG để 1 worker ôm hết. Pattern:
   - Worker A: BE (module riêng) — token ≤ 130K
   - Worker B: BE (module khác — song song KHÔNG conflict file)
   - Worker C: FE wire (sau BE)
   - Worker D: Test E2E + smoke browser MCP
   - Mỗi worker pre-compute đầy đủ data trong prompt ≤ 500 dòng (memory `feedback_worker_token_economy.md`)
6. **BÁO CEO ERP DEPLOY** — sau worker xong:
   - C9 review diff + verify typecheck PASS
   - Commit local CỤ THỂ (KHÔNG `git add .`)
   - Viết REPORT cho CEO ERP với 4 mục: files / endpoint / test / smoke browser MCP runtime
   - CEO ERP duyệt → Wave deploy
   - Sau deploy: C9 quay lại Bước 1 (mở browser verify lại)

### CẤM TUYỆT ĐỐI (bổ sung)

- ❌ KHÔNG báo "DONE" khi CHƯA mở browser kiểm runtime (chỉ tsc PASS là chưa đủ — luật `feedback_test_each_button_before_deploy.md`)
- ❌ KHÔNG phỏng đoán endpoint / path / schema — verify bằng grep + Chrome MCP
- ❌ KHÔNG ôm 1 worker > 150K token — tách 2-3 worker song song
- ❌ KHÔNG bỏ qua bước "rà từng nút" — Letri ép vì sáng 17/5 thấy menu HR còn 28 entry trong sidebar chính chưa fix (audit hôm qua) + có thể còn nhiều nút khác chưa rà

---

## ÁP DỤNG NGAY — Session C9 mới (CEO ERP spawn sau bàn giao này)

### Việc 1 — Mở browser xem Wave 8 đã deploy chưa
- URL: `https://erp.wecha.vn/admin/hr/bhxh` + `/tax` + `/salary-3p` + `/shift-schedule` + `/departments`
- Xem 5 trang đã có dữ liệu thật chưa, có lỗi 404/500 không
- Nếu CHƯA deploy → ghi DASHBOARD đợi CEO ERP; nếu deploy rồi → smoke test 8 case acceptance trong BRIEF Wave 8

### Việc 2 — Rà các chuyên mục HR còn lại CHƯA audit
Theo wiki HR v1.1 + audit production hôm qua 22:30, đã verify 6 URL chính + 28 entry trong sidebar chính. Còn LẠI cần rà:
- `/admin/hr/employees` (Danh sách NV — đã có production, chưa test từng nút)
- `/admin/hr/contracts` (Hợp đồng LĐ — chưa test)
- `/admin/hr/attendance` (Bảng chấm công — chưa test ĐĂNG KÝ NGHỈ / OT)
- `/admin/hr/payroll` (Lương 3P — đã có nút Sửa config % nhưng chưa test runtime)
- `/admin/hr/payslips` (Phiếu lương — chưa test view/download/email)
- `/admin/hr/bhxh/{declarations,reports}` (chưa test export C-04 / D02-TS)
- `/admin/hr/rewards` + `/admin/hr/rewards/nominate` (chưa test workflow)
- `/admin/hr/performance` (Đánh giá hiệu suất — Zone 9 KPI wiki v1.1 vừa thêm — chưa test)
- `/admin/hr/recruitment` (Tuyển dụng — wiki có nhưng production chưa rõ)

### Việc 3 — Bám 5 bước kiến trúc + đúng skills
Mỗi việc rà phát hiện gap → áp 5 bước → spawn 2-3 worker song song → báo CEO ERP.

### Việc 4 — ESCALATION sidebar duplicate
File `c9-hr/ESCALATION-C9-HR-SIDEBAR-DUPLICATE-20260515.md` (hôm qua 22:30) vẫn CHƯA có DUYET từ CEO ERP. Session mới hỏi lại CEO ERP qua file: phương án A (defer) / B (ẩn) / C (full Phase 1).

---

## CHECKLIST SESSION MỚI BẮT TAY

```
[ ] Đọc handover gần nhất (HANDOVER-C9-2026-05-17-MORNING-*.md)
[ ] Đọc luật mới này
[ ] Load Chrome DevTools MCP (ToolSearch: claude-in-chrome max 30)
[ ] list_connected_browsers + select_browser "màn trái" admin
[ ] Smoke test 8 case Wave 8 acceptance
[ ] Rà danh sách 10 URL chuyên mục HR còn lại
[ ] Ghi GAP table 4 cấp vào file AUDIT-RUNTIME-HR-20260517.md
[ ] Spawn 2-3 worker song song theo gap
[ ] Worker xong → review + commit local + REPORT cho CEO ERP
```

---

— **C9 NHÂN SỰ HR** | 2026-05-17 07:40 | Luật áp dụng vĩnh viễn cho mọi session C9
