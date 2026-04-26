# Loki Queries Cheatsheet — Grafana Explore

Mở Grafana → Explore → Chọn datasource "Loki" → Paste query vào ô LogQL:

---

### 1. API error gần nhất

```logql
{app="pos-api"} |= "ERROR"
```

> Hiển thị tất cả log dòng chứa "ERROR" từ pos-api (stdout + stderr đều được capture).

---

### 2. Web 5xx

```logql
{app="pos-web"} |= "500"
```

> Tìm lỗi HTTP 500 trong log pos-web. Mở rộng: thay "500" bằng "502" hoặc "503" để tìm upstream errors.

---

### 3. Nginx 4xx (client error)

```logql
{job="nginx"} |~ " 4[0-9][0-9] "
```

> Regex match status code 400-499 trong nginx access log. Dùng để phát hiện bot scan, bad request, unauthorized.

---

### 4. Nginx 5xx (server error)

```logql
{job="nginx"} |~ " 5[0-9][0-9] "
```

> Regex match status code 500-599. Alert khi rate tăng đột biến.

---

### 5. pos-api warning JSON structured

```logql
{app="pos-api"} | json | level="warn"
```

> Parse log JSON và filter theo field `level`. Yêu cầu pos-api output JSON logs (winston/pino format).
> Nếu log không phải JSON, dùng: `{app="pos-api"} |= "warn"` thay thế.

---

### 6. Postgres slow query / error

```logql
{job="postgres"} |= "ERROR"
```

> Log lỗi từ PostgreSQL 14 host. Xem thêm: `|= "FATAL"`, `|= "duration:"` để tìm slow queries.

---

### 7. pos-api error log (stderr riêng)

```logql
{app="pos-api", log_type="error"} != ""
```

> Đọc từ pm2-logs/pos-api-error.log (stderr). Hữu ích khi lỗi không xuất hiện trong stdout.

---

## Bookmark nhanh

1. Paste query vào Explore
2. Chọn time range (Last 1h / Last 24h)
3. Click **"Share"** (icon trên toolbar) → Copy URL → Save vào browser bookmark

## Rate query (đếm error/phút)

```logql
sum(rate({app="pos-api"} |= "ERROR" [5m])) by (app)
```

> Dùng trong panel "Logs rate" để alert khi error spike.
