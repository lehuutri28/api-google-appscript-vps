# Compliance: NĐ 13/2023/NĐ-CP — Bảo vệ dữ liệu cá nhân (PDPL VN)

> Hiệu lực: 01/07/2023 | Áp dụng cho: WECHA ERP

---

## 1. Phạm vi áp dụng

NĐ 13/2023 áp dụng cho:
- DN xử lý dữ liệu cá nhân của công dân VN
- Bao gồm DN nước ngoài thu thập data từ VN
- WECHA ERP: **TRONG PHẠM VI** vì xử lý PII của khách hàng VN (LMS students, franchise partners, POS customers)

---

## 2. Phân loại dữ liệu cá nhân

### Dữ liệu cá nhân cơ bản
- Họ tên, ngày sinh, giới tính, nơi sinh
- CCCD/CMND, hộ chiếu
- Tình trạng hôn nhân
- Thông tin liên lạc (email, SĐT, địa chỉ)
- Tài khoản ngân hàng (số TK, không bao gồm OTP/PIN)

### Dữ liệu cá nhân nhạy cảm (cần consent rõ ràng + bảo vệ cao hơn)
- Quan điểm chính trị, tôn giáo
- Sức khoẻ (bệnh án, lịch sử khám)
- Sinh trắc học (vân tay, khuôn mặt, mống mắt)
- Đặc điểm di truyền (DNA)
- Tình trạng tài chính (thu nhập chi tiết, nợ)
- Vị trí địa lý (location tracking)
- Quan hệ xã hội
- Đời sống tình dục, xu hướng giới tính
- Dữ liệu trẻ em < 16 tuổi
- Dữ liệu liên quan tội phạm

**WECHA ERP đụng tới:** PII cơ bản (đầy đủ) + nhạy cảm (CCCD cho franchise, vị trí GPS POS, biometric login)

---

## 3. 8 quyền của chủ thể dữ liệu

| # | Quyền | Mô tả | API endpoint cần có |
|---|---|---|---|
| 1 | Quyền được biết | Biết DN xử lý data gì, mục đích | `GET /api/v1/me/data-processing-info` |
| 2 | Quyền đồng ý | Consent rõ ràng trước khi process | `POST /api/v1/consent` |
| 3 | Quyền truy cập | Xem data của mình | `GET /api/v1/me/personal-data` |
| 4 | Quyền rút lại đồng ý | Withdraw consent bất kỳ lúc nào | `POST /api/v1/consent/withdraw` |
| 5 | Quyền xoá | Xoá data (right to erasure) | `DELETE /api/v1/me/personal-data` |
| 6 | Quyền hạn chế xử lý | Yêu cầu DN tạm dừng xử lý | `POST /api/v1/me/restrict-processing` |
| 7 | Quyền cung cấp | Nhận data dạng portable (export JSON/CSV) | `GET /api/v1/me/export-data` |
| 8 | Quyền phản đối | Phản đối direct marketing | `POST /api/v1/me/object-marketing` |

**SLA xử lý:** 72 giờ kể từ khi nhận yêu cầu.

---

## 4. Sự đồng ý (Consent)

### Yêu cầu consent VÔ HIỆU nếu:
- Không rõ ràng (checkbox pre-ticked)
- Không tách biệt với điều khoản khác
- Bị ép buộc (DN từ chối service nếu không đồng ý)
- Trẻ em < 16 không có sự đồng ý của bố mẹ

### Schema consent

```typescript
export const consents = pgTable('consents', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  user_id: text('user_id').notNull(),
  
  purpose: text('purpose').notNull(),
  // 'marketing', 'analytics', 'personalization', 'third_party_share',
  // 'biometric_login', 'location_tracking'
  
  legal_basis: text('legal_basis').notNull(),
  // 'consent', 'contract', 'legal_obligation', 'vital_interest', 'legitimate_interest'
  
  granted: boolean('granted').notNull(),
  granted_at: timestamp('granted_at', { withTimezone: true }),
  withdrawn_at: timestamp('withdrawn_at', { withTimezone: true }),
  
  consent_text_version: text('consent_text_version').notNull(),  // Track text version user agreed to
  consent_text_url: text('consent_text_url'),
  
  ip_address: text('ip_address'),
  user_agent: text('user_agent'),
  
  expires_at: timestamp('expires_at', { withTimezone: true }),
  
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userPurposeIdx: index('consents_user_purpose_idx').on(t.user_id, t.purpose),
}));
```

---

## 5. DPIA — Đánh giá tác động (Data Protection Impact Assessment)

**Bắt buộc DPIA** khi xử lý:
- Dữ liệu nhạy cảm với quy mô lớn (> 10,000 chủ thể)
- Vị trí GPS theo dõi liên tục
- Sinh trắc học (vân tay, khuôn mặt)
- Trẻ em < 16
- Quyết định tự động ảnh hưởng pháp lý (AI scoring, credit decision)

### Template DPIA cho WECHA

```markdown
# DPIA: [Module/Feature name]

## 1. Mô tả xử lý
- Dữ liệu thu thập: [list]
- Mục đích: [purpose]
- Cơ sở pháp lý: [consent/contract/...]
- Đối tượng: [users/customers/employees]
- Số lượng: [estimate]

## 2. Đánh giá cần thiết
- Có cần thiết để đạt mục đích không?
- Có cách ít xâm phạm hơn không?

## 3. Rủi ro
| Rủi ro | Mức độ | Mitigation |
|---|---|---|
| Data breach | High | AES-256 at rest, TLS 1.3 in transit, RLS |
| Misuse internal | Medium | RBAC, audit log, DLP |
| Third-party leak | Medium | DPA contracts, vendor audit |

## 4. Mitigation measures
- Technical: encryption, access control, anonymization
- Organizational: training, DPO oversight, retention policy

## 5. Approval
- DPO sign: ___
- Date: ___
- Review again: 12 months
```

---

## 6. Breach notification

**Bắt buộc báo cáo trong 72 giờ** kể từ khi phát hiện breach.

### Quy trình
1. **Phát hiện**: SOC alert / log analysis / user report
2. **Đánh giá** (< 4 giờ):
   - Loại data leaked
   - Số chủ thể ảnh hưởng
   - Khả năng harm
3. **Containment** (parallel):
   - Block attacker
   - Revoke credentials
   - Patch vulnerability
4. **Notify**:
   - **Bộ Công an A05** trong 72 giờ
   - **User bị ảnh hưởng** trong 30 ngày (trừ khi data đã encrypted vô hại)
5. **Document** post-mortem
6. **Improve** controls

### Template báo cáo A05
```
Kính gửi: Cục An ninh mạng và Phòng chống tội phạm sử dụng công nghệ cao (A05)

V/v: Báo cáo sự cố vi phạm dữ liệu cá nhân

1. Thông tin DN: CÔNG TY TNHH VUA AN TOÀN, MST 0313334177, Bà Điểm, TP.HCM
2. DPO: Lê Hữu Trí, 0777722777
3. Thời điểm phát hiện: [DateTime]
4. Mô tả sự cố: [...]
5. Loại data ảnh hưởng: [PII basic / sensitive]
6. Số chủ thể: [estimate]
7. Hành động đã thực hiện: [...]
8. Hành động sẽ thực hiện: [...]
```

---

## 7. Lưu trữ + xử lý

### Data residency
- WECHA ERP: lưu trên Cloudflare R2 region Singapore + DB tại VPS VN
- **Không transfer** data PII của user VN ra nước ngoài mà không có:
  - Consent rõ ràng của chủ thể
  - DPA với recipient ở nước ngoài
  - DPA template approved bởi A05

### Retention policy

| Data type | Retention | Sau retention |
|---|---|---|
| User account active | Suốt thời gian active | - |
| User account đã xoá | 30 ngày grace | Hard delete |
| Order history | 10 năm (TT 99 + thuế) | Anonymize |
| Audit log | 7 năm | Archive cold storage |
| Hoá đơn | 10 năm | Archive |
| Marketing consent | Đến khi withdraw | Delete preferences |
| Chat support | 2 năm | Anonymize |
| Login logs | 1 năm | Aggregate stats only |

### Soft delete vs hard delete
- **Soft delete** (set `deleted_at`): default cho tất cả entity
- **Hard delete**: chỉ khi user yêu cầu erasure quyền NĐ 13
- Anonymize alternative: thay PII bằng hash + giữ analytics

---

## 8. DPA — Hợp đồng xử lý dữ liệu (với vendor)

**Bắt buộc DPA** với mọi processor:
- MISA (e-invoice processor)
- Cloudflare (R2 + WAF)
- Google (Gemini API, Workspace)
- Anthropic (Claude API)
- VNPay/MoMo (payment processors)

### DPA template tóm tắt
- Mục đích xử lý
- Loại data
- Thời hạn
- Bảo mật cam kết (cert ISO 27001, SOC 2)
- Subprocessor list
- Breach notification 24h từ processor → controller
- Audit rights
- Termination + data return/deletion

---

## 9. DPO (Data Protection Officer)

WECHA cần có DPO khi:
- Xử lý data nhạy cảm với quy mô lớn → **YES** (LMS students, biometric POS)

**DPO hiện tại**: Lê Hữu Trí (kiêm nhiệm)
- Email DPO: dpo@wecha.vn (cần setup)
- SĐT: 0777722777

---

## 10. Penalties (mức phạt)

| Vi phạm | Phạt |
|---|---|
| Không có DPO khi bắt buộc | 50-80 triệu |
| Không thông báo breach trong 72h | 70-100 triệu |
| Không có consent | 50-100 triệu |
| Transfer data ra nước ngoài trái phép | 100-200 triệu |
| Vi phạm nghiêm trọng repeated | Đình chỉ hoạt động + truy cứu hình sự |

---

## 11. Action items cho WECHA ERP

- [ ] Triển khai 8 API endpoints quyền chủ thể (Section 3)
- [ ] Schema `consents` với versioning
- [ ] DPIA cho LMS biometric, POS GPS, AI scoring
- [ ] DPA với MISA, Cloudflare, VNPay, MoMo, Google, Anthropic
- [ ] Training internal team về NĐ 13
- [ ] Setup dpo@wecha.vn email
- [ ] Cập nhật privacy policy theo NĐ 13
- [ ] Audit log retention 7 năm
- [ ] Breach response plan + drill quarterly

---

## Tham khảo
- NĐ 13/2023/NĐ-CP - Chính phủ
- Hướng dẫn của A05 về breach notification
