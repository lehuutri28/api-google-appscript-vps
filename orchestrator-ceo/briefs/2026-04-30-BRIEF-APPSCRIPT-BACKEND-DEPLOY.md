# 📋 BRIEF — Backend SaaS Apps Script Anti-Piracy

**Người brief:** Opus#1 (CEO orchestrator chính)
**Người nhận:** CEO POS App-Script (CEO con / Worker session)
**Ngày:** 30/4/2026
**Mục tiêu:** Letri có sản phẩm bán dịch vụ — khách hàng nhận Google Sheet với Apps Script gọi VPS Letri. Logic core CHẠY ẨN trên VPS → đối thủ copy Sheet không hoạt động.

---

## 🎯 BUSINESS MODEL — Anti-Piracy SaaS

```
┌──────────────────┐                        ┌────────────────────┐
│  Sheet khách A   │  ─── API call ───►     │   VPS Letri        │
│  (Apps Script)   │  ◄── result ────       │   (logic ẨN)       │
│  + API key A     │                        │   + license check  │
└──────────────────┘                        └────────────────────┘

Đối thủ copy Sheet → có Apps Script → KHÔNG có API key valid
                                  → VPS reject 403
                                  → Sheet KHÔNG hoạt động
```

**Chiến lược chống bán lại:**
- Mỗi khách = 1 API key + 1 license (hợp đồng + thời hạn)
- Apps Script chỉ là PROXY — không chứa logic
- Logic tính toán, format, workflow CHẠY TRÊN VPS
- License server check mỗi request: hết hạn = block
- Audit log mỗi call (sheet_id, IP Apps Script, endpoint) → phát hiện share Sheet

---

## ⚠️ CONSTRAINT TỐI THƯỢNG

### Tách hoàn toàn khỏi ERP
- ❌ KHÔNG đụng `pos_db` (DB ERP riêng)
- ❌ KHÔNG đụng pm2 service hiện có (pos-api, pos-web, captcha, recaptcha, server)
- ❌ KHÔNG đụng container Docker n8n (`root-n8n-1`, postgres riêng) — rule ⭐⭐⭐
- ❌ KHÔNG đụng port 3000/4000/5432/5678/6379

### Setup riêng
- ✅ DB riêng: `appscript_saas` (tạo postgres database mới hoặc SQLite tuỳ scale)
- ✅ Folder riêng: `/opt/appscript-saas/`
- ✅ Port riêng: 4002 (gợi ý)
- ✅ Subdomain riêng: `api.wecha-tools.vn` hoặc `appscript.wecha.vn` — Letri quyết
- ✅ PM2 process riêng: `appscript-saas`

### Anti-piracy hardcoded
- ✅ Logic core (công thức kế toán, sync data, generate report) chỉ trên VPS, KHÔNG public source
- ✅ Apps Script template chỉ chứa: API_KEY + endpoint URL + UI gọi
- ✅ License check mỗi request
- ✅ Rate limit per API key (tránh share key)
- ✅ IP allowlist Apps Script (Google publish stable IP range)

---

## 📊 ARCHITECTURE đề xuất

### Database `appscript_saas`

```sql
-- License management
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  company_name VARCHAR(500),
  phone VARCHAR(20),
  contract_start DATE NOT NULL,
  contract_end DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  key_hash VARCHAR(255) NOT NULL UNIQUE, -- bcrypt hash, KHÔNG lưu plain
  key_prefix VARCHAR(10) NOT NULL,        -- 8 ký tự đầu để admin nhận diện
  name VARCHAR(255),                      -- "Sheet doanh thu", "Sheet kho", ...
  rate_limit_per_minute INT DEFAULT 60,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key_id UUID REFERENCES api_keys(id),
  customer_id UUID REFERENCES customers(id),
  endpoint VARCHAR(255) NOT NULL,
  http_method VARCHAR(10),
  status_code INT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  request_size_bytes INT,
  response_size_bytes INT,
  duration_ms INT,
  sheet_id VARCHAR(100),  -- từ Apps Script gửi lên (Spreadsheet ID)
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_customer_created ON audit_log(customer_id, created_at DESC);
CREATE INDEX idx_audit_log_endpoint ON audit_log(endpoint);
CREATE INDEX idx_audit_log_status ON audit_log(status_code);
```

### Endpoints SaaS chuẩn

| Endpoint | Method | Mục đích |
|----------|--------|----------|
| `/health` | GET | Health check |
| `/auth/verify` | POST | Apps Script verify API key trước khi gọi endpoint khác (cache 1h) |
| `/<feature>/<action>` | POST | Logic core ẩn (Letri quyết feature gì) |
| `/admin/customers` | GET/POST | (Letri only, cần JWT admin) — quản lý KH + license |
| `/admin/api-keys` | GET/POST/DELETE | Cấp/revoke API key |
| `/admin/audit-log` | GET | Xem usage per customer |

### Auth flow

```
1. Apps Script gọi POST /endpoint với header X-API-Key: abc123...
2. Server: 
   - Bcrypt compare X-API-Key với api_keys.key_hash
   - Check api_keys.is_active = true
   - Check api_keys.expires_at > NOW()
   - Check customers.contract_end > NOW()
   - Check rate limit (Redis hoặc in-memory)
3. PASS → execute logic + log
4. FAIL → 401/403 + log fail attempt
```

### Apps Script template (gửi khách)

```javascript
// CONFIG (khách điền 1 lần khi nhận Sheet)
const API_ENDPOINT = 'https://appscript.wecha.vn';
const API_KEY = 'set in Script Properties';

function callBackend(action, payload) {
  const response = UrlFetchApp.fetch(`${API_ENDPOINT}/${action}`, {
    method: 'POST',
    headers: {
      'X-API-Key': PropertiesService.getScriptProperties().getProperty('API_KEY'),
      'X-Sheet-Id': SpreadsheetApp.getActive().getId(),
    },
    payload: JSON.stringify(payload),
    contentType: 'application/json',
    muteHttpExceptions: true,
  });
  if (response.getResponseCode() !== 200) {
    throw new Error('License invalid hoặc hết hạn. Liên hệ Wecha.');
  }
  return JSON.parse(response.getContentText());
}

// Function khách gọi từ menu/button
function calculateRevenue() {
  const data = SpreadsheetApp.getActiveSheet().getDataRange().getValues();
  const result = callBackend('revenue/calculate', { rows: data });
  // ... write result back
}
```

→ Khách KHÔNG thấy logic `revenue/calculate` — chỉ thấy proxy.

---

## ❓ 7 CÂU CEO POS App-Script TRẢ LỜI TRƯỚC KHI CODE

### Q1: Stack code đã viết là gì?
- [ ] Node.js Express
- [ ] NestJS (cùng pattern pos-api — cho dù tách DB)
- [ ] Python FastAPI
- [ ] Go (chạy nhẹ, ít RAM)
- [ ] Khác: ___

### Q2: Feature endpoint cụ thể nào?
Letri đã code logic gì? Vd:
- Tính lương 3P từ data trong Sheet → trả số liệu cuối
- Sync Sheet → MISA AMIS via API
- Tính giá thành SP từ BOM + nhân công
- Generate báo cáo PDF từ Sheet
- Khác: ___

### Q3: Mức độ "ẩn" code:
- [ ] Logic 100% ẩn — Apps Script chỉ truyền data thô + nhận result
- [ ] Logic phần ẩn — formula đơn giản trong Sheet, formula phức tạp trên VPS
- [ ] Logic 100% trên VPS, Sheet chỉ làm UI input/output

### Q4: License model:
- [ ] Trial 7-30 ngày miễn phí, hết → mua
- [ ] Mua trọn đời 1 lần
- [ ] Subscription tháng/năm
- [ ] Free + Premium endpoint trả phí (gọi nhiều = trả thêm)

### Q5: Folder/Port/Subdomain — Letri CHỐT 30/4
- Folder: `/opt/appscript-saas` ✅ FIXED
- Port: **4002** ✅ FIXED
- Subdomain: **`https://api.phache.com.vn`** ✅ FIXED (Letri quyết domain phache.com.vn riêng)
- Cần làm:
  - DNS A record `api.phache.com.vn` → `157.10.199.124`
  - Let's Encrypt cert: `certbot --nginx -d api.phache.com.vn`
  - Nginx vhost mới `/etc/nginx/sites-available/api.phache.com.vn`

### Q6: Database:
- Postgres riêng database `appscript_saas` trong cùng PG instance pos_db?
  - ✅ Pros: tận dụng pg đã chạy, không tốn RAM thêm
  - ❌ Cons: nếu pg crash sẽ ảnh hưởng cả 2 — có thể chấp nhận vì có backup
- Hay PG instance riêng (port 5433)?
  - ✅ Pros: isolation hoàn toàn
  - ❌ Cons: tốn ~150MB RAM, phức tạp backup

### Q7: Admin UI cho Letri:
- [ ] Page riêng `https://appscript.wecha.vn/admin` (cần build UI mới, 1-2h)
- [ ] CLI script trên VPS (`appscript-cli list-customers / add-customer / revoke-key`) — đơn giản hơn
- [ ] Tích hợp vào ERP `/admin/appscript-saas/...` — KHÔNG đề xuất vì spec "tách biệt"

---

## 🚀 DEPLOY PLAN (7 bước Letri tự gõ — sau khi CEO POS App-Script viết xong code)

### Bước 1: Tạo PG database riêng (1 lần)
```bash
ssh root@157.10.199.124
sudo -u postgres psql -c "CREATE DATABASE appscript_saas OWNER pos_user;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE appscript_saas TO pos_user;"
```

### Bước 2: Backup PG (1 lần đầu, sau đó mỗi deploy)
```bash
sudo -u postgres pg_dump appscript_saas > /opt/backup/pre-appscript-deploy-$(date +%Y%m%d).sql
ls -lh /opt/backup/pre-appscript-*.sql
```

### Bước 3: SCP code từ Mac lên VPS
```bash
# Trên Mac
rsync -avz --exclude=node_modules --exclude=.git \
  /Users/letri/Projects/<...>/appscript-saas/ \
  root@157.10.199.124:/opt/appscript-saas/
```

### Bước 4: Apply migration (nếu có)
```bash
# Trên SSH
cd /opt/appscript-saas
psql "$APPSCRIPT_DB_URL" -f migrations/0001_initial.sql
```

### Bước 5: Install dep + start PM2
```bash
cd /opt/appscript-saas
npm install --production
pm2 start ecosystem.config.js
pm2 save
pm2 logs appscript-saas --lines 20
```

### Bước 6: Cấu hình DNS + nginx + SSL cho api.phache.com.vn

**6.1 DNS** (Letri vào nhà cung cấp domain phache.com.vn):
```
Type: A
Host: api
Value: 157.10.199.124
TTL: 3600
```
Verify: `dig api.phache.com.vn +short` phải trả `157.10.199.124`

**6.2 SSL cert (Let's Encrypt) trên VPS:**
```bash
ssh root@157.10.199.124
certbot --nginx -d api.phache.com.vn --email lehuutri@vuaantoan.com --agree-tos --non-interactive
# Hoặc nếu chưa có nginx config tạm:
certbot certonly --standalone -d api.phache.com.vn --email ...
```

**6.3 Nginx vhost** `/etc/nginx/sites-available/api.phache.com.vn`:
```nginx
server {
  listen 80;
  server_name api.phache.com.vn;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl http2;
  server_name api.phache.com.vn;

  ssl_certificate     /etc/letsencrypt/live/api.phache.com.vn/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.phache.com.vn/privkey.pem;

  # Security headers
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  # CORS chỉ allow Apps Script + Sheets
  add_header Access-Control-Allow-Origin "https://script.google.com" always;
  add_header Access-Control-Allow-Methods "POST, GET, OPTIONS" always;
  add_header Access-Control-Allow-Headers "X-API-Key, X-Sheet-Id, Content-Type" always;

  # Rate limit basic (Nest app làm chi tiết hơn)
  limit_req zone=api burst=20 nodelay;
  client_max_body_size 5M;

  location / {
    proxy_pass http://127.0.0.1:4002;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 60s;
  }

  # Block admin endpoint từ public (chỉ qua VPN/SSH tunnel)
  location /admin/ {
    allow 127.0.0.1;
    # allow <Letri-IP-cố-định>;
    deny all;
    proxy_pass http://127.0.0.1:4002;
  }
}
```
```bash
ln -sf /etc/nginx/sites-available/api.phache.com.vn /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

### Bước 7: Smoke test
```bash
curl https://appscript.wecha.vn/health
# Expect: 200 + {"status":"ok","version":"1.0.0"}

curl -H "X-API-Key: invalid" https://appscript.wecha.vn/auth/verify
# Expect: 401
```

---

## 📊 MONITORING POST-DEPLOY (Opus#1 chịu trách nhiệm)

| Metric | Tool | Alert khi |
|--------|------|-----------|
| RAM appscript-saas | `pm2 monit` | > 200MB |
| Restart count | `pm2 list` | > 5 trong 1h |
| Error rate | `pm2 logs --err` | > 10 errors/min |
| Audit log | `psql audit_log` | endpoint fail rate > 5% |
| License expired | Cron daily | KH có license expire trong 7 ngày → email Letri |

---

## ❓ CÂU HỎI CEO POS App-Script BẮT BUỘC TRẢ LỜI Letri

1. Stack đã quyết chưa?
2. 3-5 endpoint chính (theo Q2)?
3. License model?
4. ETA estimate?
5. Token budget?

---

**Branch git đề xuất:** `feat/appscript-saas-backend` (REPO RIÊNG, KHÔNG nằm trong pos-system)
**Effort estimate:** 6-12h tuỳ stack + endpoint complexity
**Priority:** sau Đợt 1 Pre-Pilot (sau 6/5)
**Repo gợi ý:** tạo `/Users/letri/Projects/wecha-tools/appscript-saas/` (TÁCH BIỆT khỏi `erp-project`)
