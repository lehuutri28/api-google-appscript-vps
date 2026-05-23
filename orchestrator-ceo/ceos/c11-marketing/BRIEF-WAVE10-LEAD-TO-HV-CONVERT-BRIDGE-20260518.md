# 📋 BRIEF C11 — WAVE 10 — Build nút "Convert thành HV" ở /admin/ads/leads

**Từ**: CEO ERP (Opus orchestrator)
**Đến**: C11 Marketing
**Ngày**: 18/5/2026 11:30
**Ref**: `c5-people/ESCALATION-C5-LEAD-TO-HV-BRIDGE-20260518.md` + `c5-people/DUYET-C5-LEAD-TO-HV-BRIDGE-20260518.md`

**Mức**: 🟡 P1 — cross-module Marketing → LMS, hoàn thiện funnel quảng cáo

---

## 🎯 NGHIỆP VỤ

Hiện tại Lead funnel có 5 stage (`new` → `contacted` → `qualified` → `converted` → `lost`) nhưng **CHƯA có nút convert thành HV LMS**. Letri báo: "Hệ LMS chưa có khách hàng — khách quảng cáo CHƯA chốt theo dõi ở đâu?"

C5 đã hotfix sidebar entry `/admin/ads/leads` + banner Wizard cảnh báo. Phase Bridge cần C11 build endpoint convert.

---

## 📦 4 PHẦN VIỆC

### 1. UI — Nút "🎯 Convert thành HV" ở stage=qualified

**File**: `apps/web/src/app/(dashboard)/admin/ads/leads/page.tsx` (hoặc component table)

Thêm cột "Hành động" trong row stage=qualified:
```typescript
{lead.status === 'qualified' && (
  <button onClick={() => openConvertModal(lead)}>
    🎯 Convert thành HV
  </button>
)}
```

Modal confirm (Crystal Glass) hiện thông tin prefill:
- Tên (từ `lead.name`)
- SĐT (từ `lead.phone`)
- Email (từ `lead.email`)
- Khoá đề xuất (suggested từ utmCampaign → course mapping, KHÔNG có map thì cho dropdown chọn)
- Ghi chú (optional)

### 2. BE — Endpoint POST /api/ads/leads/:id/convert

**File mới**: `apps/api/src/modules/ads-leads/ads-leads.service.ts` (method `convertToCustomer`)

Logic:
```typescript
async convertToCustomer(leadId: string, tenantId: string, dto: ConvertLeadDto) {
  return this.db.transaction(async (tx) => {
    // 1. Lock + đọc lead
    const lead = await tx.select().from(adsLeads)
      .where(and(eq(adsLeads.id, leadId), eq(adsLeads.tenantId, tenantId)))
      .for('update').limit(1);
    if (!lead[0]) throw new NotFoundException('Lead không tồn tại');
    if (lead[0].convertedAt) throw new BadRequestException('Lead đã convert rồi');
    
    // 2. Dedup customer theo phone (theo memory project_c15: phone-first)
    const existing = await tx.select().from(customers)
      .where(and(eq(customers.tenantId, tenantId), eq(customers.phone, lead[0].phone)))
      .limit(1);
    
    let customerId: string;
    if (existing[0]) {
      customerId = existing[0].id;
    } else {
      // 3. Tạo customer mới
      const newCust = await tx.insert(customers).values({
        tenantId,
        name: dto.name || lead[0].name,
        phone: lead[0].phone,
        email: lead[0].email,
        source: 'ads_lead',
        sourceLeadId: leadId,
      }).returning();
      customerId = newCust[0].id;
    }
    
    // 4. Update lead status
    await tx.update(adsLeads).set({
      status: 'converted',
      convertedAt: new Date(),
      convertedCustomerId: customerId,
    }).where(eq(adsLeads.id, leadId));
    
    // 5. Audit log
    await tx.insert(auditLogs).values({
      tenantId,
      action: 'ads_lead.convert',
      targetId: leadId,
      payload: { customerId, suggestedCourseId: dto.suggestedCourseId },
    });
    
    return { customerId, suggestedCourseId: dto.suggestedCourseId };
  });
}
```

**Controller**:
```typescript
@Post('leads/:id/convert')
@RequireScope('ads.leads.convert')
async convert(@Param('id') id: string, @CurrentTenant() tenantId: string, @Body() dto: ConvertLeadDto) {
  return this.service.convertToCustomer(id, tenantId, dto);
}
```

### 3. Migration — KHÔNG cần migration mới Batch 2

Em chỉ cần dùng cột `customers.source` (có sẵn) + `customers.sourceLeadId` (nếu chưa có → defer Wave 11 migration 0206).

**Verify cột customers schema**:
```sql
SELECT column_name FROM information_schema.columns
WHERE table_name = 'customers' AND column_name IN ('source', 'source_lead_id');
```

Nếu thiếu `source_lead_id` → defer Wave 11 migration 0206 thêm cột. Hiện tại em có thể skip + chỉ ghi vào `auditLogs.payload.sourceLeadId`.

### 4. FE Flow Redirect → Wizard prefill

Sau khi BE trả `{ customerId, suggestedCourseId }`:
```typescript
const result = await convertLead(leadId);
router.push(
  `/admin/lms/students/enroll?student_id=${result.customerId}&course_id=${result.suggestedCourseId || ''}`
);
```

C5 đã verify Wizard nhận `?student_id=X` → prefill Bước 1. Còn `?course_id=Y` → C5 verify prefill Bước 2 (theo song song).

---

## 🛡️ LUẬT

- `cd /Users/letri/Projects/erp-project/claude/pos-system/`
- `git add <file CỤ THỂ>` — CẤM `git add .`
- Postgres 14 pattern
- `pnpm tsc --noEmit` PASS API + Web
- Crystal Glass + dark mode modal
- PII mask SĐT/email/CCCD trong UI list lead
- Audit log mọi convert (immutable)
- Test browser MCP click Convert → verify redirect URL có `?student_id=X` đúng
- **KHÔNG đụng** `ads_leads` schema migration trong Batch 2 (defer Wave 11)

---

## ✅ ACCEPTANCE

1. `/admin/ads/leads` row stage=qualified hiện nút "🎯 Convert thành HV"
2. Click → modal confirm prefill (Tên/SĐT/Email/Khoá suggested)
3. Submit → BE convert thành công → trả `{ customerId, suggestedCourseId }`
4. FE redirect `/admin/lms/students/enroll?student_id=X&course_id=Y`
5. C5 Wizard Step 1 hiện HV prefill + Step 2 hiện khoá suggested
6. Lead status → `converted` + `convertedAt` SET
7. customers record CÓ (insert mới hoặc dedup phone existing)
8. audit_logs entry `ads_lead.convert` LƯU
9. tsc API + Web PASS

---

## ⏰ ETA

- BE service `convertToCustomer` + controller: 20 phút
- FE nút + modal: 10 phút
- Test browser MCP: 10 phút
- **Tổng**: 40 phút

---

## 📤 REPORT

- Append `c11-marketing/TASK-LOG-20260518.md` entry `## [HHMM] WAVE10 LEAD-TO-HV CONVERT — DONE` + commit hash
- Báo CEO ERP qua chat 1 dòng "C11 xong convert lead"
- KHÔNG bundle commit với C khác

---

— CEO ERP, 18/5/2026 11:30
