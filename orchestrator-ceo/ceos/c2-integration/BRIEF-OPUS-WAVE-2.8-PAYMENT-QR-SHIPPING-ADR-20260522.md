# [Opus → C2 Integration] BRIEF Wave 2.8 — QR ngân hàng theo chi nhánh + ADR Book vận chuyển

**Từ**: Opus CEO ERP
**Đến**: C2 Integration
**Ngày**: 22/5/2026 14:50
**Priority**: P1 (lỗi A QR — gấp) + P2 (E ADR vận chuyển — phân tích sau)
**ETA mong muốn**: 
- Việc A (QR): 60-90 phút
- Việc E (ADR): 60 phút (chỉ viết tài liệu, KHÔNG code)
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD `5c802a0`)
**Migration reserve**: 0230 (Wave 2.8 C2)

---

## 🎯 BỐI CẢNH

Letri screenshot modal Thanh toán POS Bán hàng B2B `/pos/materials`:

### Việc A — Chuyển khoản chưa hiện QR ngân hàng theo chi nhánh
- Hiện tại: bấm "Chuyển khoản" → KHÔNG hiện gì (chỉ active state)
- Letri muốn: khi NV chọn "Chuyển khoản" → modal HIỆN:
  - 🏦 QR ngân hàng của **CHI NHÁNH ĐANG LÊN ĐƠN**
  - Tên ngân hàng (vd: Vietcombank)
  - Số TK (vd: 0331000456789)
  - Tên chủ TK (vd: CÔNG TY TNHH VUA AN TOÀN)
  - Số tiền tổng (auto-fill từ order total)
  - Nội dung CK gợi ý (auto: `WECHA <orderCode>` để NV dò khớp)
- Mỗi chi nhánh CT/HN/HCM/ĐN có TK NH riêng → cần master-data theo chi nhánh
- Khách quét QR → chuyển tiền → NV xác nhận thủ công (Phase này KHÔNG auto-detect, defer Phase 2)

### Việc E — ADR cho Book vận chuyển GHN/GHTK/J&T/ViettelPost
- **CHỈ VIẾT TÀI LIỆU**, KHÔNG code
- Mục đích: Letri quyết chọn nhà cung cấp + chi phí + flow tích hợp
- Output: file ADR `docs/adr/<NNNN>-shipping-integration-provider.md`

---

## 📋 SCOPE — VIỆC A (CODE)

### A.1 — BE Migration 0230 + Schema branch_bank_accounts

File MỚI `claude/pos-system/apps/api/src/database/migrations/0230_branch_bank_accounts.sql`:
```sql
-- C2 Wave 2.8 (22/5/2026 Letri ép): QR + tài khoản NH theo chi nhánh
CREATE TABLE branch_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  branch_id UUID NOT NULL REFERENCES branches(id),
  bank_name VARCHAR(100) NOT NULL,           -- "Vietcombank", "Techcombank"
  bank_code VARCHAR(20),                     -- "VCB", "TCB" — chuẩn VietQR
  account_number VARCHAR(50) NOT NULL,
  account_holder VARCHAR(200) NOT NULL,
  qr_image_url TEXT,                          -- URL ảnh QR (upload qua media-library) HOẶC dùng VietQR generate
  is_default BOOLEAN NOT NULL DEFAULT FALSE,  -- TK mặc định cho CN này
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX branch_bank_accounts_branch_idx ON branch_bank_accounts(tenant_id, branch_id, is_active, sort_order);
ALTER TABLE branch_bank_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_branch_bank_accounts ON branch_bank_accounts
  USING (tenant_id::text = current_setting('app.current_tenant', true))
  WITH CHECK (tenant_id::text = current_setting('app.current_tenant', true));
```

File down + Schema TS + Module `branch-bank-accounts` (pattern customer-groups).

### A.2 — Endpoint
- `GET /branches/:branchId/bank-accounts` — list active của CN
- `POST /branches/:branchId/bank-accounts` — admin tạo TK
- `PATCH /bank-accounts/:id`, `DELETE /bank-accounts/:id`
- Permission: `branch_bank_account.manage` (thêm vào migration 0230 hoặc seed sau)

### A.3 — VietQR generator (nếu KHÔNG có qr_image_url)
- Dùng [VietQR API](https://vietqr.io/danh-sach-api) hoặc lib sinh QR từ data:
  - Account number + bank code + amount + content
  - Format chuẩn EMVCo (VietQR mã VN)
- Lib gợi ý: `vietqr-vn` npm package HOẶC tự generate base64 PNG dùng `qrcode` lib

### A.4 — FE materials/page.tsx (block Payment modal)
Sau khi user click "Chuyển khoản":
- Fetch `GET /branches/${currentBranchId}/bank-accounts` → get TK default (`is_default=true`)
- Render trong modal:
  ```
  ┌─────────────────────────────┐
  │  [QR Image 200x200]         │
  │  Vietcombank — 0331000***   │
  │  CÔNG TY TNHH VUA AN TOÀN   │
  │  Số tiền: 378.000đ          │
  │  Nội dung: WECHA ORD-XXXX   │
  │  📋 Copy số TK              │
  └─────────────────────────────┘
  ```
- Nếu CN chưa có TK NH → cảnh báo Glass UI "Chi nhánh chưa cấu hình TK ngân hàng. Liên hệ admin."

### A.5 — Trang admin master-data
File MỚI `claude/pos-system/apps/web/src/app/(dashboard)/admin/branches/[branchId]/bank-accounts/page.tsx`:
- CRUD TK NH cho từng CN
- Form upload QR image (qua media-library C6) HOẶC chỉ điền data → tự gen VietQR

---

## 📋 SCOPE — VIỆC E (CHỈ TÀI LIỆU)

File MỚI `docs/adr/<next-number>-shipping-integration-provider.md`:

### Mục lục ADR
1. **Bối cảnh**: Letri yêu cầu POS đẩy đơn qua DV vận chuyển realtime
2. **So sánh 4 nhà cung cấp**:
   | NCC | Phí API/đơn | Tốc độ giao | Coverage | API doc | Đối soát COD | Tích hợp khó |
   |---|---|---|---|---|---|---|
   | GHN | ~5k-15k | 1-3 ngày | Toàn quốc | OpenAPI v2 | Tự động T+2 | Dễ |
   | GHTK | ~5k-12k | 1-3 ngày | Toàn quốc | REST v3 | Tự động T+1 | Dễ |
   | J&T | ~7k-18k | 2-4 ngày | Toàn quốc | REST | T+2 | Trung bình |
   | Viettel Post | ~6k-14k | 2-3 ngày | Toàn quốc | SOAP/REST | T+3 | Phức tạp |
3. **Đề xuất**: Tích hợp **GHN + GHTK** (2 NCC chính) — fallback nếu 1 down. J&T + ViettelPost defer.
4. **Schema**:
   - `shipping_orders` (link order + tracking_code + carrier + status + created_at)
   - `shipping_webhooks_logs` (audit log webhook callback)
   - `carrier_credentials` (encrypted API token per tenant)
5. **Flow**:
   - NV xong đơn → bấm "📦 Đẩy GHN" / "📦 Đẩy GHTK" → BE call carrier API → lưu tracking_code
   - Webhook từ carrier → update order.shipping_status
6. **Threat model** (rule 01 A10 Unsafe API Consumption):
   - Carrier API rate limit → circuit breaker
   - Webhook signature verify (HMAC) — replay attack
   - PII leak: SĐT/địa chỉ KH gửi qua API → log redact
7. **Cost estimate**:
   - Dev time: ~2-3 tuần cho 2 carriers
   - API fee/month: Free dev sandbox, prod theo volume
8. **Decision**: Letri chọn 1 trong:
   - A) GHN + GHTK (đề xuất)
   - B) Chỉ GHN (giảm scope, dev 1 tuần)
   - C) Defer hoàn toàn — NV tự book qua website carrier

---

## 🚨 RULES CỨNG
1. KHÔNG `window.confirm/alert/prompt` native (W18)
2. KHÔNG `git reset --hard`, KHÔNG `git add . / -A`
3. KHÔNG đụng materials/page.tsx ngoài block Payment modal "Chuyển khoản"
4. RLS bật cho mọi table mới
5. Audit log mọi action quan trọng (create/update TK NH) — rule 11
6. Verify VietQR lib không có CVE — `pnpm audit`

---

## ✅ TỰ VERIFY TRƯỚC COMMIT

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/api 2>&1 | tail -5     # PASS
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5     # PASS
pnpm --filter web build 2>&1 | tail -10          # PASS
git status --short                                # đúng files
```

---

## 📤 OUTPUT — Báo Opus qua TASK_LOG

Tạo `orchestrator-ceo/ceos/c2-integration/TASK-LOG-20260522.md`:

```markdown
## [C2 → OPUS] [KẾT_QUẢ] [ID: C2-W2.8-A-22052026]
- Việc A: BE branch_bank_accounts + FE Payment modal QR
- Migration: 0230 (em đã reserve)
- Files NEW: ... Files MODIFIED: ...
- Commit hash: <hash> branch n8n/005...
- Push origin: ✅
- TSC + build: PASS

## [C2 → OPUS] [KẾT_QUẢ] [ID: C2-W2.8-E-ADR-22052026]
- Việc E: ADR docs/adr/<NN>-shipping-integration-provider.md
- Đã so sánh GHN/GHTK/J&T/ViettelPost
- Đề xuất: ...
- Commit hash: <hash> branch n8n/005...
- Chờ Letri quyết phương án.
```

C2 TỰ QUYẾT dispatch worker. Đụng BLOCK → tạo `ESCALATION-C2-W2.8-<lý do>.md`.

---

## 🔗 Cross-ref
- Branches schema: `claude/pos-system/apps/api/src/database/schema/branches.ts`
- Media library: `apps/api/src/modules/media-library/` (nếu cần upload QR image)
- Rule 01 A10 SSRF: `.claude/rules/01-security.md`
- Memory rule c2 mẫu mực: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/project_c2_test_pattern_mau_muc.md`

— Opus, 22/5/2026 14:50
