# DELETE POLICY ENGINE — Kiến trúc Cơ chế Xoá/Sửa Cấu hình được

> **Ngày:** 2026-05-30 | Owner: Lê Hữu Trí
> **Mục tiêu:** Cơ chế xoá/sửa LINH ĐỘNG — cấu hình per bảng / per CSDL trong "Cài đặt hệ thống", đổi không cần sửa code.
> **Nâng cấp từ:** CW1 thùng rác 2 cấp (C16 đã làm nền) → 5 chế độ configurable.
> **Cơ sở:** ARCHITECTURE_CONTRACT mục 1.

---

## 1. 5 CHẾ ĐỘ XOÁ (Letri chốt) — phân tích 2 trục

Anh nêu 5 chế độ. Em phân tích thành **2 trục quyết định**:
- **Trục A — Duyệt:** Không cần duyệt / Cần xếp duyệt
- **Trục B — Sau khi xoá:** Xoá cứng ngay (0 ngày) / Thùng rác 30 ngày rồi tự xoá / Ẩn vĩnh viễn (không bao giờ xoá thật)

| Mode | Tên | Duyệt? | Sau xoá | Dùng cho |
|---|---|---|---|---|
| **M1** | Xoá thẳng | ❌ Không | Xoá CỨNG ngay (mất luôn) | Bảng tạm, nháp, log ít quan trọng |
| **M2** | Thùng rác 30 ngày | ❌ Không | Thùng rác → tự xoá sau 30 ngày | Danh mục, master nhỏ (mặc định cấp B) |
| **M3** | Duyệt rồi xoá thẳng | ✅ Có | Duyệt xong → xoá CỨNG ngay | Bảng quan trọng cần kiểm soát nhưng không cần lưu |
| **M4** | Duyệt rồi thùng rác 30 ngày | ✅ Có | Duyệt → thùng rác → tự xoá sau 30 ngày | Đơn hàng, khách, SP (mặc định cấp A) |
| **M5** | Chỉ ẩn — KHÔNG xoá thật | ✅/❌ tuỳ | Ẩn khỏi UI VĨNH VIỄN, không bao giờ purge | Tài chính, chứng từ (TT 99 giữ 10 năm) |

> **Sửa (edit):** áp dụng tương tự — M3/M4/M5 có thể yêu cầu duyệt khi SỬA (không chỉ xoá). Cấu hình riêng cờ `require_approval_on_edit`.

---

## 2. KIẾN TRÚC DỮ LIỆU

### Bảng config `delete_policies` (lưu trong DB, hiển thị ở Cài đặt hệ thống)
```typescript
export const deletePolicies = pgTable('delete_policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  databaseId: uuid('database_id').references(() => databases.id),  // NULL = áp mọi CSDL của tenant; có giá trị = riêng 1 CSDL
  scope: text('scope').notNull(),          // 'table' | 'group' | 'global'
  targetName: text('target_name').notNull(), // tên bảng ('orders') HOẶC nhóm ('finance','sales') HOẶC '*' (global)

  mode: text('mode').notNull().default('M2'),  // M1|M2|M3|M4|M5
  requireApprovalOnDelete: boolean('require_approval_on_delete').notNull().default(false),
  requireApprovalOnEdit:   boolean('require_approval_on_edit').notNull().default(false),
  retentionDays: integer('retention_days'),  // 0=hard ngay | 30 | NULL=giữ mãi (M5)

  isLocked: boolean('is_locked').notNull().default(false),  // M5 tài chính: khoá không cho admin đổi xuống M1 (chống lách luật TT99)

  updatedBy: uuid('updated_by').references(() => users.id),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => ({
  uniq: uniqueIndex('delete_policies_target_unique').on(t.tenantId, t.databaseId, t.scope, t.targetName),
}));
```

### Độ ưu tiên áp policy (resolve)
Khi xoá 1 record ở bảng X, CSDL Y → engine tìm policy theo thứ tự (cụ thể thắng chung):
```
1. table + databaseId khớp     (riêng bảng X tại CSDL Y)
2. table + databaseId NULL      (riêng bảng X mọi CSDL)
3. group + databaseId            (nhóm chứa X tại CSDL Y)
4. group + databaseId NULL       (nhóm chứa X mọi CSDL)
5. global '*'                    (mặc định toàn tenant)
6. fallback hard-coded mặc định  (M2 thường / M4 quan trọng / M5 tài chính)
```

### Mapping mode → cột record (dùng lại nền C16)
| Mode | delete_status flow | deleted_at | purge_after |
|---|---|---|---|
| M1 | (bỏ qua) → DELETE hẳn | — | — |
| M2 | active → trashed | now | now+30d |
| M3 | active → pending_delete → (duyệt) → DELETE hẳn | — | — |
| M4 | active → pending_delete → (duyệt) → trashed | now | now+30d |
| M5 | active → (tuỳ duyệt) → trashed | now | **NULL** (không purge) |

→ Cột `deleted_at`, `delete_status`, `purge_after`, `delete_*` (C16 đã thêm) đủ phục vụ cả 5 mode. Chỉ thêm bảng config + engine đọc config.

---

## 3. ENGINE (BE) — service chung

```typescript
// _core/delete-policy/delete-policy.service.ts
async resolvePolicy(tableName, databaseId, tenantId): Promise<ResolvedPolicy>
// → trả { mode, requireApproval, retentionDays, isLocked }

async executeDelete(table, id, user, reason?): Promise<DeleteResult>
// đọc policy → áp đúng luồng M1-M5:
//   M1: hard delete (audit log trước khi xoá)
//   M2: set deleted_at + purge_after=+30d
//   M3/M4: nếu chưa duyệt → pending_delete; nếu đã duyệt → hard(M3)/trash(M4)
//   M5: set deleted_at + purge_after=NULL

async approveDelete(table, id, approver): áp bước sau duyệt theo mode
async restore(table, id, user): deleted_at=null (M2/M4/M5)
```

Cron purge (C16 đã có) — đọc `retention_days` từ policy thay vì hardcode; bỏ qua record `purge_after IS NULL` (M5).

---

## 4. UI "CÀI ĐẶT HỆ THỐNG → Cơ chế xoá dữ liệu"

Trang `/admin/system/delete-policies`:
- **Chọn CSDL** (dropdown — link bảng `databases`): áp policy cho CSDL nào (hoặc "Tất cả CSDL")
- **Bảng danh sách policy:** mỗi dòng = 1 bảng/nhóm + mode hiện tại + nút Sửa
- **Cấu hình mỗi target:**
  - Chọn phạm vi: 1 bảng / 1 nhóm (finance, sales, hr...) / Toàn bộ
  - Chọn 1 trong 5 mode (radio + mô tả rõ tiếng Việt)
  - Cờ: Cần duyệt khi xoá / Cần duyệt khi sửa
  - Số ngày giữ thùng rác (0/30/tuỳ chỉnh — ẩn nếu M5)
  - 🔒 Khoá (M5 tài chính): hiện badge "Khoá theo luật TT99 — không hạ cấp được"
- **Mặc định an toàn:** tài chính = M5 (khoá), đơn/khách/SP = M4, danh mục = M2

---

## 4b. NGUỒN DỮ LIỆU XỔ XUỐNG "PHẠM VI" — TỰ ĐỌC REGISTRY, CẤM HARDCODE

> ⚠️ Xổ xuống chọn **bảng/nhóm** ở popup cấu hình (mục "1 · Phạm vi áp dụng") **KHÔNG được hardcode** (vi phạm UX #1 — luật Letri) và **KHÔNG đọc từ menu hệ thống**.

### Vì sao KHÔNG đọc menu
- 1 mục menu (vd "Đơn hàng") đụng nhiều bảng (orders + order_items + payments) → đọc menu **sót** bảng phụ.
- Menu có mục không phải bảng (Dashboard, Báo cáo, Biểu đồ) → **thừa**.
- → Sai nguồn: vừa thừa vừa sót.

### Nguồn ĐÚNG = `PURGE_REGISTRY` (đã có sẵn)
`_core/trash-purge/trash-purge-registry.ts` — danh bạ mọi bảng có thùng rác (C16 nền, mỗi C tự thêm domain mình). Hiện ~44 bảng (7 Kho + 37 HR), sẽ ~158 khi CW1 xong. **Delete-policy chỉ áp cho bảng có soft-delete → registry là nguồn đủ + không thừa.**

### BỔ SUNG registry (C16 làm): thêm `displayName` + `group`
Entry hiện chỉ `{ tableName, isFinancial }` → THIẾU tên tiếng Việt + nhóm để render xổ xuống:
```typescript
export interface PurgeRegistryEntry {
  tableName: string;        // 'hr_contracts'
  displayName: string;      // 'Hợp đồng lao động'   ← THÊM (hiển thị tiếng Việt)
  group: BoundedContext;    // 'hr'                  ← THÊM (11 context rule 00)
  isFinancial: boolean;
}
```

### 🔑 NGUYÊN TẮC KHÔNG BỎ SÓT (3 lớp)
1. **Bắt buộc tự khai:** mỗi bảng gắn soft-delete (CW1) PHẢI khai registry kèm `displayName` + `group`. (Bổ sung checklist CW1.)
2. **Máy tự soi chống sót (CHỦ LỰC):** startup/CI quét `information_schema` MỌI bảng có cột `deleted_at`/`delete_status` → đối chiếu registry → bảng CÓ soft-delete mà CHƯA khai → **cảnh báo + chặn build**. *Không tin tay người khai — máy đối chiếu lại kho dữ liệu thật.*
3. **Fallback an toàn:** bảng chưa khai → `executeDelete` áp policy group/global (không crash, không lọt khỏi luật).

### Endpoint cấp data cho FE (C16 — KHÔNG hardcode FE)
- `GET /admin/system/delete-policies/targets` → `{ groups: 11 context (tiếng Việt), tables: registry gom theo group }`.
- `GET /admin/system/delete-policies/unregistered` → bảng có soft-delete chưa khai → FE render nút "⚠ Xem N bảng chưa khai".

### Nhóm (group) — cố định
11 bounded context (rule 00): `_core, _platform, commerce, inventory, manufacturing, hr, ecommerce, marketing, ai, lms, ops` → map tên tiếng Việt (Tài chính, Bán hàng, Nhân sự, Sản xuất, Kho, Mua hàng, Marketing, LMS, Danh mục…). Khai 1 lần, ít đổi.

---

## 5. LIÊN KẾT (link toàn hệ)
- **Cài đặt hệ thống** ↔ bảng `delete_policies` (admin đổi mode)
- **CSDL** (`databases`) ↔ policy có thể set riêng từng CSDL (vd CSDL xuất thuế = M5 toàn bộ, CSDL nháp = M1)
- **Mọi module xoá** ↔ gọi `DeletePolicyService.executeDelete()` thay vì tự delete → 1 cơ chế chung
- **Component thùng rác C16** ↔ hiển thị theo mode (M1 không có thùng rác, M5 không có nút purge)

---

## 6. AN TOÀN PHÁP LÝ
- M5 tài chính `isLocked=true` → admin KHÔNG hạ được xuống M1/M2/M3 (chống lách luật xoá chứng từ). Chỉ super_admin + lý do + audit.
- Mọi đổi policy → ghi `audit_logs` (ai đổi, từ mode nào sang mode nào, CSDL nào).

---

## 7. QUAN HỆ VỚI CW1 ĐANG CHẠY
- C16 nền thùng rác = **tiền đề** (cột + cron + component đã có)
- Delete Policy Engine = **lớp cấu hình** thêm lên trên → mode M1-M5 đọc từ config
- CW1 Đợt 2/3 (C4/C11/...) vẫn thêm cột soft delete như cũ → sau đó policy engine điều khiển hành vi
- → KHÔNG phá CW1, chỉ thêm 1 bảng config + 1 service + 1 trang Cài đặt

---

## 8. TRIỂN KHAI ĐỀ XUẤT
1. **Thiết kế UI trước** (mockup HTML) — dùng prompt ở `docs/PROMPT-UI-DELETE-POLICY.md` → Letri duyệt giao diện
2. C16 (owner _core + system) code: bảng `delete_policies` + engine + trang Cài đặt
3. Refactor `executeDelete` chung → các module gọi qua engine
4. Migrate CW1 2 cấp → map sang mode (A→M4, B→M2, tài chính→M5)

---

> File `docs/` gốc (Letri đọc) + copy codebase. Sau khi Anh duyệt kiến trúc → em viết prompt UI cho Claude Code design mockup.
