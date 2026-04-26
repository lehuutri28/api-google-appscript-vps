# 📐 QUY TẮC ĐẶT TÊN SẢN PHẨM / NGUYÊN LIỆU

> **Áp dụng từ:** 2026-04-26 | **Owner:** Lê Hữu Trí
> **Bắt buộc:** mọi nhân viên, mọi worker AI, mọi tool import Excel/CSV
> Vi phạm = data dirty, MISA AMIS không nhận, kế toán phải sửa tay

---

## 1. CẤU TRÚC TÊN CHUẨN

**Công thức:**
```
[ EOM (nếu có) ] + Tên Sản Phẩm + Thương Hiệu (nếu có) + Trọng Lượng
```

**Ví dụ ĐÚNG:**
- `Trà Đào Túi Lọc Wecha 500gr`
- `Bột Sữa Royal Royal's 5kg`
- `EOM Hồng Trà Anh Minh 1kg`
- `EOM Đường Đen Bí Đao Không Dán Nhãn 2lit`

---

## 2. THƯƠNG HIỆU THEO LOẠI SẢN PHẨM

| Brand | Loại sản phẩm |
|-------|---------------|
| **Wecha** | Trà, Olong, Hồng Trà, Lục Trà, Hoa (đậu biếc, atiso), Nụ Cúc, Lúa Mạch, Shan Tuyết, Sencha, Genmaicha, Ceylon |
| **Safe King** | Siro, Set Trà Sữa (combo đóng gói, kể cả Xinfutang) |
| **Cafehè** | Cà Phê (KHÔNG dùng `Cafe`, `Café` — phải viết đúng `Cà Phê`) |
| **Royal's** | Bột (sữa, kem, cake, làm bánh, phômai...), Bột Làm Kem Brulee |
| **Todeli** | Đường, Sốt |
| **(không có)** | Sản phẩm EOM (mua từ bên ngoài / không dán nhãn công ty) |

---

## 3. QUY TẮC EOM

### Khi nào là EOM?
Tên SP gốc có:
- `Anh ...`
- `Chị ...`
- `Quán ...`
- `(Không Nhãn)` / `(Không Dán Nhãn)`

### Cách đặt tên EOM:
- **EOM đứng ĐẦU TIÊN**
- **Bỏ** thương hiệu công ty
- **Giữ** trọng lượng

**Ví dụ:**
- `Hồng Trà Anh Minh` → `EOM Hồng Trà Anh Minh 1kg` (KHÔNG có Wecha)
- `Đường Đen Bí Đao (Không Nhãn)` → `EOM Đường Đen Bí Đao Không Dán Nhãn 2lit`
- Sản phẩm có nhãn công ty → đặt tên bình thường (có thương hiệu)

---

## 4. QUY TẮC TRỌNG LƯỢNG

| Quy tắc | Áp dụng |
|---------|---------|
| **Dưới 1kg** | Đổi sang gram → `0.5kg = 500gr` \| `0.8kg = 800gr` \| `0.9kg = 900gr` |
| **Từ 1kg trở lên** | Giữ nguyên kg → `1kg`, `1.1kg`, `1.16kg`, `2.5kg` |
| **Đã là gram/ml/lit** | Giữ nguyên → `100g`, `250g`, `60g`, `1lit`, `1lít`, `2lit` |
| **Không trùng đơn vị** | Nếu tên gốc đã có trọng lượng (vd `500g`) → KHÔNG thêm lần nữa ở cuối |

---

## 5. QUY TẮC CHÍNH TẢ & VIẾT HOA

| Quy tắc | Chi tiết |
|---------|----------|
| **Viết hoa** | Title Case — chữ cái đầu MỖI TỪ |
| **Từ viết tắt** | GIỮ NGUYÊN viết hoa TOÀN BỘ → `AQ`, `NB`, `NT`, `EOM`, `R1`, `R2 → Loại 2` |
| **Cà Phê** | LUÔN viết `Cà Phê` — SAI: `Cafe`, `Café`, `café`, `cafe` |
| **Xanthan Gum** | Không phải `Xathan` |
| **Maltodextrin** | Không phải `Malto` hay `Đường Malto` |
| **Không trùng thương hiệu** | Tên gốc đã có thương hiệu (vd `wecha`, `WECHA`) → KHÔNG thêm `Wecha` nữa |

---

## 6. CHECKLIST DÒ LỖI (BẮT BUỘC trước khi save tên SP)

- [ ] EOM có đứng đầu tiên không? (không nằm giữa ngoặc đơn hay cuối tên)
- [ ] Sản phẩm EOM có bị gán thương hiệu công ty không? (phải BỎ)
- [ ] Có trùng thương hiệu không? (vd `Wecha Wecha`, `Royal's Royal's`)
- [ ] Có trùng trọng lượng không? (vd `1kg ... 1kg`, `500g ... 500gr`)
- [ ] `0.xkg` đã đổi sang gram chưa? (`0.5kg` → `500gr`)
- [ ] Có chữ `Cafe`/`Café` không? → phải sửa thành `Cà Phê`
- [ ] Từ viết tắt đã viết hoa toàn bộ chưa? (`AQ`, `NB`, `NT`, `EOM`...)
- [ ] `Xanthan Gum` viết đúng chưa? (không phải `Xathan`)
- [ ] `Maltodextrin` viết đúng chưa? (không phải `Malto` hay `Đường Malto`)
- [ ] Tên gốc có `Anh/Chị/Quán` → đã gán EOM và bỏ thương hiệu chưa?

---

## 7. KHI VI PHẠM

- Hệ thống ERP / MISA AMIS không nhận → kế toán phải fix tay
- Worker AI tạo SP → BẮT BUỘC chạy checklist 6 trước khi insert DB
- Hook `.claude/hooks/pre-commit/08-check-product-naming.sh` (sẽ tạo) sẽ chặn commit có tên vi phạm

---

## 8. REFERENCE

- Memory cá nhân Claude: `~/.claude/.../memory/project_naming_rule_san_pham_nguyen_lieu.md`
- File MISA template chuẩn: `~/Desktop/CEO/QUANLY/QL-KETOAN/20260409 Danh sách hàng hóa dịch vụ.xlsx`
- Lesson liên quan: `docs/lessons-learned/classification/2026-04-26-tea-package-weight-misparse.md`
