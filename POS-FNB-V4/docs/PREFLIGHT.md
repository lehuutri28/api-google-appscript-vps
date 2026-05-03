# PREFLIGHT.md — Kiểm tra hạ tầng VPS (Sprint 0 đã chạy)

> **Ngày**: 2026-05-01 | **VPS**: `root@157.10.199.124` (vpspla3, Ubuntu 22.04.5 LTS, kernel 5.15)
> **SSH access**: ✅ key auth OK với root
> **Phương án**: A — em SSH READ trực tiếp (theo memory rule)

---

## 🚨 5 PHÁT HIỆN QUAN TRỌNG — Letri đọc trước

### 1. ⚠️ Port 3100 ĐANG BỊ DÙNG → Fallback **3110**

```
LISTEN  127.0.0.1:3100  →  monitoring-loki (Grafana Loki log aggregator)
```

**Quyết định**: Backend NestJS POS-FNB v4 dùng **port 3110** thay vì 3100. Em update plan.

### 2. ✅ ĐÃ LÀM RÕ: `pos.vuaantoan.com` = PROD Vua An Toàn (KHÔNG ĐỘNG)

Letri xác nhận 2026-05-01:

```
pos-api   port 4000  /opt/pos-system/apps/api/dist/main.js   (NestJS)
pos-web   port 3000  /opt/pos-system/apps/web                (Next.js)
nginx     server_name pos.vuaantoan.com → / port 3000, /api/ port 4000
```

→ **Đây là hệ POS riêng của thương hiệu Vua An Toàn (chè Wecha)**, đang prod 2 ngày.

**Nguyên tắc CÁCH LY tuyệt đối cho v4 phache**:

| Hạng mục | Vua An Toàn (existing) | Phache v4 (new) |
|---|---|---|
| Domain | `pos.vuaantoan.com` | `api.phache.com.vn` |
| Backend port | 4000 | **3110** |
| Folder | `/opt/pos-system/` | **`/opt/phache-pos/`** (riêng biệt) |
| pm2 name | `pos-api`, `pos-web` | **`phache-api`** (chỉ backend, không web) |
| DB | (không rõ, KHÔNG động) | `phache_pos_db` |
| User DB | (không rõ) | `phache_pos_user` |
| nginx file | `pos` | **`phache-api`** (file riêng) |
| Redis db | (không rõ) | db **2** với prefix `phache_pos:` |

### 3. ✅ PostgreSQL OK — tên `phache_pos_db` an toàn

```
DB hiện có: pos_db (owner pos_user)
DB n8n: postgres-16 container riêng port 5432
```

→ Em sẽ tạo DB **`phache_pos_db`** owner mới `phache_pos_user` (không dùng chung `pos_user`).

### 4. ✅ Redis EMPTY — em chọn db 0 hoặc 2 đều OK

```
INFO keyspace → trống (chưa có db nào dùng)
```

→ Plan dùng db 2 với key prefix `phache_pos:` để chống collision tương lai.

### 5. ⚠️ Disk 80% (67G/89G, còn 18G) — backup cẩn thận

App + DB + log Sprint 6 cần ước tính:
- NestJS prod build: ~150MB
- DB `phache_pos_db` 1 năm dùng: ~500MB-2GB ước tính
- Backup `pg_dump` daily retain 30 ngày: ~6-30GB
- Log rotation: ~1-3GB/tháng

→ **Đề xuất**: backup daily nhưng **retain 14 ngày** (không phải 30) → tiết kiệm ~50% disk. Hoặc upgrade VPS lên 160G.

---

## ✅ Tóm tắt hạ tầng VPS

| Hạng mục | Giá trị | Status |
|---|---|---|
| OS | Ubuntu 22.04.5 LTS | ✅ OK |
| Kernel | 5.15.0-161 | ✅ OK |
| CPU | 6 cores | ✅ Đủ |
| RAM | 9.9 GB total, 7.6 GB available | ✅ Đủ |
| Disk | 89 GB, **80% used** (còn 18 GB) | ⚠️ Sát ngưỡng |
| Node | v18.20.8 | ✅ OK cho NestJS 10 (có thể nâng v20 sau) |
| PostgreSQL | qua `sudo -u postgres psql -l` | ✅ OK |
| Redis | trống | ✅ Free |
| n8n | container `root-n8n-1` port 5678 | ✅ Chạy 7 ngày, **KHÔNG ĐỘNG** |
| nginx | có sẵn 9 site | ✅ Thêm block mới được |

---

## 📋 Port mapping trên VPS (verified)

| Port | Process | Ghi chú |
|---|---|---|
| 3000 | `pos-web` next-server (pm2 id 6) | ⚠️ pos.vuaantoan.com? |
| 3001 | monitoring-grafana | Docker, internal |
| 3002 | monitoring-uptime-kuma | Docker, internal |
| 3003 | recaptcha-api-customer (pm2 id 1) | |
| 3010 | `pos-api` (pm2 id 15) | ⚠️ pos.vuaantoan.com? |
| **3100** | **monitoring-loki** | ⚠️ TRÙNG plan |
| 5432 | postgres-16 container (n8n) | |
| 5678 | root-n8n-1 | KHÔNG ĐỘNG |
| 5500-5503 | recaptcha-workers (3 worker) | |
| 6333-6334 | qdrant (vector DB) | |
| 9090 | prometheus | |
| 9100 | node-exporter | |
| 9187 | postgres-exporter | |

→ **Port v4 chốt: 3110** (free, gần 3100 dễ nhớ).

---

## 📋 Nginx sites enabled (existing)

| Domain | File | Mục đích |
|---|---|---|
| erp.wecha.vn | erp-wecha (+ 4 backup) | ERP nội bộ Wecha |
| hocmoquan.com | hocmoquan.conf | n8n workflow public |
| chamcong.wecha.vn | attendance.conf | HRM F&B chấm công |
| pos.vuaantoan.com | pos | ⚠️ Cần làm rõ |
| laravel | laravel | Project Laravel cũ? |

→ Sprint 6 thêm **`phache-api.conf`** mới cho `api.phache.com.vn` → reverse proxy `127.0.0.1:3110`.

---

## 📋 Docker monitoring stack (đang chạy)

```
prometheus, grafana, loki, promtail, uptime-kuma, node-exporter, postgres-exporter, qdrant
```

→ App v4 sẽ tích hợp được monitoring sẵn có (Prometheus scrape `/metrics` endpoint NestJS, log đẩy vào Loki). **Bonus** Sprint 6.

---

## ⏳ Action item Letri xác nhận trước Sprint 1

| # | Câu hỏi | Lựa chọn |
|---|---|---|
| 1 | `pos-api` + `pos-web` + `pos.vuaantoan.com` là gì? | A) Prod đang dùng, KHÔNG động ; B) Project cũ bỏ, OK đè ; C) Cần kiểm tra thêm |
| 2 | Port v4 dùng **3110** OK chưa? | A) OK ; B) Đề xuất port khác |
| 3 | Backup retain 14 ngày OK chưa (vì disk 80%)? | A) 14 ngày OK ; B) 30 ngày, em upgrade VPS sau ; C) 7 ngày |
| 4 | Tạo DB `phache_pos_db` + user `phache_pos_user` riêng? | A) OK ; B) Dùng chung `pos_user` |
| 5 | Sprint 6 tích hợp Loki/Prometheus monitoring có sẵn? | A) Có, bonus ; B) Bỏ qua |

---

## 🚨 Risk register (cập nhật)

| Rủi ro | Mức | Mitigation |
|---|---|---|
| Port 3100 đã chiếm | ✅ Fixed | Đổi sang 3110 |
| Trùng tên pm2 process với pos-api/pos-web cũ | Trung | Đặt tên `phache-pos-api`, `phache-pos-web` (KHÔNG có web) → chỉ `phache-api` |
| Disk 80% → backup chứa không đủ | Cao | Retain 14 ngày, log rotate aggressive, alert disk > 90% |
| Trùng `pos.vuaantoan.com` config nginx với `api.phache.com.vn` | Thấp | Server_name khác, port khác, file riêng |
| n8n container restart khi reload nginx | Thấp | Test `nginx -t` trước, n8n không phụ thuộc nginx |
| ERP wecha bị ảnh hưởng | Trung | Letri đã chốt KHÔNG động `erp-wecha`, `chamcong.wecha.vn`, `hocmoquan.com` |
