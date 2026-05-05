# 🚀 KẾ HOẠCH THỬ NGHIỆM ERP THEO TUẦN — PILOT ROLLOUT

**Ngày soạn:** 29/4/2026 đêm
**Người soạn:** Opus #1 (orchestrator chính) — gửi Letri (CEO)
**Mục tiêu:** Mở ERP cho 4 chi nhánh bán hàng dùng dần dần, KHÔNG để lộ thông tin nhà máy.

---

## 📌 NGUYÊN TẮC TỐI THƯỢNG

> Mở từ **NHỎ đến TO**. Mỗi bước có **rào chắn** để đóng cửa lại nếu sai.

```
🟢 An toàn = Chỉ thay 1 thứ 1 lần. Test thật. Có nút khoá đỏ rollback.
🔴 Nguy hiểm = Mở full ngày đầu. Thay nhiều thứ 1 lúc. Không có backup.
```

**Letri đã có:**
- ✅ Backup DB 25MB tải về Mac (29/4 19:25) — restore mọi lúc
- ✅ 5 lớp rào chắn bảo mật (sản phẩm, danh mục, liên kết kho, vai trò, code BE)
- ✅ Vai "Nhân viên chi nhánh" + "Quản lý chi nhánh" mới (đã seed prod)
- ✅ Letri = TRÙM CUỐI scope='all' bypass mọi lớp khi cần can thiệp

---

## 📅 LỘ TRÌNH 4 TUẦN

### **TUẦN 1 — DỰNG TƯỜNG BẢO VỆ NHÀ MÁY** (30/4 → 5/5)

Chưa cho ai dùng. Chỉ chuẩn bị.

| Việc | Trách nhiệm | Done? |
|------|-------------|-------|
| Wire bảo mật vào trang Sản phẩm (NV CN không thấy NL nhà máy) | Thợ B Day 2 | ⏳ |
| Wire bảo mật vào Nhà cung cấp (ẩn 40 NCC bí mật) | Thợ B Day 2 | ⏳ |
| Wire bảo mật vào Kho (ẩn kho NMVAT) | Thợ B Day 2 | ⏳ |
| Ẩn module SX khỏi sidebar NV CN | Thợ B Day 3 | ⏳ |
| Ẩn cột Giá vốn khỏi NV CN | Thợ B Day 3 | ⏳ |
| Fix bug 50 KH → 14.756 KH với pagination | Opus#1 | ✅ (29/4 đêm) |
| Backfill `customer_branches` | Opus#1 + Letri quyết logic | ⏳ |
| Tạo 3 tài khoản TEST | Opus#1 | ⏳ |
| Soạn handover 1 trang cho NV pilot | Opus#1 | ⏳ |

**Tiêu chí PASS Tuần 1:**
- [ ] Tất cả 8 test ACL pass (xem mục TEST cuối file)
- [ ] Letri thử login role NV CN 30 phút → không thấy module SX/NL/NCC bí mật

---

### **TUẦN 2 — PILOT 1 CHI NHÁNH HCM** (6/5 → 12/5)

**Người tham gia:**
- 1 quản lý CN HCM thật (Letri chọn — tin được, biết feedback)
- 1 NV bán hàng HCM thật

**Họ làm thử (chỉ ở HCM):**
| Tính năng | Test |
|-----------|------|
| POS bán hàng đầu-cuối | Tạo đơn → thanh toán → in bill |
| Xem kho HCM | KHÔNG thấy NMVAT |
| Xem KH HCM, tạo KH mới | OK pagination 14.756 |
| Đổi/trả hàng | OK |
| Đặt hàng từ NCC | KHÔNG thấy NCC bí mật |
| Module SX, giá vốn, NL bí mật | ❌ BLOCK 403 |

**Em làm hàng ngày:**
- Sáng: anh forward feedback của 2 người → em fix bug + UX
- Chiều: deploy bản mới → 2 người tiếp tục

**Tiêu chí PASS Tuần 2:**
- [ ] 2 người tự bán **50+ đơn** không gặp bug
- [ ] Log access KHÔNG có request nào tới `/manufacturing/*` từ 2 user pilot
- [ ] Anh login role NV CN 1 buổi → confirm thấy đúng spec

**Cờ đỏ — STOP nếu:**
- 1 user thấy được NL nhà máy / NCC bí mật / giá vốn
- 1 user gọi được URL `/admin/manufacturing/*` thành công 200
- API trả `costPrice` cho user không có quyền

---

### **TUẦN 3 — MỞ RỘNG 4 CHI NHÁNH** (13/5 → 19/5)

**Mỗi CN: 1 quản lý** (chưa cho NV thường).

| Chi nhánh | Người | Test |
|-----------|-------|------|
| HCM (đã pilot) | Quản lý cũ + 1 quản lý mới | 200 đơn / tuần |
| Cần Thơ | 1 quản lý | 200 đơn / tuần |
| Đà Nẵng | 1 quản lý | 200 đơn / tuần |
| Hà Nội | 1 quản lý | 200 đơn / tuần |

**Tiêu chí PASS Tuần 3:**
- [ ] 4 quản lý CN không gặp bug 24h
- [ ] Báo cáo bán hàng theo CN không lệch số với Excel kế toán hiện hành
- [ ] Letri kiểm log: không CN nào thấy data CN khác

**Em làm:**
- Train 4 quản lý qua 1 buổi Zalo (anh hoặc em)
- Monitor log + sửa bug feedback 24h

---

### **TUẦN 4 — MỞ CHO NV CHI NHÁNH** (20/5 → 26/5)

Sau khi 4 quản lý OK → train xuống NV bán hàng.

Chỉ vai "Nhân viên chi nhánh" (8 quyền): POS + xem KH + xem kho. **KHÔNG sửa giá, KHÔNG xoá đơn.**

**Tiêu chí PASS Tuần 4:**
- [ ] Mỗi CN có 2-3 NV dùng được
- [ ] Khối lượng đơn / ngày tăng → 50+ đơn / CN / ngày
- [ ] Quản lý CN approve/reject đơn của NV bình thường

---

### **(SAU TUẦN 4) — MỞ MODULE NHÀ MÁY**

Khi 4 CN chạy ổn 1 tuần → mở cho NV nhà máy + Production Manager vào module SX.

---

## 🛡️ 5 LỚP RÀO CHẮN (đa lớp = không sợ 1 lớp lỗi)

NV chi nhánh khi mở "Sản phẩm" sẽ qua **5 lớp kiểm tra**:

```
NV chi nhánh mở /admin/products →
  ✋ Lớp 1: Sản phẩm có cờ "được bán"?      (products.is_for_sale=true)
  ✋ Lớp 2: Nhóm hàng cho phép bán?          (categories.is_for_sale=true)
  ✋ Lớp 3: SP có liên kết với CN của họ?    (branch_products.link_purpose=sale)
  ✋ Lớp 4: Vai họ có quyền products.view?   (RBAC permission check)
  ✋ Lớp 5: Bộ lọc theo branch trong code BE (BranchAclService — Day 2)

→ CHỈ vượt CẢ 5 lớp mới thấy SP.
NL nhà máy bị chặn ở lớp 1+2+3+5 → chắc chắn không leak.
```

---

## 🚦 3 NÚT KHOÁ ĐỎ

| Nút | Khi nào dùng | Hậu quả | Ai bấm |
|-----|------------|---------|--------|
| 🟡 **Khoá nhỏ** | 1 NV làm sai 1 đơn | Em revert đơn đó, training lại | Letri báo em |
| 🟠 **Khoá vừa** | Bug rò rỉ ở 1 trang | Tạm ẩn trang đó cho tất cả role | Em apply patch |
| 🔴 **Khoá to (rollback)** | Nguy cơ leak công thức | `git revert` deploy + restore backup 25MB | Letri quyết, em chạy |

---

## 🧪 8 TEST BẮT BUỘC TRƯỚC TUẦN 2

Em sẽ chạy mỗi đêm trong pilot. Cần PASS cả 8 trước khi mở:

1. **Test ẩn nhà máy:** đăng nhập 1 NV CN → curl tất cả URL `/admin/manufacturing/*` → phải 403
2. **Test danh sách SP:** NV CN gọi `/products` → KHÔNG thấy SP có `is_for_production=true, is_for_sale=false`
3. **Test danh sách NCC:** NV CN gọi `/suppliers` → KHÔNG thấy NCC `factory_secret=true`
4. **Test giá vốn:** NV CN xem trang SP → field `costPrice` phải `null` hoặc bị ẩn
5. **Test cross-branch:** NV CN HCM thử xem kho CT → 403
6. **Test bypass header:** giả lập gửi `X-Database-Id` lung tung → server reject
7. **Test sidebar:** NV CN không thấy group "Sản xuất", "Đơn vị/CSDL"
8. **Audit log:** mỗi truy cập NL/NCC bí mật → 1 dòng log `warehouse_access_log`

---

## 📞 KÊNH GIAO TIẾP TRONG PILOT

| Ai | Liên lạc | Mục đích |
|----|----------|----------|
| 2 NV pilot HCM | Zalo nhóm + Letri | Báo bug/feedback hằng ngày |
| Letri | Em (Opus#1) trực tiếp | Forward feedback, quyết business |
| Thợ B (Opus#2) | Qua Letri | Wire ACL Day 2-4 |
| Em (Opus#1) | TASK_LOG.md + chat | Code, deploy, monitor, escalate |

**Memory rule:** chỉ Letri nói chuyện trực tiếp với em. NV pilot không tag em — họ báo Letri.

---

## ⏱️ TIMELINE TÓM TẮT

```
30/4 sáng  │ Day 2 wire ACL → Letri YES DEPLOY
30/4 chiều │ Tạo 3 user test, em soạn handover NV pilot
1-2/5      │ Test 8 case ACL, fix bug
3-5/5      │ Letri thử nghiệm role NV CN, báo lỗi
6/5        │ ✅ MỞ TUẦN 2 — PILOT 2 NGƯỜI HCM
13/5       │ ✅ MỞ TUẦN 3 — 4 QUẢN LÝ CN
20/5       │ ✅ MỞ TUẦN 4 — NV CN
27/5       │ ✅ MỞ NHÀ MÁY (Production Manager + NV nhà máy)
```

---

## ❓ LETRI CẦN QUYẾT

| Câu hỏi | Trước khi |
|---------|----------|
| Logic backfill `customer_branches` (gán 14.756 KH vào CN nào)? | Tuần 1 |
| 2 người HCM pilot là ai (tên + email)? | Tuần 1 |
| Mỗi CN tuần 3 chọn quản lý nào? | Tuần 2 |
| Có cho NV pilot điện thoại em (qua Letri) khi gặp bug gấp không? | Tuần 2 |
| Khi nào public ra ngoài (sàn TMĐT thấy khoa giảm giá)? | Sau Tuần 4 |

---

## 📋 EM (Opus#1) CAM KẾT

- [ ] Báo cáo Letri **mỗi sáng + mỗi tối** trong tuần pilot
- [ ] Phản hồi bug feedback **trong 24h**
- [ ] **KHÔNG** đụng prod data NV pilot tạo (đơn thật, KH thật)
- [ ] **KHÔNG** thay đổi schema mới mà chưa Letri duyệt
- [ ] Backup pg_dump **trước mỗi deploy**, kèm script restore
- [ ] Smoke test 8 case ACL **mỗi đêm**, gửi report Letri sáng

---

**Trạng thái file:** v1.0 đêm 29/4. Cập nhật khi Letri quyết các câu hỏi cuối file.

**File cùng cụm:**
- [Handover NV pilot 1 trang](./2026-04-29-NV-PILOT-HANDOVER.md) (em soạn tiếp)
- [Memory rules ⭐⭐⭐](../../../.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md)
- [Backup file](/opt/backup/pre-acl-day1-2026-04-30.sql) (Letri đã tải Mac)
