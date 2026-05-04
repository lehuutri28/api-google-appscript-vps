# BRIEF — Batch 1 — 8 flow ERP automation SIMPLE (haiku tier)

**Date**: 2026-05-04
**Author**: C11 N8N AUTOMATION
**Worker target**: worker-haiku 4.5 (cost ~$0.40 tổng)
**ETA**: 12-16h spread 1 worker, hoặc 4-6h nếu 2 worker song song
**Reference**: `docs/plans/n8n_2026-05-04-22-flow-worker-dispatch-plan.md`

---

## ⚠️ ĐỌC TRƯỚC KHI BUILD (mọi worker BẮT BUỘC)

1. `orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md` (path conventions, security)
2. `.claude/skills/n8n-workflow/SKILL.md` (naming + retry + idempotency + README)
3. `.claude/rules/00-supreme-principles.md` (15 N rules — đặc biệt N9 audit log)
4. 3 lesson trong `docs/lessons-learned/n8n/`:
   - `n8n_2026-04-28-postgres-queryreplacement-array-trap.md`
   - `n8n_2026-05-01-dangling-node-reference-after-rename.md`
   - `n8n_2026-05-02-c11-multiple-ia-violations.md`

## 🛡 NGUYÊN TẮC BẤT BIẾN (Letri 2/5)

- KHÔNG động flow active
- KHÔNG mở UI flow active
- KHÔNG tự active workflow
- File C11: prefix `n8n_` + date + slug

## 📁 PATH LƯU CHUẨN

```
claude/pos-system/n8n/workflows/n8n_wf-NN-<slug>.json
claude/pos-system/n8n/sql/n8n_NNNN_<topic>.sql (nếu cần migration)
orchestrator-ceo/briefs/2026-05-04-BRIEF-N8N-wf-NN-<slug>.md (nếu worker tách)
```

## 🔐 CREDENTIAL REUSE

| Service | n8n credential ID | Tên |
|---|---|---|
| Postgres ERP DB | TODO Letri provide | (cần tạo: phache_pos_db host port 5433) |
| Postgres n8n DB | `2By0AVeOLdPhXh8P` | Postgres-N8N |
| Telegram bot | `12pufKRYmXPSN708` | Telegram-lamhinhdepbot |
| Zalo OA | DB lookup `zalo_oa_config.access_token` (KHÔNG hardcode) |

## ⚙ SETTINGS BẮT BUỘC mọi node có thể fail

```json
{
  "retryOnFail": true,
  "maxTries": 3,
  "waitBetweenTries": 5000,
  "onError": "continueErrorOutput"
}
```

→ Trong UI: tab Settings của node → bật **On Error: Continue (using error output)** + **Retry On Fail**.

## 📊 AUDIT LOG (rule N9 — BẮT BUỘC)

Mọi flow kết thúc → INSERT vào `workflow_executions`:
```sql
INSERT INTO workflow_executions (
  id, tenant_id, workflow_id, workflow_name, workflow_version,
  trigger_type, status, started_at, finished_at, duration_ms,
  total_steps, successful_steps, failed_steps, output
) VALUES (...);
```

---

# BRIEF #1 — wf-53 Customer RFM Scoring

**Mục đích**: Mỗi 3h sáng, tính lại điểm RFM cho mọi khách → cập nhật `customer_segments.rfm_score` để CRM phân loại VIP/normal/inactive.

**Trigger**: Cron `0 3 * * *` (3:00 daily)

**Steps**:
1. Schedule Trigger
2. Postgres SELECT khách có order trong 90 ngày + count + sum:
   ```sql
   SELECT
     customer_id,
     EXTRACT(DAY FROM NOW() - MAX(created_at)) AS recency_days,
     COUNT(*) AS frequency,
     SUM(total_amount) AS monetary
   FROM orders
   WHERE status = 'completed' AND created_at > NOW() - INTERVAL '90 days'
   GROUP BY customer_id;
   ```
3. Code node tính RFM score (1-5 cho mỗi R/F/M, tổng 3-15):
   - Recency: <7d=5, 7-14d=4, 14-30d=3, 30-60d=2, >60d=1
   - Frequency: >=10=5, 5-9=4, 3-4=3, 2=2, 1=1
   - Monetary: >=5tr=5, 1-5tr=4, 500k-1tr=3, 200-500k=2, <200k=1
4. Postgres UPSERT `customer_segments`:
   ```sql
   INSERT INTO customer_segments (customer_id, rfm_score, r, f, m, computed_at)
   VALUES ($1, $2, $3, $4, $5, NOW())
   ON CONFLICT (customer_id) DO UPDATE
   SET rfm_score = $2, r = $3, f = $4, m = $5, computed_at = NOW();
   ```
5. Telegram báo cáo: tổng số khách classified + breakdown 5 tier

**Failure modes**:
- Postgres timeout → retry 3 lần
- Customer count 0 → vẫn báo Telegram "Hôm nay 0 khách RFM"

**Test plan** (5 case):
1. Khách mua hôm qua 3 lần 1tr → R=5, F=3, M=4, score=12
2. Khách mua 50 ngày trước 1 lần 100k → R=2, F=1, M=1, score=4
3. Khách 0 đơn → KHÔNG xuất hiện trong query
4. Khách order status=cancelled → KHÔNG count
5. 1000 khách → query < 5s

**Output file**: `claude/pos-system/n8n/workflows/n8n_wf-53-customer-rfm-scoring.json`

**Cost**: $0 (DB query + Telegram free)

---

# BRIEF #2 — wf-54 Care Reminder 7d/30d/60d

**Mục đích**: 6h sáng tìm khách mua đúng N ngày trước (7/30/60) → gửi Zalo OA reminder chăm sóc.

**Trigger**: Cron `0 6 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT 3 nhóm khách:
   ```sql
   SELECT customer_id, total_amount, product_name,
     CASE
       WHEN created_at::date = (NOW() - INTERVAL '7 days')::date THEN '7d'
       WHEN created_at::date = (NOW() - INTERVAL '30 days')::date THEN '30d'
       WHEN created_at::date = (NOW() - INTERVAL '60 days')::date THEN '60d'
     END AS milestone
   FROM orders o JOIN order_items oi ON oi.order_id = o.id
   WHERE o.status = 'completed' AND o.created_at::date IN (
     (NOW() - INTERVAL '7 days')::date,
     (NOW() - INTERVAL '30 days')::date,
     (NOW() - INTERVAL '60 days')::date
   );
   ```
3. Loop từng khách:
   - Lookup `customer.zalo_user_id` từ `customers` table
   - IF zalo_user_id NULL → skip
   - HTTP POST Zalo OA send message theo template:
     - 7d: "Cảm ơn anh/chị đã mua {product}, sản phẩm dùng tốt chứ?"
     - 30d: "Đã 1 tháng anh/chị mua {product}, có gì cần hỗ trợ không ạ?"
     - 60d: "Anh/chị có muốn mua thêm {product} không? Em ưu đãi 10%"
4. Log gửi vào `care_reminders` table

**Cred Zalo**: lookup `zalo_oa_config.access_token` runtime (KHÔNG hardcode)

**Test plan**: 5 case
- Khách mua 7d trước → gửi message 7d
- Khách mua 30d trước → gửi message 30d
- Khách không có zalo_user_id → skip
- Khách 7d không tồn tại → quiet (không gửi)
- API Zalo 429 → retry 3 lần

**Output**: `n8n_wf-54-care-reminder-7d-30d-60d.json`

---

# BRIEF #3 — wf-57 HACCP Daily Check

**Mục đích**: 22h đêm check log HACCP today của mỗi branch → alert nếu chưa làm.

**Trigger**: Cron `0 22 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT branches có HACCP profile:
   ```sql
   SELECT b.id, b.name FROM branches b WHERE b.haccp_required = true;
   ```
3. Loop branches:
   - Postgres SELECT count log HACCP today:
     ```sql
     SELECT COUNT(*) FROM haccp_logs WHERE branch_id = $1 AND log_date = CURRENT_DATE;
     ```
   - IF count = 0 → flag missing
4. Telegram báo nhóm quản lý F&B:
   - "🚨 HACCP today thiếu log: <branch_list>"
5. INSERT `haccp_alert_log` để theo dõi

**Test**: 5 case (đầy đủ / thiếu 1 branch / thiếu 3 / branch không required / table empty)

**Output**: `n8n_wf-57-haccp-daily-check.json`

---

# BRIEF #4 — wf-72 Daily Waste Report

**Mục đích**: 23h SUM waste today + KPI lãng phí → Telegram quản lý.

**Trigger**: Cron `0 23 * * *`

**Steps**:
1. Schedule
2. Postgres aggregate:
   ```sql
   SELECT branch_id, SUM(quantity_wasted) AS qty, SUM(cost_wasted) AS cost
   FROM waste WHERE waste_date = CURRENT_DATE GROUP BY branch_id;
   ```
3. Code tính KPI: cost_wasted / total_revenue today * 100% = waste_rate
4. Telegram format:
   ```
   📊 BÁO CÁO LÃNG PHÍ {date}
   - Branch CT: 5kg / 250k (rate 0.8%)
   - Branch HCM: 12kg / 600k (rate 1.5%) ⚠️
   - TỔNG: 17kg / 850k (1.1% doanh thu)
   ```
5. Alert nếu rate > 2% bất kỳ branch

**Output**: `n8n_wf-72-daily-waste-report.json`

---

# BRIEF #5 — wf-64 Certificate Alert (CCHN/giấy phép)

**Mục đích**: Hàng ngày check certificates hết hạn 30/60/90 ngày → Telegram nhắc gia hạn.

**Trigger**: Cron `0 8 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT 3 nhóm:
   ```sql
   SELECT id, name, owner, expiry_date,
     EXTRACT(DAY FROM expiry_date - CURRENT_DATE) AS days_left
   FROM certificates
   WHERE expiry_date - CURRENT_DATE IN (
     INTERVAL '30 days', INTERVAL '60 days', INTERVAL '90 days'
   ) AND status = 'active';
   ```
3. Telegram alert mỗi cert tách dòng

**Output**: `n8n_wf-64-certificate-expiry-alert.json`

---

# BRIEF #6 — wf-65 Asset Warranty Alert

**Mục đích**: Mỗi tuần check assets warranty < 30 ngày → Telegram bộ phận tài sản.

**Trigger**: Cron `0 9 * * 1` (thứ 2 hàng tuần)

**Steps**:
1. Schedule
2. Postgres SELECT:
   ```sql
   SELECT id, name, warranty_end_date FROM assets
   WHERE warranty_end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
   AND warranty_status = 'active';
   ```
3. Telegram list

**Output**: `n8n_wf-65-asset-warranty-alert.json`

---

# BRIEF #7 — wf-66 Stock Audit Reminder

**Mục đích**: Daily 8h flag branch chưa audit kho > 90 ngày → Telegram quản lý.

**Trigger**: Cron `0 8 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT branch + last_audit:
   ```sql
   SELECT b.id, b.name, MAX(sa.audit_date) AS last_audit,
     EXTRACT(DAY FROM CURRENT_DATE - MAX(sa.audit_date)) AS days_since
   FROM branches b LEFT JOIN stock_audits sa ON sa.branch_id = b.id
   GROUP BY b.id, b.name
   HAVING MAX(sa.audit_date) IS NULL OR
          MAX(sa.audit_date) < CURRENT_DATE - INTERVAL '90 days';
   ```
3. Telegram alert

**Output**: `n8n_wf-66-stock-audit-reminder.json`

---

# BRIEF #8 — wf-67 LMS Reminder Học Viên

**Mục đích**: 8h sáng nhắc học viên enrolled chưa hoàn thành 7 ngày qua Zalo OA.

**Trigger**: Cron `0 8 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT enrollments:
   ```sql
   SELECT e.user_id, e.course_id, c.name AS course_name, c.zalo_user_id
   FROM lms_enrollments e
   JOIN courses c ON c.id = e.course_id
   JOIN customers u ON u.id = e.user_id
   WHERE e.status = 'in_progress'
     AND e.last_activity_at < NOW() - INTERVAL '7 days'
     AND u.zalo_user_id IS NOT NULL;
   ```
3. Loop → Zalo OA send: "Anh/chị đăng ký khóa {course_name} đã 7 ngày chưa học. Em hỗ trợ gì không?"
4. Log `lms_reminder_log`

**Output**: `n8n_wf-67-lms-reminder-7d-inactive.json`

---

## 📋 CHECKLIST WORKER GIAO LẠI

Mỗi flow worker giao:
- [ ] File JSON `claude/pos-system/n8n/workflows/n8n_wf-NN-<slug>.json` (validate JSON OK)
- [ ] Tags: `production` + `domain:<x>` + `criticality:<level>`
- [ ] Mọi node có thể fail bật retry + onError
- [ ] Test plan 5 case ghi inline trong sticky note
- [ ] README inline trong workflow (sticky note đầu flow)
- [ ] TASK_LOG entry [C11-NNN AUDIT-PRE-CODE] + [C11-NNN KẾT_QUẢ]
- [ ] Commit branch `n8n/<NN>-<slug>`

## 🚦 SAU KHI 8 FLOW XONG

C11 (em) sẽ:
1. Review từng flow + chạy thử trên local n8n container
2. Tổng hợp catalog wiki sau khi Letri test OK
3. Spawn batch 2 (11 medium flow)

---

*C11 — Brief Batch 1 — 2026-05-04*
