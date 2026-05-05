# Benchmark 3 SaaS: KiotViet / Sapo / Toast vs Vua An Toàn ERP

**Ngày**: 2026-05-04 | **Mục đích**: So sánh feature chuẩn ngành để biết VAT còn thiếu gì
**Data source**: Trang chính thức KiotViet (kiotviet.vn), Sapo (sapo.vn — verified 2026-05-04), Toast (toasttab.com — Cloudflare block, dùng training data Aug 2025)

---

## 1. Tổng quan 3 SaaS

| Tiêu chí | KiotViet | Sapo | Toast |
|---|---|---|---|
| Thị trường chính | VN (bán lẻ, F&B, salon) | VN (omni-channel, TMĐT) | US (F&B chuyên sâu) |
| Khách hàng | 300.000+ cửa hàng | 100.000+ cửa hàng | 120.000+ nhà hàng |
| Thế mạnh số 1 | Phổ biến nhất VN, 20+ ngành | Sync sàn TMĐT (Shopee/TikTok/Lazada) | F&B end-to-end (kitchen display, tableside order) |
| Điểm yếu | Yếu ecom, website không mạnh | Module SX/LMS không có | Chỉ US, không VN, giá cao |
| Tech | Web + iOS/Android, offline mode | Web + iOS/Android, offline mode | Web + iOS/Android/Android KDS, offline |

---

## 2. Top 20 Feature — Bảng So Sánh

| # | Feature | KiotViet | Sapo | Toast | VAT hiện có |
|---|---|---|---|---|---|
| 1 | POS tính tiền cơ bản (barcode, touch) | v | v | v | v |
| 2 | Quản lý kho đa chi nhánh | v | v | v | v (5 CN) |
| 3 | Quản lý nhân viên + ca làm việc | v | v | v | v |
| 4 | Báo cáo doanh thu / lợi nhuận | v | v | v | v |
| 5 | Tích điểm / loyalty khách hàng | v (built-in) | v (built-in) | v (Toast Loyalty — add-on) | Chưa có module riêng |
| 6 | Sync đơn sàn TMĐT (Shopee/Lazada/TikTok) | v (add-on) | v (core, 15+ gian hàng) | Không | v (đã tích hợp) |
| 7 | App mobile quản lý từ xa | v (iOS/Android) | v (iOS/Android) | v (iOS/Android) | v (web mobile) |
| 8 | Hóa đơn điện tử theo TT78 | v (MIỄN PHÍ) | v (Sapo 6870) | Không áp dụng | v (MISA AMIS) |
| 9 | Quản lý bàn / sơ đồ tầng (F&B) | v (KiotViet Nhà hàng) | v (FnB module) | v (table management) | Chưa có sơ đồ bàn |
| 10 | Kitchen Display System (KDS) | Không | Không | v (hardware KDS) | Không |
| 11 | Đặt bàn / reservation online | Không | Không | v (Toast Tables) | Không |
| 12 | QR order tại bàn (self-order) | v (thêm từ 2024) | v | v (Toast Tables) | Chưa có |
| 13 | Website bán hàng tích hợp | v (add-on) | v (Omni plan) | Không | Không |
| 14 | Chat hợp kênh AI (FB + Shopee + Zalo) | Không | v (Pro plan+) | Không | Không |
| 15 | Workflow automation / AI | Không | v (Growth plan) | Không | Không |
| 16 | Quản lý combo / modifier / topping | v | v | v (modifier groups) | v (combo) |
| 17 | Phân tích menu / menu engineering | Không | Không | v (Menu Intelligence) | Không |
| 18 | Kế toán tích hợp (double-entry) | v (MIỄN PHÍ, 2024) | v (NEW 2025) | v (via QuickBooks sync) | v (MISA AMIS) |
| 19 | Vay vốn / tín dụng nội bộ | v (KBank, Easy Credit) | v (Sapo Money) | v (Toast Capital) | Không |
| 20 | API mở / webhook | Không rõ (JS-blocked) | v (Growth plan) | v (mạnh, v2 REST) | v (71 module) |

---

## 3. Pricing (2025-2026)

### KiotViet
- Pricing page render bằng JS (không scrape được trực tiếp)
- Theo thông tin công khai: từ **200.000–500.000 đ/tháng** tùy gói (Retail/FnB/Hotel)
- Có gói miễn phí kế toán + HĐĐT (bổ sung từ 2024)
- Mô hình: trả theo tháng/năm, mua thêm chi nhánh

### Sapo (verified sapo.vn ngày 2026-05-04)
| Gói | Giá niêm yết/tháng | Giá 2 năm/tháng |
|---|---|---|
| Start Up | 249.000 đ | 170.000 đ |
| Pro | 399.000 đ | 249.000 đ |
| Omni | 899.000 đ | 600.000 đ |
| Growth | 1.499.000 đ | 999.000 đ |

FnB (quán trà sữa/cafe/nhà hàng): module riêng, giá liên hệ

### Toast (US, toasttab.com — training data Aug 2025)
| Gói | Giá |
|---|---|
| Starter Kit | $0/tháng (hardware one-time ~$500) |
| Point of Sale | $69/tháng |
| Build Your Own | từ $110/tháng |
| Enterprise | Liên hệ |

Processing fee: 2.49%+15¢/transaction (Starter). Hardware bán riêng ($60-$600/thiết bị).

---

## 4. Mạnh / Yếu tóm tắt

| SaaS | Mạnh nhất | Yếu nhất |
|---|---|---|
| KiotViet | Phủ rộng 20+ ngành, dễ dùng, support 365 ngày | Ecom/omnichannel yếu, API hạn chế |
| Sapo | Sync TMĐT mạnh nhất VN, AI chat hợp kênh | Không có SX/LMS, FnB module mỏng hơn chuyên biệt |
| Toast | F&B chuyên sâu (KDS, tableside, tip, labor forecast) | Chỉ US/Canada, cấu trúc phí phức tạp |

---

## 5. Vua An Toàn — Còn Thiếu So Với 3 SaaS

### THIẾU so với benchmark chuẩn ngành (cần đánh giá ưu tiên):

| Feature thiếu | Ngành quan tâm | Benchmark có | Mức độ ưu tiên |
|---|---|---|---|
| Sơ đồ bàn / table map | F&B nhượng quyền | KiotViet + Sapo + Toast | Cao — mở rộng POS quán |
| QR order tại bàn (self-order) | Quán trà sữa | KiotViet + Sapo + Toast | Cao |
| Kitchen Display System (KDS) | F&B SX/bếp | Toast (phần cứng) | Trung |
| Loyalty / tích điểm khách hàng | Chuỗi 5 CN | KiotViet + Sapo + Toast | Cao — 14.756 KH chưa có loyalty |
| Đặt bàn / reservation online | F&B | Toast Tables | Thấp (trà sữa ít đặt bàn) |
| Chat hợp kênh AI | Omni-channel | Sapo (Pro+) | Trung (có Zalo OA rồi) |
| Menu Intelligence / engineering | F&B | Toast | Thấp (có báo cáo cơ bản) |
| Vay vốn / tín dụng tích hợp | SMB | KiotViet + Sapo + Toast | Thấp (ngoài scope ERP) |
| Workflow automation nội bộ | Ops | Sapo Growth | Trung (có n8n tích hợp) |

### VAT đã VƯỢT 3 SaaS trên:
- **Manufacturing (BOM + MRP + SX)** — Không SaaS nào trong 3 có module nhà máy
- **LMS đào tạo pha chế** — Độc quyền, không SaaS nào có
- **Multi-tenant architecture** — SaaS kia là single-tenant per account
- **Tích hợp GHN/GHTK/J&T/Viettel Post đầy đủ** — Sapo chỉ có Sapo Express
- **71 module / 11 bounded context** — Độ sâu ERP vượt xa KiotViet/Sapo (POS thuần)

---

**Kết luận 1 câu**: VAT đã có nền tảng ERP sâu hơn cả 3 SaaS; 2 gap cấp bách nhất cần đóng là **sơ đồ bàn + QR order** và **loyalty/tích điểm** cho chuỗi quán nhượng quyền.
