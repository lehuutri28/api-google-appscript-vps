# Hướng dẫn lắp chặn IP Cloudflare — Bảo vệ hệ thống ERP

## Mục đích
Chặn IP từ các nước nguy hiểm (Trung Quốc, Nga, Belarus, Bắc Triều Tiên, Iran), và yêu cầu nhập CAPTCHA khi ai đó từ nước ngoài cố truy cập trang `/admin` (trang quản lý).

---

## Trước khi làm — chuẩn bị

1. **Thời gian**: rảnh 5-10 phút, không gấp gáp
2. **Truy cập**: đã login vào `dash.cloudflare.com` bằng tài khoản admin
3. **Domain**: chắc chắn bạn sẽ chọn domain `erp.wecha.vn`
4. **Không lo lắng**: nếu sai có thể xoá rule ngay, hoặc liên hệ em để rollback

---

## 5 bước lắp chặn IP

### Bước 1: Vào Cloudflare dashboard

1. Mở trình duyệt → vào `https://dash.cloudflare.com`
2. Login bằng email + password của Cloudflare admin
3. Chọn domain **erp.wecha.vn** từ danh sách bên trái

**Ảnh mô tả**: Bên trái dashboard Cloudflare, bạn sẽ thấy danh sách domain. Click vào `erp.wecha.vn`.

---

### Bước 2: Vào mục WAF (tường lửa ứng dụng web)

1. Ở menu trên cùng, tìm **Security** (Bảo mật)
2. Click vào **Security** → chọn **WAF** (hoặc có thể ghi WAF Rules)
3. Tìm nút **Custom rules** hoặc **Create rule**

**Ảnh mô tả**: 
```
Cloudflare Dashboard
├─ Security (menu trên)
│  └─ WAF
│     └─ Custom rules [Click vào đây]
│        └─ [Create rule] button (bên phải màn hình)
```

---

### Bước 3: Tạo Rule 1 — Chặn 5 nước nguy hiểm

**Nhấp vào [Create rule]**

Điền thông tin sau:

```
Rule name (tên quy tắc):
  Block high-risk countries

Field (trường kiểm tra):
  IP Source Country

Operator (toán tử so sánh):
  is in

Value (giá trị):
  CN, RU, BY, KP, IR
  
  (Tức là: TQ, Nga, Belarus, Bắc Triều Tiên, Iran)

Action (hành động):
  Block

Status:
  Enabled (bật)
```

**Ảnh mô tả**:
```
┌─────────────────────────────────────┐
│ Rule name:     [Block high-risk...] │
├─────────────────────────────────────┤
│ Field:         [IP Source Country▼] │
│ Operator:      [is in ▼]            │
│ Value:         [CN, RU, BY, KP, IR] │
├─────────────────────────────────────┤
│ Action:        [Block ▼]            │
│ Status:        [Enable] [Disable]   │
├─────────────────────────────────────┤
│ [Cancel]  [Save and Deploy]         │
└─────────────────────────────────────┘
```

**Nhấp [Save and Deploy]** → Rule 1 đã được lưu.

---

### Bước 4: Tạo Rule 2 — Cho phép các nước "an toàn" vào /admin

**Lại nhấp vào [Create rule]** (để tạo rule mới)

Điền thông tin sau:

```
Rule name (tên quy tắc):
  Allow VN/SG/US/JP/KR/TW for /admin

Field (trường 1):
  URI Path

Operator:
  contains

Value:
  /admin

[Add another condition] — (Nhấp để thêm điều kiện thứ 2)

Field (trường 2):
  IP Source Country

Operator:
  is not in

Value:
  VN, SG, US, AU, JP, KR, TW
  
  (Tức là: Việt Nam, Singapore, Mỹ, Úc, Nhật, Hàn Quốc, Đài Loan)

Action (hành động):
  Managed Challenge

Status:
  Enabled
```

**Ảnh mô tả**:
```
┌─────────────────────────────────────┐
│ Rule name:     [Allow VN/SG/US...] │
├─────────────────────────────────────┤
│ Condition 1:                        │
│  Field:        [URI Path ▼]         │
│  Operator:     [contains ▼]         │
│  Value:        [/admin]             │
│                                     │
│ AND                                 │
│                                     │
│ Condition 2:                        │
│  Field:        [IP Source Country▼] │
│  Operator:     [is not in ▼]        │
│  Value:        [VN, SG, US, ...]    │
├─────────────────────────────────────┤
│ Action:        [Managed Challenge▼] │
│ Status:        [Enable] [Disable]   │
├─────────────────────────────────────┤
│ [Cancel]  [Save and Deploy]         │
└─────────────────────────────────────┘
```

**Nhấp [Save and Deploy]** → Rule 2 đã được lưu.

---

### Bước 5: Kiểm tra 2 rule vừa tạo

Sau khi tạo xong, Cloudflare sẽ hiện danh sách các rule:

```
Custom Rules:
├─ [Enabled] Block high-risk countries
│  (Hành động: Block)
│
└─ [Enabled] Allow VN/SG/US/JP/KR/TW for /admin
   (Hành động: Managed Challenge)
```

✅ **Nếu thấy 2 rule xanh "Enabled"**, bạn đã xong bước lắp đặt.

---

## Cách hoạt động (để bạn hiểu)

- **Rule 1**: Bất kỳ ai từ TQ/Nga/Belarus/Bắc Triều Tiên/Iran → **bị chặn hẳn** (Connection blocked)

- **Rule 2**: 
  - Nếu ai từ nước khác (không phải VN/SG/US/AU/JP/KR/TW) vào `/admin` → **yêu cầu nhập CAPTCHA** (ô vuông với chữ số, hình ảnh)
  - Sau khi nhập CAPTCHA đúng → được vào `/admin`

---

## Kiểm chứng — sau 24 giờ

1. Vào **Cloudflare Dashboard** → **Security** → **Events** (hoặc Analytics > Security Events)
2. Bạn sẽ thấy danh sách các request bị block/challenge
3. Ví dụ:
   ```
   ✓ 12:15 UTC — 203.X.X.X (Việt Nam) → /admin → Allowed
   ✗ 12:18 UTC — 180.X.X.X (Trung Quốc) → / → Blocked
   ! 12:20 UTC — 1.X.X.X (Singapore, nhưng /admin từ IP ngoài whitelist) → Challenge
   ```

---

## Nếu bạn đi nước ngoài và bị chặn — Cách xử lý

### Tình huống 1: Bạn đi Thái Lan, muốn vào `/admin`
- Bạn sẽ bị yêu cầu nhập CAPTCHA
- **Cách làm**: Nhập CAPTCHA → done, vào được `/admin`

### Tình huống 2: Bạn ở nước không trong danh sách safe (VN/SG/US/...), muốn vào `/admin`
- **Tạm cách 1**: Dùng VPN nước VN → vào được
- **Tạm cách 2**: Liên hệ em → em vào Cloudflare "Pause" Rule 1 trong 1 phút → anh vào được → em enable lại

### Tình huống 3: Bạn ở TQ/Nga/Belarus/Iran, cần vào hệ thống
- Gọi em ngay → em disable Rule 1 tạm → Sau xong công việc em enable lại (vì bảo mật)

---

## Rollback — Nếu muốn xoá rule

1. Vào **Cloudflare** → **Security** → **WAF** → **Custom rules**
2. Tìm rule cần xoá, click vào nó
3. Nhấp **[Delete]** (hoặc **[Disable]** để tạm tắt)
4. Confirm → xoá hoặc tắt đi

**Lưu ý**: Nếu chỉ muốn tạm tắt (không xoá vĩnh viễn), hãy click nút toggle **Disable** thay vì Delete.

---

## Sau khi xong — Báo em

**Bước cuối cùng**: 
1. Chụp ảnh màn hình 2 rule vừa tạo (để em verify)
2. Gửi ảnh cho em qua chat hoặc email
3. Ghi vào TASK_LOG: 
   ```
   [DONE] [ID: SECURITY-QW2-GEO-BLOCK]
   - Rule 1 "Block high-risk countries" đã bật
   - Rule 2 "Allow VN/SG/US/JP/KR/TW for /admin" đã bật
   - Screenshot kèm theo
   ```

---

## Câu hỏi thường gặp (FAQ)

**Q: Tại sao phải chặn từ TQ/Nga?**
A: Đó là những quốc gia thường có tấn công hack. Chặn sớm tiết kiệm chi phí bảo mật.

**Q: Có làm gián đoạn khách hàng nước ngoài không?**
A: Nếu khách từ nước ngoài vào **mua hàng trên web**, không bị chặn (vì không vào `/admin`). Chỉ nếu vào **trang quản lý** thì mới bị CAPTCHA.

**Q: Nếu bị chặn nhầm?**
A: Hễ liên hệ em, em xoá rule trong 1 phút, không gì đáng lo.

**Q: CAPTCHA có phiền người dùng không?**
A: Chỉ phiền người từ nước ngoài đi vào `/admin`. User thường (mua hàng) không thấy.

---

**Thành công — hệ thống bảo vệ + 1 lớp khoá** 🔒
