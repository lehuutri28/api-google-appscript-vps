# ADR-0002: Lựa chọn chế độ kế toán giữa TT 133, TT 200, TT 99

> Created: 2026-04-26 | Updated: 2026-04-26 | Author: Lê Hữu Trí | Status: Accepted

## Bối cảnh

Việt Nam có **3 chế độ kế toán** doanh nghiệp đang/đã áp dụng:

| Chế độ | Hiệu lực | Đối tượng |
|---|---|---|
| **TT 133/2016/TT-BTC** | 01/01/2017 → **còn hiệu lực** | DN nhỏ và vừa (SME) |
| **TT 200/2014/TT-BTC** | 01/01/2015 → **hết hiệu lực 31/12/2025** | Mọi DN (legacy) |
| **TT 99/2025/TT-BTC** | **01/01/2026 → hiện tại** | Mọi DN (thay TT 200) |

WECHA ERP cần:
1. Quyết định DN dùng chế độ nào hiện tại
2. Code/schema phải hỗ trợ cả 3 vì:
   - Legacy data trước 2026 (TT 200)
   - SME có thể chọn TT 133
   - DN lớn / IPO-track dùng TT 99

## Quyết định

### Cho CÔNG TY TNHH VUA AN TOÀN (chủ thương hiệu WECHA)

**Default chế độ áp dụng: TT 99/2025** vì:
- Forward-looking (IFRS-aligned)
- Sẵn sàng cho franchise scale + IPO tương lai
- Khớp với multi-segment business (SX nguyên liệu, máy móc, LMS, franchise)

### Cho franchise partners (sub-tenants)

**Cho phép tự chọn TT 133 hoặc TT 99** dựa trên ngưỡng SME:
- Nếu partner là SME → mặc định TT 133 (đơn giản hơn)
- Nếu partner vượt ngưỡng → bắt buộc TT 99

### Schema

**MULTI-REGIME từ đầu** — table `tenant_accounting_config` có column `current_regime` enum:
- `tt133_sme`
- `tt200_legacy` (chỉ cho legacy data, không write mới)
- `tt99_large`

Account chart có column `applicable_regimes jsonb` để mark TK áp dụng cho chế độ nào.

## Điều kiện áp dụng — Decision matrix

### Điều kiện áp dụng TT 133 (DN nhỏ và vừa)

DN **được quyền chọn** TT 133 nếu THOẢ TẤT CẢ:

| Tiêu chí | DN siêu nhỏ | DN nhỏ | DN vừa |
|---|---|---|---|
| **CN, NL, TS, XD** | LĐ ≤10 + (DT ≤3 tỷ HOẶC vốn ≤3 tỷ) | LĐ ≤100 + (DT ≤50 tỷ HOẶC vốn ≤20 tỷ) | LĐ ≤200 + (DT ≤200 tỷ HOẶC vốn ≤100 tỷ) |
| **TM, DV** | LĐ ≤10 + (DT ≤10 tỷ HOẶC vốn ≤3 tỷ) | LĐ ≤50 + (DT ≤100 tỷ HOẶC vốn ≤50 tỷ) | LĐ ≤100 + (DT ≤300 tỷ HOẶC vốn ≤100 tỷ) |

VÀ KHÔNG thuộc nhóm sau:
- ❌ DN Nhà nước
- ❌ DN do Nhà nước sở hữu > 50% vốn điều lệ
- ❌ Công ty đại chúng (theo Luật Chứng khoán)
- ❌ Hợp tác xã, liên hiệp HTX
- ❌ DN đặc thù: điện lực, dầu khí, bảo hiểm, chứng khoán

**Lưu ý:** SME có quyền **tự nguyện chọn TT 99** thay vì TT 133, nhưng phải thông báo cơ quan thuế và áp dụng nhất quán năm tài chính.

### Điều kiện BẮT BUỘC dùng TT 99 (không được chọn TT 133)

DN **bắt buộc** TT 99 nếu THUỘC 1 trong các nhóm:

1. **DN lớn** — vượt ngưỡng SME ở trên
2. **DN Nhà nước** hoặc DN do Nhà nước sở hữu > 50% vốn
3. **Công ty đại chúng** (đã hoặc sẽ IPO)
4. **DN đặc thù** chưa có chế độ kế toán riêng (điện lực, dầu khí, bảo hiểm, chứng khoán nếu chưa có TT đặc thù)
5. **HTX, liên hiệp HTX** (theo Luật HTX)
6. **DN nước ngoài** hoạt động tại VN (theo Luật Đầu tư)

### Điều kiện áp dụng TT 200 (LEGACY)

**KHÔNG còn áp dụng** từ 01/01/2026.

Chỉ dùng TT 200 trong các trường hợp:
- ✅ Đọc/audit BCTC năm 2025 trở về trước
- ✅ Migrate dữ liệu legacy sang TT 99
- ❌ KHÔNG được tạo entry mới theo TT 200

### Decision tree cho WECHA franchise partners

```
Franchise partner mới onboard
│
├── Là DN Nhà nước / Công ty đại chúng / HTX?
│   └── YES → BẮT BUỘC TT 99
│
├── Vượt ngưỡng SME?
│   ├── YES → BẮT BUỘC TT 99
│   │
│   └── NO (vẫn SME)
│       │
│       ├── Có kế hoạch IPO/audit Big4 trong 3 năm tới?
│       │   ├── YES → KHUYẾN NGHỊ TT 99
│       │   └── NO → TT 133 (default, đơn giản)
│       │
│       └── Đặc thù ngành (điện lực, dầu khí, bảo hiểm)?
│           └── YES → BẮT BUỘC TT 99 (hoặc chế độ đặc thù riêng)
```

## Lý do

### Tại sao default TT 99 cho VUA AN TOÀN?

1. **Multi-segment business** — 4 mảng (SX, máy móc, LMS, franchise) cần báo cáo phức tạp → TT 99 IFRS 15 phù hợp hơn
2. **Franchise model** — cần báo cáo doanh thu chuẩn quốc tế cho partner reporting
3. **Forward-looking** — TT 200 đã chết, TT 133 có thể chật khi DN scale lên
4. **Schema migration cost cao** — chọn đúng từ đầu tránh refactor sau

### Tại sao cho phép TT 133 cho franchise partners?

1. **Đa số franchise partners là SME** — đỡ overhead kế toán
2. **Tôn trọng quyền chọn của partner** (theo TT 133)
3. **WECHA ERP serve được cả ecosystem** — cả parent (TT 99) lẫn small partners (TT 133)

### Tại sao schema phải multi-regime?

1. **Legacy data**: BCTC 2015-2025 theo TT 200 phải đọc lại được
2. **Tenant đa dạng**: parent dùng TT 99, partner dùng TT 133
3. **Tránh refactor**: nếu sau này có TT mới (vd: TT 200X thay TT 99) → chỉ thêm enum value

## Hệ quả

### Tích cực
- Tuân thủ pháp lý cho cả 3 chế độ
- Hỗ trợ multi-tenant với chế độ khác nhau
- Sẵn sàng audit Big4 / IPO khi cần
- Migration TT 133 ↔ TT 99 dễ (đã có script)

### Tiêu cực
- Schema phức tạp hơn (3x logic trong reporting)
- Test cases nhiều hơn (test cả 3 chế độ)
- Đào tạo team kế toán phải hiểu cả 3
- Risk dev hard-code regime → bug cross-tenant

### Trung tính
- MISA đã support cả TT 133 + TT 99 (verify trước khi tích hợp)
- Bên thứ ba (auditor, tax advisor) đa số đã quen cả 3

## Alternatives

### Option A: Chỉ support TT 99 (single regime)
- **Pros:** Đơn giản, code clean
- **Cons:** Không serve được franchise partners là SME (họ muốn TT 133), legacy data đọc khó
- **Reject:** Mất market franchise SME

### Option B: Chỉ support TT 133
- **Pros:** SME-friendly
- **Cons:** Khi VUA AN TOÀN scale lên → phải refactor toàn bộ
- **Reject:** Ngược chiều với strategy mở rộng

### Option C: Support TT 200 cho mới (sai luật)
- **Reject:** TT 200 đã hết hiệu lực, vi phạm pháp luật

### Option D: Multi-regime (chosen)
- **Pros:** Linh hoạt, future-proof, serve cả ecosystem
- **Cons:** Code phức tạp hơn 30-40%
- **Accept:** Cost xứng đáng với benefit

## Action items

### Đã làm
- [x] Schema `tenant_accounting_config` với enum `accounting_regime`
- [x] Schema `accounts` với column `applicable_regimes jsonb`
- [x] Skill `accounting-tt99` chi tiết
- [x] Document compliance cho cả 3 chế độ:
  - [x] `docs/compliance/tt133-2016-accounting-sme.md`
  - [x] `docs/compliance/tt200-2014-accounting-legacy.md`
  - [x] `docs/compliance/tt99-2025-accounting.md`
  - [x] `docs/compliance/accounting-regimes-comparison.md`

### Cần làm
- [ ] **Đánh giá VUA AN TOÀN**: SME hay không?
  - Lao động hiện tại: ?
  - Doanh thu 2025: ?
  - Vốn điều lệ: ?
  - → Quyết định cuối cùng giữa TT 133 và TT 99
- [ ] Seed chart of accounts với multi-regime tagging (~150 TK với `applicable_regimes`)
- [ ] Migration script TT 200 → TT 99 (có sẵn trong `tt200-2014-accounting-legacy.md`)
- [ ] Migration script TT 133 ↔ TT 99 (có sẵn trong `tt133-2016-accounting-sme.md`)
- [ ] Update report templates cho cả 3:
  - TT 99: Báo cáo tình hình tài chính + Báo cáo kết quả HĐ toàn diện
  - TT 133: Báo cáo tình hình tài chính + Báo cáo kết quả HĐKD
  - TT 200: Bảng cân đối kế toán + Báo cáo kết quả HĐKD (legacy view-only)
- [ ] Đào tạo team kế toán về cả 3 chế độ
- [ ] Verify MISA support cho cả TT 133 + TT 99
- [ ] Service `AccountingRegimeService` để abstract regime-specific logic

## Tham khảo

- TT 133/2016/TT-BTC - Chế độ kế toán DN nhỏ và vừa
- TT 200/2014/TT-BTC - Chế độ kế toán DN (hết hiệu lực 2026)
- TT 99/2025/TT-BTC - Chế độ kế toán DN (thay TT 200 từ 2026)
- NĐ 80/2021/NĐ-CP - Tiêu chí xác định DN nhỏ và vừa
- Luật Hỗ trợ DN nhỏ và vừa 2017
- Luật Kế toán 2015

---

## Lịch sử thay đổi ADR

| Date | Author | Change |
|---|---|---|
| 2026-04-26 | Lê Hữu Trí | Initial — chỉ TT 99 vs TT 200 |
| 2026-04-26 | Lê Hữu Trí | **Update**: bổ sung TT 133, multi-regime decision matrix, điều kiện áp dụng từng chế độ |

---

**END ADR-0002**
