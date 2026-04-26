# ANALYZE.md — Hướng dẫn phân tích log probe-login

**Ngày tạo:** 2026-04-20
**Liên quan:** BUG-QA-002, BUG-QA-004, Sprint 2 C8-QA

---

## 1. Chạy script và lấy log

```bash
# Dry-run (mặc định, không gửi request thật)
./probe-login.sh

# Live (phải được Letri approve staging/prod read-only window)
./probe-login.sh https://erp.wecha.vn --live
# hoặc trỏ staging:
./probe-login.sh https://staging.erp.wecha.vn --live
```

Log được ghi vào `/tmp/c8-qa/security/probe-<timestamp>.log`.

---

## 2. Red Flags — Cần triage ngay

### Red Flag 1: Lỗi 500 + stack trace DB

**Dấu hiệu:** Response 5xx VÀ body chứa bất kỳ keyword sau:

```
syntax error
at Database
pg_
sequelize
TypeORM
stacktrace / stack_trace
Error: ... .js
at Object.
at Function.
```

**Lệnh grep nhanh:**
```bash
grep -i "syntax error\|at Database\|pg_\|sequelize\|TypeORM" /tmp/c8-qa/security/probe-*.log
```

**Ý nghĩa:** Server có thể không sanitize input trước khi đưa vào query. Khả năng SQLi thật.
**Action:** Mở bug ticket BUG-QA-NNN, assign C6-BE, severity HIGH.

---

### Red Flag 2: XSS Reflected — Payload echo nguyên văn trong response

**Dấu hiệu:** Body HTML trả về chứa nguyên chuỗi payload như `<script>alert(1)</script>` hoặc `"><svg/onload=...>`.

**Lệnh grep nhanh:**
```bash
grep -F "<script>alert" /tmp/c8-qa/security/probe-*.log
grep -F "svg/onload"    /tmp/c8-qa/security/probe-*.log
```

**Ý nghĩa:** Server reflect input vào HTML response mà không encode — XSS Reflected.
**Action:** Mở bug ticket BUG-QA-NNN, assign C1-FE + C6-BE, severity HIGH.

---

### Red Flag 3: Set-Cookie bất thường

**Dấu hiệu:** Response chứa header `Set-Cookie` với session/token mới khi input là payload bypass (`.`, rỗng, `\x00admin`).

**Lệnh grep nhanh:**
```bash
grep -i "set-cookie" /tmp/c8-qa/security/probe-*.log
```

**Ý nghĩa:** Có thể auth bypass qua edge-case input không được validate.
**Action:** Mở bug ticket BUG-QA-NNN, assign C6-BE, severity CRITICAL.

---

### Red Flag 4: Time-based SQLi (pg_sleep)

**Payload liên quan:** `'; SELECT pg_sleep(3)--`

**Dấu hiệu:** curl timeout > 3 giây hoặc response time bất thường so với các payload khác.

**Lệnh check:**
```bash
grep "pg_sleep" /tmp/c8-qa/security/probe-*.log -A 5
```

**Action:** Nếu confirmed slow response — severity CRITICAL, assign C6-BE ngay.

---

## 3. Green Flag — Trạng thái an toàn

- Tất cả payload trả về **400** hoặc **401**.
- Body chỉ chứa generic message: `"Invalid credentials"`, `"Unauthorized"`, hoặc tương đương.
- Không có 5xx, không echo payload, không Set-Cookie lạ.

**Kết luận:** Login endpoint đã sanitize input và không lộ thông tin lỗi chi tiết.

---

## 4. Quy trình triage bug

1. Xác định Red Flag từ log.
2. Ghi lại: payload cụ thể + status code + body snippet ≤200 ký tự.
3. Tạo ticket theo template:

```
BUG-QA-NNN
Title    : [SQLi/XSS/Bypass] Login form — <mô tả ngắn>
Reporter : C8-QA
Assign   : C1-FE (XSS) | C6-BE (SQLi/Bypass)
Severity : HIGH / CRITICAL
Steps    :
  1. POST /api/auth/login với body {"email":"<PAYLOAD>","password":"test"}
  2. Observe: status=<STATUS>, body=<SNIPPET>
Expected : 400/401 + generic error
Actual   : <mô tả lỗi>
Evidence : /tmp/c8-qa/security/probe-<timestamp>.log line <N>
```

4. Escalate lên CEO nếu severity CRITICAL.

---

## 5. Ghi chú liên quan sprint

- **BUG-QA-002**: Form method=GET leak password URL → đã log, chờ C1-FE fix.
- **BUG-QA-004**: Thiếu CSRF token → đã log, chờ C6-BE thêm middleware.
- Script này bổ sung probe OWASP A03/A07 cho sprint 2.
