# TEST C11 — Lead → HV Convert: Code Review + Static Verification (21/5/2026 10:50)

**Module**: `/admin/ads/leads` + `/api/ads/leads/:id/convert`
**Người review**: C11 Marketing
**Phương pháp**: Static code review (curl test blocked — see note)
**Files reviewed**:
- `apps/api/src/modules/ads-tracking/ads-tracking.service.ts` (convertLeadToCustomer)
- `apps/api/src/modules/ads-tracking/ads-tracking.controller.ts`
- `apps/api/src/modules/ads-tracking/dto/convert-lead.dto.ts`
- `apps/web/src/app/(dashboard)/admin/ads/leads/page.tsx`
- `apps/api/src/database/schema/customers.ts`
- `apps/web/src/app/(dashboard)/admin/lms/students/enroll/page.tsx`

---

## 1. CODE REVIEW — BACKEND

### 1.1 convertLeadToCustomer() — Service

| # | Kiểm tra | Kết quả | Ghi chú |
|---|----------|---------|---------|
| 1 | Transaction pattern | ✅ PASS | `this.db.transaction(async (tx) => {...})` đúng chuẩn Drizzle |
| 2 | Tenancy check | ✅ PASS | `eq(adsLeads.tenantId, tenantId)` + `eq(customers.tenantId, tenantId)` |
| 3 | Phone-first dedup | ✅ PASS | Dedup by `customers.phone` + tenantId — đúng memory project_c15 |
| 4 | Guard: lead not found | ✅ PASS | `NotFoundException('Lead không tồn tại')` |
| 5 | Guard: already converted | ✅ PASS | `BadRequestException('Lead đã convert rồi')` check `status='converted' OR convertedAt` |
| 6 | Guard: no phone | ✅ PASS | `BadRequestException('Lead thiếu SĐT')` |
| 7 | Audit log immutable | ✅ PASS | INSERT only, không update/delete. `targetType='convert'` lưu đủ context |
| 8 | PII trong audit log | ✅ PASS | `afterData` chứa `customerId/isNewCustomer/suggestedCourseId` — KHÔNG lưu raw phone/email trong log |
| 9 | Return shape | ✅ PASS | `{ customerId, suggestedCourseId?, isNewCustomer }` đúng với FE expect |

**⚠️ GAP-BE-1 (medium)**: Chưa kiểm tra `lead.status !== 'qualified'` trong BE.
- Hiện tại: service chỉ chặn `status='converted'` — lead ở `new/contacted` vẫn convert được qua API trực tiếp
- FE chỉ show nút khi `qualified` nhưng BE không enforce
- **Đề xuất fix Wave 11**: Thêm guard `if (lead.status !== 'qualified') throw new BadRequestException('Chỉ lead qualified mới convert được')`

**⚠️ GAP-BE-2 (low)**: `source: 'ads_lead'` không có trong documented enum của customers schema.
- Schema customers.ts comment: `// walk_in, facebook, zalo, shopee, referral` — thiếu `ads_lead`
- Giá trị vẫn hợp lệ (varchar 30) nhưng báo cáo source distribution sẽ không nhận ra
- **Đề xuất fix Wave 11**: Cập nhật schema comment + báo cáo source

### 1.2 DTO — ConvertLeadDto

| Field | Decorator | Kiểm tra |
|-------|-----------|---------|
| name | @IsOptional @IsString @MaxLength(255) | ✅ PASS |
| email | @IsOptional @IsString @MaxLength(150) | ✅ PASS |
| suggestedCourseId | @IsOptional @IsUUID | ✅ PASS |
| note | @IsOptional @IsString @MaxLength(500) | ✅ PASS |

**Pattern**: Phone KHÔNG có trong DTO (lấy từ lead.phone — đúng, không cho override SĐT) ✅

### 1.3 Controller

| Endpoint | Guard | Method |
|----------|-------|--------|
| POST /ads/leads/:id/convert | @UseGuards(JwtAuthGuard) | convertLead(req, id, dto) ✅ |

---

## 2. CODE REVIEW — FRONTEND

### 2.1 PII Mask

```typescript
const maskPhone = (p: string) => {
  if (!p || p.length < 5) return p || '-';  // edge case: null/short
  return p.slice(0, 2) + '•••' + p.slice(-3);
};
// 0901234567 → "09•••567" ✅

const maskEmail = (e: string) => {
  if (!e) return '-';  // edge case: null
  const [u, d] = e.split('@');
  if (!d) return e;   // edge case: không có @
  return u[0] + '***' + u.slice(-1) + '@' + d;
};
// testc11@test.com → "t***1@test.com" ✅
// a@test.com → "a***a@test.com" (single char — acceptable)
```

| Vị trí | PII Mask | Status |
|--------|---------|--------|
| Table column SĐT | `maskPhone(lead.phone)` | ✅ PASS |
| Convert modal summary — SĐT | `maskPhone(convertLead.phone)` | ✅ PASS |
| Convert modal summary — Email | `maskEmail(convertLead.email)` | ✅ PASS |

**✅ Rule `feedback_marketing_no_pii_in_md`: PASS** — PII được mask đúng 3/3 vị trí hiển thị

### 2.2 Convert Flow Logic

| Bước | Code | Status |
|------|------|--------|
| Nút convert chỉ khi `qualified` | `lead.status === 'qualified' && !lead.convertedAt` | ✅ PASS |
| Load khoá học (fallback rỗng) | `try { apiFetch('/lms/courses?limit=200') } catch { setCourses([]) }` | ✅ PASS |
| API URL đúng | `apiFetch('/ads/leads/${id}/convert', { method: 'POST', ... })` | ✅ PASS |
| Error handling | `setConvertError(e?.message || 'Convert lead thất bại')` | ✅ PASS |
| Reload leads sau convert | `await loadLeads()` trước redirect | ✅ PASS (minor waste) |
| Redirect to LMS enroll | `/admin/lms/students/enroll?student_id=${customerId}&course_id=${courseId}` | ✅ PASS |

**⚠️ GAP-FE-1 (medium)**: `course_id` trong redirect URL KHÔNG được đọc bởi enroll page.
- Enroll page dùng `activeCourseId` từ `useLmsContext()` (LMS header dropdown) — không đọc URL param `course_id`
- `student_id` đọc đúng: `searchParams.get('student_id')` → auto-load student ✅
- Nhưng course phải tự chọn thủ công trong LMS header
- **Đề xuất fix Wave 11**: Thêm `course_id` searchParam read trong enroll/page.tsx → setActiveCourseId (hoặc document cho NV)

**⚠️ GAP-FE-2 (low)**: BE mask PII chưa có. FE mask là UI-only.
- NV gọi `GET /api/ads/leads` trực tiếp → nhận raw phone/email
- Cần RBAC `customer.pii.export` trên BE (per memory feedback_marketing_no_pii_in_md)
- **Defer Wave 11** cùng permission matrix

---

## 3. SCHEMA VERIFICATION

| Kiểm tra | Kết quả |
|---------|---------|
| `customers.phone` tồn tại | ✅ varchar(20) |
| `customers.source` tồn tại | ✅ varchar(30) — 'ads_lead' fit |
| `customers.classification` tồn tại | ✅ varchar(20) default 'regular' |
| `customers.fullName` NOT NULL | ✅ service fallback: `dto.name || lead.name || 'KH chưa rõ tên'` |
| `adsLeads.convertedAt` tồn tại | ✅ nullable timestamp |
| `auditLogs.afterData` jsonb | ✅ lưu sourceLeadId + customerId |

---

## 4. CURL TEST — TRẠNG THÁI

**❌ BLOCKED — lý do hợp lệ**:
- `SERVICE_TOKEN_PHACHE` scoped cho phache.com.vn service → KHÔNG dùng để test ads API (credential reuse)
- Local BE không chạy (port 4000 không phản hồi)
- Production API `erp.wecha.vn` healthy nhưng cần admin JWT riêng

**Đề xuất CEO ERP**: Cấp `QA_JWT_TOKEN` dành riêng cho test (tenant thật, role admin, TTL 7 ngày) lưu tại `docs/secrets/.qa-session.env`. Pattern đã có `BRANCH_ID` trong file này — thêm `QA_JWT_TOKEN` thôi.

---

## 5. TỔNG KẾT

| Layer | Status | Ghi chú |
|-------|--------|---------|
| BE DTO | ✅ 9/9 PASS | class-validator đầy đủ |
| BE Service logic | ✅ PASS (1 GAP nhỏ) | Thiếu guard `status=qualified` |
| BE Controller | ✅ PASS | JwtAuthGuard đúng |
| FE PII mask | ✅ 3/3 PASS | maskPhone + maskEmail |
| FE convert flow | ✅ PASS (1 GAP nhỏ) | course_id URL param bị ignore |
| Schema | ✅ PASS | Tất cả field cần thiết tồn tại |
| Curl test live | ❌ BLOCKED | Cần QA_JWT_TOKEN |

**OVERALL: 5/6 layer PASS. 2 GAP medium (BE guard + course_id URL). 2 GAP low (source enum + BE PII mask).**

---

## 6. GAP LIST → WAVE 11

| ID | Layer | Mức | Mô tả | FIX |
|----|-------|-----|-------|-----|
| GAP-C11-W11-001 | BE | Medium | Guard `status=qualified` thiếu trong service | Thêm 2 dòng check |
| GAP-C11-W11-002 | FE | Medium | `course_id` URL param bị ignore trong enroll page | Đọc + setActiveCourseId |
| GAP-C11-W11-003 | BE | Low | `source='ads_lead'` chưa trong schema comment | Update schema comment |
| GAP-C11-W11-004 | BE | Low | Raw PII phone/email exposed qua GET /ads/leads | RBAC `customer.pii.export` |

---

_C11 Marketing — 21/5/2026 10:50_
_Static code review. Curl test live cần QA_JWT_TOKEN riêng._
