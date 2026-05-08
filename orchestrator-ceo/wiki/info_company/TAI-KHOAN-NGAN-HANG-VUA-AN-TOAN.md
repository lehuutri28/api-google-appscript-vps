# TÀI KHOẢN NGÂN HÀNG — CÔNG TY TNHH VUA AN TOÀN

**Source**: Letri cấp 4 ảnh QR VietQR ngày 2026-05-05
**Pháp nhân**: CÔNG TY TNHH VUA AN TOÀN — Trường dạy pha chế mở quán Passion Link
**MST**: 0313334177
**GĐ**: Lê Hữu Trí
**Ghi chú**: 4 TK đều mang tên `CONG TY TNHH VUA AN TOAN` (1 pháp nhân, 4 TK ở 4 ngân hàng khác nhau, mở tại HCM nhưng dùng cho 4 chi nhánh)

---

## Map 4 STK theo chi nhánh sử dụng

| Chi nhánh | Ngân hàng | STK | CN/PGD ngân hàng |
|-----------|-----------|-----|------------------|
| **TP.HCM** | Vietcombank | `0251002720872` | VCB Bình Tây - PGD Bảy Hiền |
| **Hà Nội** | BIDV | `8606117888` | BIDV - CN Tân Bình |
| **Cần Thơ** | Vietcombank | `1152189999` | VCB Bắc Sài Gòn - PGD Nam Hóc Môn |
| **Đà Nẵng** | VietinBank | `111609447777` | VietinBank CN Bắc Sài Gòn - PGD Thuận Hưng |

---

## VietQR API code mapping

```js
const PHACHE_BRANCHES = [
  // HCM
  { bank: 'VCB',  acc: '0251002720872',  bankName: 'Vietcombank',
    accBranch: 'VCB Bình Tây - PGD Bảy Hiền',
    accName: 'CONG TY TNHH VUA AN TOAN' },
  // HÀ NỘI
  { bank: 'BIDV', acc: '8606117888',     bankName: 'BIDV',
    accBranch: 'BIDV - CN Tân Bình',
    accName: 'CONG TY TNHH VUA AN TOAN' },
  // CẦN THƠ
  { bank: 'VCB',  acc: '1152189999',     bankName: 'Vietcombank',
    accBranch: 'VCB Bắc Sài Gòn - PGD Nam Hóc Môn',
    accName: 'CONG TY TNHH VUA AN TOAN' },
  // ĐÀ NẴNG
  { bank: 'ICB',  acc: '111609447777',   bankName: 'VietinBank',
    accBranch: 'VietinBank CN Bắc Sài Gòn - PGD Thuận Hưng',
    accName: 'CONG TY TNHH VUA AN TOAN' }
];
```

URL VietQR pattern: `https://img.vietqr.io/image/{BANK_CODE}-{ACC}-compact.png?amount=500000&addInfo={PHONE}+COC+{TEN_KHOA}`

### VietQR bank codes (chuẩn Napas247 — KHÔNG phải tên ngân hàng riêng!)
| Code | Ngân hàng đầy đủ | Note |
|------|------------------|------|
| `VCB` | Vietcombank | |
| `BIDV` | BIDV | |
| **`ICB`** | **VietinBank** | ICB = "Industrial and Commercial Bank" — tên cũ của VietinBank, vẫn là code chính thức Napas247 |
| `MB` | MBBank | |
| `TCB` | Techcombank | |
| `ACB` | ACB | |
| `VPB` | VPBank | |
| `STB` | Sacombank | |
| `VBA` | Agribank | |
| `TPB` | TPBank | |

⚠️ **ICB không phải ngân hàng riêng** — đây là mã VietQR API dành cho VietinBank. Khi customer quét QR, app ngân hàng hiển thị tên đầy đủ "VietinBank — Ngân hàng TMCP Công Thương Việt Nam".

---

## File đã wire 4 STK thật

- `/Users/letri/Projects/erp-project/claude/phache-website/integration/ui/mockup/v7-strategic-hybrid.html` (array `PHACHE_BRANCHES` trong block JS — search `const PHACHE_BRANCHES`)

---

## Lưu ý vận hành

- 4 STK đều đã có VietQR (Napas 247) — quét QR điền sẵn `500.000₫` + nội dung `COC500K_<phone khách>` → khách 1-tap chuyển khoản
- Khi cập nhật STK mới: chỉnh trong file `v7-strategic-hybrid.html` (line ~3170-3180) và update file MD này
- Khi thêm/đóng chi nhánh: đồng bộ array trong v7 + footer + section "4 chi nhánh"

---

— Last updated: 2026-05-05 by Opus CEO orchestrator
