# Compliance: PCI DSS — Scope Reduction Strategy

> Áp dụng: WECHA ERP có nhận thanh toán thẻ qua VNPay/MoMo

---

## 1. PCI DSS là gì?

**Payment Card Industry Data Security Standard** v4.0 — chuẩn bảo mật cho mọi tổ chức xử lý thẻ tín dụng/ghi nợ (Visa, Mastercard, JCB, Amex).

12 yêu cầu chính chia 6 nhóm:
1. Build & maintain secure network
2. Protect cardholder data
3. Maintain vulnerability management program
4. Implement strong access control
5. Regularly monitor & test networks
6. Maintain information security policy

---

## 2. Các mức compliance (Merchant levels)

| Level | Tiêu chí | Audit |
|---|---|---|
| Level 1 | > 6M giao dịch/năm | On-site audit + ASV scan + SAQ-D |
| Level 2 | 1-6M giao dịch | SAQ + ASV scan |
| Level 3 | 20K-1M giao dịch e-commerce | SAQ + ASV scan |
| Level 4 | < 20K giao dịch | SAQ tự đánh giá |

WECHA: **Level 4** (estimate < 20K thẻ/năm vì đa phần khách trả tiền mặt + chuyển khoản trực tiếp).

---

## 3. Chiến lược của WECHA: SCOPE REDUCTION

**Nguyên tắc cốt lõi:** WECHA **KHÔNG TỰ XỬ LÝ thẻ** → outsource cho VNPay/MoMo → giảm PCI scope tối đa.

### Cụ thể:
- Frontend redirect/iframe **VNPay/MoMo** để user nhập thẻ
- Card data **KHÔNG ĐI QUA** server WECHA
- WECHA chỉ nhận: `transaction_id`, `status`, `amount`, `masked_card` (4 số cuối)
- Refund: gọi API VNPay/MoMo, **không tự xử lý card**

### Kết quả scope:
- WECHA chỉ cần làm **SAQ A** (Self-Assessment Questionnaire A) — đơn giản nhất
- KHÔNG cần ASV scan định kỳ
- KHÔNG cần penetration test PCI scope (vẫn nên có cho security chung)

---

## 4. SAQ A — Yêu cầu cụ thể cho WECHA

SAQ A áp dụng khi:
- Outsource HOÀN TOÀN cho PCI-compliant third party
- Không xử lý/lưu trữ/transmit CHD (Cardholder Data) trên hệ thống của mình
- Không xử lý CNP (Card Not Present)

### 22 control questions (tóm tắt):

#### Yêu cầu 2 (config defaults)
- [ ] 2.1 Vendor default password phải đổi (DB, admin, ...)
- [ ] 2.2 Disable unnecessary services

#### Yêu cầu 8 (access control)
- [ ] 8.1 Mọi user có ID riêng
- [ ] 8.2 MFA cho admin access
- [ ] 8.3 Strong password policy

#### Yêu cầu 9 (physical access)
- [ ] 9.5 Physical access đến server room hạn chế

#### Yêu cầu 12 (policies)
- [ ] 12.1 Có policy bảo mật doc
- [ ] 12.6 Annual security awareness training
- [ ] 12.8 Vendor list + contracts (VNPay, MoMo)
- [ ] 12.10 Incident response plan

---

## 5. Code rules để giữ scope reduction

### CẤM TUYỆT ĐỐI

```typescript
// ❌ KHÔNG BAO GIỜ store full card number
export const payments = pgTable('payments', {
  // ❌❌❌ NEVER:
  // card_number: text('card_number'),
  // cvv: text('cvv'),
  // expiry: text('expiry'),
  
  // ✅ CHỈ được lưu:
  masked_card: text('masked_card'),         // VD: '**** **** **** 1234'
  card_brand: text('card_brand'),           // 'visa', 'mastercard', 'jcb'
  gateway_transaction_id: text('gateway_transaction_id'),
  // ...
});
```

### Pre-commit hook

Thêm vào `.claude/hooks/pre-commit/06-block-card-data.sh`:

```bash
#!/usr/bin/env bash
# Block any code lưu card number, CVV, expiry

PATTERNS="card_number|cardnumber|card_no|pan|cvv|cvc|cvc2|cvv2|expiry_date|expiration_date"

if git diff --cached -U0 | grep -iE "^\+.*\b($PATTERNS)\b" > /dev/null; then
  echo "❌ COMMIT BLOCKED: Phát hiện code có thể lưu cardholder data"
  echo "PCI DSS scope reduction yêu cầu KHÔNG lưu card number, CVV, expiry"
  echo "Pattern detected: $PATTERNS"
  exit 1
fi

exit 0
```

### Logging

```typescript
// ❌ KHÔNG log card data
logger.info('Payment received', { card_number: req.body.card_number });

// ✅ Log masked
logger.info('Payment received', { 
  masked_card: maskCardNumber(req.body.card_number),
  amount: req.body.amount,
  // KHÔNG log cvv, expiry, full card
});
```

---

## 6. Vendor due diligence

### VNPay
- [ ] PCI DSS Level 1 cert (verify hằng năm)
- [ ] DPA / hợp đồng có security clause
- [ ] Incident notification SLA: < 24h

### MoMo
- [ ] PCI DSS Level 1 cert
- [ ] DPA
- [ ] Incident SLA

**Action**: lưu cert PDF trong R2 bucket `wecha-compliance/vendor-certs/` + review hằng năm.

---

## 7. Network segmentation

Mặc dù SAQ A không bắt buộc, WECHA vẫn nên:
- Payment-related code (services, controllers) chạy trên **cùng VPS với rest of app** (không tách)
- Network ingress/egress qua Cloudflare WAF
- Database **không expose public** (chỉ accept connection từ app server qua private network)
- Admin access qua VPN + bastion host

---

## 8. Logging & Monitoring (Yêu cầu 10)

### Required logs
| Event | Log |
|---|---|
| Payment attempt | gateway, amount, masked_card, user_id, timestamp, IP |
| Payment success | + transaction_id |
| Payment failure | + error code |
| Refund | + reason |
| Admin action on payment | who, what, when |

### Retention: 1 năm tối thiểu (PCI DSS), 7 năm cho audit (TT 99)

---

## 9. Annual checklist

### Tháng 1
- [ ] Renew PCI cert vendor (lấy mới từ VNPay/MoMo)
- [ ] Self-assessment SAQ A
- [ ] Submit AOC (Attestation of Compliance) lên acquirer (NH thanh toán)

### Tháng 3
- [ ] Quarterly review: code scan card data leak
- [ ] DR drill payment flow

### Hằng tháng
- [ ] Review payment logs cho anomaly
- [ ] Verify masking đang work

### Hằng tuần
- [ ] Monitor payment success rate
- [ ] Alert nếu fraud rate > threshold

---

## 10. Khi nào cần upgrade scope?

Move từ SAQ A sang SAQ A-EP, B, C, D nếu:
- Lưu card data on-server (DON'T DO THIS)
- Tự host payment form (iframe vẫn OK, nhưng full custom form thì không)
- Process refund bằng cách re-charge thay vì gọi gateway API

WECHA cam kết **giữ SAQ A scope** trong toàn bộ wave 1-4.

---

## 11. Action items

- [x] Document strategy (file này)
- [ ] Pre-commit hook block card data patterns
- [ ] Code review checklist có item PCI
- [ ] Vendor cert tracking (R2 bucket)
- [ ] Annual SAQ A submission
- [ ] Quarterly internal scan
- [ ] Training dev về PCI scope

---

## Tham khảo
- PCI DSS v4.0 Quick Reference Guide
- SAQ A Validation Tool: https://www.pcisecuritystandards.org
