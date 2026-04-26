# So sánh 3 chế độ kế toán: TT 133 vs TT 200 vs TT 99

> Cheatsheet đầy đủ — quyết định nhanh DN dùng chế độ nào

---

## Tổng quan 3 chế độ

| | TT 133/2016 | TT 200/2014 | TT 99/2025 |
|---|---|---|---|
| **Hiệu lực** | 01/01/2017 → nay | 01/01/2015 → **31/12/2025** | **01/01/2026** → nay |
| **Đối tượng** | DN nhỏ và vừa (SME) | Mọi DN (legacy) | Mọi DN (replace TT 200) |
| **Trạng thái** | ✅ Còn hiệu lực | ❌ Hết hiệu lực 01/01/2026 | ✅ Đang áp dụng |
| **Bắt buộc** | SME có thể chọn | DN lớn (đến hết 2025) | DN lớn từ 2026 |
| **Số TK cấp 1** | ~50 | ~76 | 71 |
| **Phù hợp WECHA?** | Nếu vẫn SME | KHÔNG (đã hết hiệu lực) | Nếu vượt SME |

---

## Decision tree cho WECHA

```
DN VUA AN TOÀN có vượt ngưỡng SME không?
│
├── KHÔNG (vẫn SME)
│   └── Có muốn nâng cấp chuẩn cao hơn (IFRS, audit Big4)?
│       ├── KHÔNG → TT 133 (đơn giản)
│       └── CÓ → TT 99 (chọn cao hơn)
│
└── CÓ (vượt ngưỡng)
    └── BẮT BUỘC TT 99 (TT 200 đã hết hiệu lực)
```

### Ngưỡng SME (NĐ 80/2021)

| | DN siêu nhỏ | DN nhỏ | DN vừa |
|---|---|---|---|
| **CN, NL, TS, XD** | LĐ ≤10 + DT ≤3 tỷ/vốn ≤3 tỷ | LĐ ≤100 + DT ≤50 tỷ/vốn ≤20 tỷ | LĐ ≤200 + DT ≤200 tỷ/vốn ≤100 tỷ |
| **TM, DV** | LĐ ≤10 + DT ≤10 tỷ/vốn ≤3 tỷ | LĐ ≤50 + DT ≤100 tỷ/vốn ≤50 tỷ | LĐ ≤100 + DT ≤300 tỷ/vốn ≤100 tỷ |

---

## So sánh chi tiết

### A. Tên báo cáo tài chính

| Báo cáo | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| Tài sản & nguồn vốn | Báo cáo tình hình tài chính | Bảng cân đối kế toán | Báo cáo tình hình tài chính |
| Lãi/lỗ | Báo cáo kết quả HĐKD | Báo cáo kết quả HĐKD | **Báo cáo kết quả HĐ TOÀN DIỆN** |
| Lưu chuyển tiền | (khuyến khích) | Bắt buộc | Bắt buộc |
| Thuyết minh | Thuyết minh BCTC | Bản thuyết minh BCTC | Thuyết minh BCTC |
| OCI (Comprehensive Income) | KHÔNG | KHÔNG | **CÓ** |

### B. Tài khoản đặc biệt

| TK | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| **111 Tiền mặt** | 1111, 1112 | 1111, 1112, 1113 (vàng) | 1111, 1112, 1113 (vàng) |
| **112 TGNH** | "Tiền gửi ngân hàng" | "Tiền gửi ngân hàng" | "**Tiền gửi không kỳ hạn**" (đổi tên) |
| **161 Chi sự nghiệp** | KHÔNG có | CÓ | **LOẠI BỎ** |
| **215 Tài sản sinh học** | KHÔNG có | KHÔNG có | **MỚI** (cây trồng, vật nuôi) |
| **244 Cầm cố ký quỹ DH** | (dùng 1386) | CÓ | CÓ |
| **332 Phải trả cổ tức** | KHÔNG | KHÔNG (ghép 338) | **MỚI** |
| **334 Phải trả NLĐ** | CÓ | CÓ | CÓ |
| **3385 BHTN** | **CÓ** | KHÔNG (= 3386 BHTN ở TT 200) | KHÔNG (= 3386) |
| **3386** | **Nhận ký quỹ** (≠ TT 200) | BHTN | BHTN |
| **344 Nhận ký quỹ DH** | (dùng 3386) | CÓ | CÓ |
| **461 Nguồn KP sự nghiệp** | KHÔNG | CÓ | **LOẠI BỎ** |
| **466 KP đã hình thành TSCĐ** | KHÔNG | CÓ | **LOẠI BỎ** |
| **611 Mua hàng** | CÓ (kiểm kê định kỳ) | CÓ (kiểm kê định kỳ) | **LOẠI BỎ** |
| **631 Giá thành SX** | CÓ (kiểm kê định kỳ) | CÓ (kiểm kê định kỳ) | **LOẠI BỎ** |
| **641+642 CP bán hàng + QLDN** | **GỘP thành 642** | TÁCH 641 + 642 | TÁCH 641 + 642 |
| **8213 Top-up tax (BEPS)** | KHÔNG | KHÔNG | **MỚI** |

### C. Ghi nhận doanh thu

| | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| **Nguyên tắc** | Đơn giản, gần xuất hoá đơn | Theo VAS 14 | **Theo IFRS 15** (chuyển giao quyền kiểm soát) |
| **Contract Asset** | KHÔNG | Hạn chế | **CÓ rõ ràng** (TK 1388 hoặc tương tự) |
| **Contract Liability** | KHÔNG | Hạn chế (3387 doanh thu chưa thực hiện) | **CÓ rõ ràng** (3387 mở rộng) |
| **Doanh thu trả góp** | Đơn giản | Có hướng dẫn | Theo IFRS 15 với present value |
| **Doanh thu khoá học LMS trả trước** | Ghi vào 3387 → chuyển 511 khi xuất hoá đơn | Ghi 3387 → chuyển khi cung cấp DV | Ghi **Contract Liability** → chuyển khi performance obligation completed |

### D. Tính linh hoạt

| | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| Mở thêm TK cấp 2, 3 | Không cần xin BTC | Không cần xin BTC | Không cần xin BTC |
| Sửa TK cấp 1, 2 | **Cần BTC chấp thuận** | **Cần BTC chấp thuận** | **Tự thiết kế chi tiết** (linh hoạt nhất) |
| Tự thiết kế chứng từ | Có | Có | Có |
| Tự thiết kế sổ sách | Có | Có | Có |

### E. Audit & Retention

| | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| Sổ kế toán chi tiết | 10 năm | 10 năm | 10 năm |
| Sổ kế toán tổng hợp | 10 năm | 10 năm | 10 năm |
| Báo cáo tài chính | Vĩnh viễn | Vĩnh viễn | Vĩnh viễn |
| Chứng từ kế toán | 10 năm | 10 năm | 10 năm |
| Hoá đơn | 10 năm | 10 năm | 10 năm |

### F. IFRS Alignment

| | TT 133 | TT 200 | TT 99 |
|---|---|---|---|
| IFRS 15 (Doanh thu) | Hạn chế | Hạn chế | **CÓ** |
| IAS 41 (Tài sản sinh học) | KHÔNG | KHÔNG | **CÓ (TK 215)** |
| IFRS 16 (Thuê tài chính) | Áp dụng VAS 06 đơn giản | VAS 06 | Aligned IFRS 16 |
| OECD BEPS Pillar 2 | KHÔNG | KHÔNG | **CÓ (TK 8213)** |
| Comprehensive Income (OCI) | KHÔNG | KHÔNG | **CÓ** |

---

## Khi nào chuyển chế độ?

### TT 133 → TT 99 (upgrade)
- Vượt ngưỡng SME
- IPO / kêu gọi vốn nước ngoài
- Cần audit Big4
- Mảng kinh doanh phức tạp (multi-segment)

### TT 200 → TT 99 (bắt buộc 2026)
- 100% DN đang dùng TT 200 → BẮT BUỘC chuyển
- Hoàn tất trước **01/01/2026**

### TT 99 → TT 133 (downgrade)
- Hiếm gặp, nhưng có thể nếu DN thu hẹp về SME
- Phải đảm bảo lại đủ điều kiện SME
- Thông báo cơ quan thuế

---

## Schema design hỗ trợ 3 chế độ

```typescript
// Enum (sử dụng pgEnum để type-safe)
export const accountingRegime = pgEnum('accounting_regime', [
  'tt133_sme',
  'tt200_legacy',  // Chỉ cho legacy data trước 2026
  'tt99_large',
]);

// Per-tenant config
export const tenantAccountingConfig = pgTable('tenant_accounting_config', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull().unique(),
  
  current_regime: accountingRegime('current_regime').notNull(),
  applied_from: date('applied_from').notNull(),
  
  // History của các lần đổi chế độ
  regime_history: jsonb('regime_history').notNull().default('[]'),
  // [{ from: 'tt133_sme', to: 'tt99_large', changed_at: '2027-01-01', reason: '...' }]
  
  // SME tracking (nếu đang TT 133)
  sme_qualification_check: jsonb('sme_qualification_check'),
  // { last_checked: '2026-01-15', criteria_met: true, employees: 45, revenue: '85B', notes: '...' }
  
  // Tax authority compliance
  tax_authority_notified_at: timestamp('tax_authority_notified_at', { withTimezone: true }),
  notification_doc_url: text('notification_doc_url'),
  
  ...auditFields,
});

// Account chart với multi-regime support
export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  code: text('code').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  
  // Quan trọng: TK này áp dụng cho chế độ nào
  applicable_regimes: jsonb('applicable_regimes').notNull(),
  // ['tt133_sme', 'tt99_large']  -- chung cho 2 chế độ
  // ['tt99_large']                -- chỉ TT 99
  // ['tt133_sme']                 -- chỉ TT 133
  
  // Reference
  tt_reference: text('tt_reference'),  // 'TT 99 Điều X' hoặc 'TT 133 Điều Y'
  
  // Cross-mapping cho migration
  equivalent_in_tt133: text('equivalent_in_tt133'),
  equivalent_in_tt99: text('equivalent_in_tt99'),
  equivalent_in_tt200: text('equivalent_in_tt200'),
  
  ...auditFields,
}, (t) => ({
  uniqCode: uniqueIndex('accounts_tenant_code_unique').on(t.tenant_id, t.code),
}));

// Service: Get applicable accounts cho tenant hiện tại
async getActiveAccounts(tenantId: string) {
  const config = await this.getConfig(tenantId);
  
  return this.db.query.accounts.findMany({
    where: and(
      eq(accounts.tenant_id, tenantId),
      sql`${accounts.applicable_regimes} @> ${JSON.stringify([config.current_regime])}::jsonb`,
      eq(accounts.is_active, true),
    ),
    orderBy: asc(accounts.code),
  });
}
```

---

## Seed data sample

```typescript
// Seed accounts với multi-regime
const seedAccounts = [
  // Universal accounts (cả 3 chế độ)
  { code: '111', name: 'Tiền mặt', applicable_regimes: ['tt133_sme', 'tt200_legacy', 'tt99_large'] },
  { code: '112', name: 'Tiền gửi ngân hàng', applicable_regimes: ['tt133_sme', 'tt200_legacy'] },
  { code: '112', name: 'Tiền gửi không kỳ hạn', applicable_regimes: ['tt99_large'] },  // Đổi tên
  { code: '131', name: 'Phải thu khách hàng', applicable_regimes: ['tt133_sme', 'tt200_legacy', 'tt99_large'] },
  
  // Chỉ TT 133
  { code: '1386', name: 'Cầm cố, ký quỹ ngắn hạn', applicable_regimes: ['tt133_sme'], equivalent_in_tt99: '244', equivalent_in_tt200: '244' },
  { code: '3385', name: 'Bảo hiểm thất nghiệp', applicable_regimes: ['tt133_sme'], equivalent_in_tt99: '3386', equivalent_in_tt200: '3386' },
  { code: '3386', name: 'Nhận ký quỹ, ký cược', applicable_regimes: ['tt133_sme'], equivalent_in_tt99: '344', equivalent_in_tt200: '344' },
  { code: '611', name: 'Mua hàng', applicable_regimes: ['tt133_sme', 'tt200_legacy'] },
  { code: '631', name: 'Giá thành sản xuất', applicable_regimes: ['tt133_sme', 'tt200_legacy'] },
  { code: '642', name: 'Chi phí quản lý kinh doanh', applicable_regimes: ['tt133_sme'] },
  
  // Chỉ TT 200/99
  { code: '244', name: 'Cầm cố, ký quỹ dài hạn', applicable_regimes: ['tt200_legacy', 'tt99_large'] },
  { code: '344', name: 'Nhận ký quỹ, ký cược dài hạn', applicable_regimes: ['tt200_legacy', 'tt99_large'] },
  { code: '641', name: 'Chi phí bán hàng', applicable_regimes: ['tt200_legacy', 'tt99_large'] },
  { code: '642', name: 'Chi phí quản lý DN', applicable_regimes: ['tt200_legacy', 'tt99_large'] },
  
  // Chỉ TT 99 (mới)
  { code: '215', name: 'Tài sản sinh học', applicable_regimes: ['tt99_large'] },
  { code: '332', name: 'Phải trả cổ tức, lợi nhuận', applicable_regimes: ['tt99_large'] },
  { code: '8213', name: 'Chi phí thuế TNDN tối thiểu toàn cầu (BEPS)', applicable_regimes: ['tt99_large'] },
];
```

---

## Migration matrix tóm tắt

| Từ → Đến | Mức độ phức tạp | Khi nào |
|---|---|---|
| TT 133 → TT 99 | Trung bình | Vượt ngưỡng SME, IPO, audit Big4 |
| TT 200 → TT 99 | **Cao** (bắt buộc 2026) | TẤT CẢ DN dùng TT 200 |
| TT 99 → TT 133 | Trung bình | Hiếm — DN thu hẹp về SME |
| TT 200 → TT 133 | Cao | Hiếm — DN thu hẹp về SME (cũng phải qua TT 99 nếu sau 2026) |
| TT 133 → TT 200 | Trung bình | Tăng quy mô (legacy, đã không còn áp dụng từ 2026) |

---

## Khuyến nghị cho WECHA

### Hiện tại (Q2 2026)
1. **Đánh giá ngưỡng SME** — Trí có biết chính xác con số không?
   - Lao động hiện tại?
   - Doanh thu 2025?
   - Vốn điều lệ?
   
2. **Quyết định**:
   - Nếu **vẫn SME** + đơn giản → **TT 133**
   - Nếu **vẫn SME** + có kế hoạch IPO/audit Big4 → **TT 99**
   - Nếu **vượt SME** → **TT 99 (bắt buộc)**

### Code-wise (bất kể chọn gì)
- Schema **PHẢI hỗ trợ multi-regime** từ đầu (đỡ refactor sau)
- Default: **TT 99** (forward-looking, IFRS-aligned)
- Migration script TT 133 ↔ TT 99 sẵn sàng

---

## Tham khảo

- **TT 133/2016/TT-BTC** — Bộ Tài chính (DN nhỏ và vừa)
- **TT 200/2014/TT-BTC** — Bộ Tài chính (mọi DN, hết hiệu lực 2026)
- **TT 99/2025/TT-BTC** — Bộ Tài chính (thay TT 200, hiệu lực 2026)
- **NĐ 80/2021/NĐ-CP** — Tiêu chí xác định DN nhỏ và vừa
- **Luật Hỗ trợ DNVV 2017** — Quốc hội

---

**END Comparison Doc**
