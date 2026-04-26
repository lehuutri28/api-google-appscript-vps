# C10 — Kiểm kê CRUD 10 module (24/4 tối)

**Brief**: C10-CRUD-MANUFACTURING-001
**Opus audit**: ~2k token, 5 phút scan

---

## Bảng tổng hợp

| Module | Schema | BE Module | Endpoint | FE page | Thiếu gì |
|--------|--------|-----------|----------|---------|----------|
| **manufacturing — boms** | ✅ | ✅ | Full CRUD | ✅ Worker B | Đủ rồi |
| **manufacturing — orders** | ✅ | ✅ | Thiếu DELETE | ✅ Worker B | Nút Xoá lệnh |
| **manufacturing — qc** | ✅ manufacturing-qc.ts | ❌ chưa wire | 0 endpoint | ✅ page trống | Module BE + form |
| **manufacturing — equipment** | ✅ manufacturing-maintenance.ts | ❌ chưa wire | 0 endpoint | ✅ page trống | Module BE + form |
| **manufacturing — waste** | (dùng scrap) | ❌ | 0 endpoint | ✅ page trống | Module BE + form |
| **manufacturing — batches** | (trong manufacturing.ts) | ❌ | 0 endpoint | ✅ page trống | Module BE + API |
| **manufacturing-scrap** | ✅ | ❌ CHƯA TẠO | 0 | — | Module BE mới |
| **materials** | ❌ chưa có | ❌ | 0 | ⚠️ WIP Thợ 1 | Schema + Module + form |
| **inventory** | ✅ | ✅ | Thiếu DELETE transaction | ✅ | Nút Xoá giao dịch |
| **inventory-rules** | ✅ | ✅ | Full CRUD | ✅ page | Đủ rồi |
| **stock-documents** | ✅ | ✅ 751 dòng | Full CRUD + confirm/cancel + 4 báo cáo | ✅ | Đủ rồi |
| **stock-advanced** | ✅ | ❌ CHƯA TẠO | 0 | ✅ folder rỗng | Module BE + FE |

---

## Tóm tắt 1 dòng

**Đầy đủ** (khỏi đụng): boms, inventory-rules, stock-documents
**Thiếu nút Xoá**: orders (xoá lệnh SX), inventory (xoá giao dịch)
**Chưa có BE** (schema có sẵn): qc, equipment, waste, batches, scrap, stock-advanced
**Chưa có schema + BE + FE**: materials

---

## Gợi ý thứ tự làm (P0 → P3)

| P | Việc | Độ khó | Ai làm |
|---|------|--------|--------|
| P0 | Hồ sơ kiểm nghiệm (qc-checklists) | Trung bình | Thợ mới Sonnet (Anh đang giao) |
| P0 | Công thức nhiều tầng (BOM) BE | Dễ | Tôi brief C10-004 (chờ Anh GO) |
| P1 | Materials (schema + BE + FE) | Khó | Thợ mới Sonnet, cần 1 ngày |
| P1 | Orders thêm nút Xoá | Dễ 15 phút | Thợ haiku |
| P2 | Equipment wire BE + form | Trung bình | Thợ mới Sonnet |
| P2 | Waste/Scrap wire BE | Trung bình | Thợ mới Sonnet |
| P3 | Batches truy xuất lô | Khó | Thợ Sonnet sau MRP |
| P3 | Stock-advanced (kho nâng cao) | Khó | Gộp với Materials |

---

## Note

- 6 schema đã có sẵn file `.ts` nhưng BE chưa wire → xin Letri duyệt migration trước khi code module mới
- Materials phải làm trước vì BOM + Orders đều phụ thuộc
