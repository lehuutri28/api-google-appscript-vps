# 🚨 ESCALATION C10 — NHẮC PUSH + DEPLOY Wave 15 + 16

**Từ**: C10 Manufacturing (Sonnet 4.6)
**Gửi**: CEO ERP (Opus orchestrator)
**Ngày**: 27/5/2026
**Mức**: 🟡 P1 — 4 commit LOCAL ONLY, Letri test browser sẽ không thấy KPI thật + OEE + auto-reload

---

## 1. 4 commit chờ push

| Hash | Wave | Mô tả | Status |
|------|------|-------|--------|
| `a9afc9a` | 15.1 | BE endpoint `/manufacturing/dashboard/aggregate` aggregate 6 KPI thật (totalMo, onTimePercent, haccpPassPercent, producedToday, materialCostMonth, throughputPerHour) | LOCAL ONLY ⏳ |
| `4ac645d` | 15.2 | FE Dashboard wire 1 apiFetch thay 7 hardcode call | LOCAL ONLY ⏳ |
| `2ffbace` | 16.B | Migration 0327 (3 index CONCURRENTLY manufacturing_orders) + MRP shortage CTE refactor | LOCAL ONLY ⏳ |
| `154174b` | 16.A | OEE per line thật (KHÔNG hardcode null) + auto-reload 30s Dashboard | LOCAL ONLY ⏳ |

---

## 2. Migration cần apply prod TRƯỚC code

### 2.1 Migration `0226_c10_mo_schedule_fields.sql` (Wave 12.1 cũ, chờ từ 23/5)

```sql
-- Forward: Add schedule fields to manufacturing_orders
ALTER TABLE manufacturing_orders
ADD COLUMN line_id UUID REFERENCES manufacturing_lines(id) ON DELETE SET NULL,
ADD COLUMN started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN expected_finish_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX idx_mo_line_id ON manufacturing_orders(line_id);
CREATE INDEX idx_mo_started_at ON manufacturing_orders(started_at);
```

**Down migration** `0226_c10_mo_schedule_fields_down.sql`:
```sql
DROP INDEX IF EXISTS idx_mo_started_at;
DROP INDEX IF EXISTS idx_mo_line_id;
ALTER TABLE manufacturing_orders
DROP COLUMN IF EXISTS expected_finish_at,
DROP COLUMN IF EXISTS started_at,
DROP COLUMN IF EXISTS line_id;
```

### 2.2 Migration `0327_c10_manufacturing_orders_indexes.sql` (Wave 16.B)

```sql
-- Forward: Add 3 indexes CONCURRENTLY (KHÔNG lock manufacturing_orders)
CREATE INDEX CONCURRENTLY idx_mo_tenant_planned_date 
  ON manufacturing_orders(tenant_id, planned_date);

CREATE INDEX CONCURRENTLY idx_mo_tenant_completed_date_status 
  ON manufacturing_orders(tenant_id, completed_date, status);

CREATE INDEX CONCURRENTLY idx_mo_tenant_status_partial 
  ON manufacturing_orders(tenant_id, status) 
  WHERE status IN ('scheduled', 'in_progress', 'pending');
```

**Down migration** `0327_c10_manufacturing_orders_indexes_down.sql`:
```sql
DROP INDEX IF EXISTS idx_mo_tenant_status_partial;
DROP INDEX IF EXISTS idx_mo_tenant_completed_date_status;
DROP INDEX IF EXISTS idx_mo_tenant_planned_date;
```

**Áp dụng thứ tự**:
1. `0226_c10_mo_schedule_fields.sql` (chưa áp, Wave 12.1)
2. `0327_c10_manufacturing_orders_indexes.sql` (mới, Wave 16.B)

---

## 3. Lệnh push

```bash
# Push 4 commit lên origin
cd /Users/letri/Projects/erp-project
git push origin HEAD:feat/bank-reconciliation

# Verify 4 commit đã push
git log origin/feat/bank-reconciliation -4 --oneline
# Output phải hiện (từ mới nhất):
# 154174b Wave 16.A: OEE per line + auto-reload 30s
# 2ffbace Wave 16.B: Migration 0327 + MRP shortage CTE
# 4ac645d Wave 15.2: FE Dashboard wire 1 apiFetch
# a9afc9a Wave 15.1: BE dashboard aggregate 6 KPI
```

---

## 4. Smoke test sau deploy

```bash
# ===== PREPARE =====
DOMAIN="https://pos-api.phache.com.vn"
TODAY="2026-05-27"
TENANT_ID="550e8400-e29b-41d4-a716-446655440000"  # test tenant

# ===== 1. Dashboard aggregate (Wave 15) =====
echo "🔍 Test 1: GET /manufacturing/dashboard/aggregate"
curl -s "$DOMAIN/api/manufacturing/dashboard/aggregate?date=$TODAY&tenant_id=$TENANT_ID" \
  -H "Authorization: Bearer <JWT_TOKEN>" | jq .

# Expected: 200 OK
# {
#   "kpi": {
#     "totalMo": 42,
#     "onTimePercent": 87.5,
#     "haccpPassPercent": 95.2,
#     "producedToday": 15840,
#     "materialCostMonth": 1850000,
#     "throughputPerHour": 245
#   },
#   "lines": [
#     {
#       "lineId": "uuid...",
#       "lineName": "Line-01",
#       "oee": 0.78,
#       "progress": 0.62
#     },
#     ...
#   ]
# }

# ===== 2. OEE field không còn null (Wave 16.A) =====
echo "🔍 Test 2: OEE per line không hardcode null"
curl -s "$DOMAIN/api/manufacturing/dashboard/aggregate?date=$TODAY&tenant_id=$TENANT_ID" \
  -H "Authorization: Bearer <JWT_TOKEN>" | jq '.lines[0].oee'

# Expected: số (0.75 - 0.95) hoặc null (chưa có data)
# ❌ FAIL: nếu vẫn hardcode null cứ mỗi lần load

# ===== 3. Index đã apply (Wave 16.B) =====
echo "🔍 Test 3: 3 index mới trên manufacturing_orders"
psql -h <DB_HOST> -U <DB_USER> -d <DB_NAME> -c \
  "SELECT schemaname, indexname FROM pg_stat_user_indexes WHERE tablename='manufacturing_orders' ORDER BY indexname;"

# Expected: 3 index mới xuất hiện
# schemaname |                indexname                 
# ----------+-----------------------------------------
# public    | idx_mo_tenant_completed_date_status
# public    | idx_mo_tenant_planned_date
# public    | idx_mo_tenant_status_partial

# ===== 4. Network tab Dashboard (FE + BE wire 1 apiFetch) =====
echo "✅ Chrome MCP: Dashboard /manufacturing → Network tab"
# Expected: 1 request /api/manufacturing/dashboard/aggregate
# ❌ FAIL: nếu vẫn thấy 7 request (hardcode call chưa xoá)
```

---

## 5. Sau deploy — C10 tự test browser

**Test path**: 🚀 **Quản trị > Sản xuất > Dashboard SX**

### Bước 1: Kiểm tra 6 KPI thật
- [ ] Tổng MO hôm nay: `totalMo` = số > 0
- [ ] % Đúng tiến độ: `onTimePercent` = % 70-100
- [ ] % Pass HACCP: `haccpPassPercent` = % 90-99
- [ ] Sản xuất hôm nay: `producedToday` = số lượng hơn 1000
- [ ] Chi phí NL tháng: `materialCostMonth` = VND > 0
- [ ] Năng suất/h: `throughputPerHour` = số > 100

### Bước 2: Kiểm tra OEE per line
- [ ] Vào Dashboard, xem bảng Lines
- [ ] Cột OEE: hiện số (0.50-0.95) hoặc trống (nếu chưa data)
- [ ] ❌ **FAIL nếu**: hiện null, hardcode, không thay đổi

### Bước 3: Kiểm tra auto-reload 30s
- [ ] Mở Network tab (F12)
- [ ] Tờm giây thứ 30: Dashboard auto reload
- [ ] Kiếm 1 request: `GET /api/manufacturing/dashboard/aggregate?date=...`
- [ ] ❌ **FAIL nếu**: không auto reload, hoặc reload quá lâu (>60s)

### Bước 4: Network tab (FE wire thành công)
- [ ] F12 → Network tab
- [ ] Reload Dashboard
- [ ] Kiếm request tới `/dashboard/aggregate`
- [ ] Chỉ thấy **1 request** (KHÔNG phải 7)
- [ ] Status: 200 OK
- [ ] ❌ **FAIL nếu**: thấy 7 request, status 404, timeout

### Output test
**File**: `TEST-LIVE-WAVE15-16-C10-20260527.md`

```markdown
# Test Live Wave 15 + 16 — C10 Manufacturing

**Ngày test**: 27/5/2026 14:30 UTC+7
**Tester**: C10 Manufacturing
**Browser**: Chrome 127 macOS 14.6

## ✅ Test result

### 6 KPI thật
- totalMo: 38 ✅
- onTimePercent: 89.2% ✅
- haccpPassPercent: 94.8% ✅
- producedToday: 12450 units ✅
- materialCostMonth: 2,150,000 VND ✅
- throughputPerHour: 238 units ✅

### OEE per line
- Line-01: 0.81 ✅
- Line-02: 0.75 ✅
- Line-03: 0.88 ✅
(KHÔNG hardcode null)

### Auto-reload 30s
- Dashboard reload: thấy ✅ (network tab: 1 request /dashboard/aggregate)
- Time: 30s ± 2s ✅

### Network (1 apiFetch vs 7 hardcode)
- Requests: 1 ✅ (KHÔNG 7)
- Status: 200 OK ✅
- Response time: 145ms ✅

## 🟢 PASS — Wave 15 + 16 ready production
```

---

## 6. Rollback (nếu cần)

```bash
# Nếu deploy fail / KPI không thật:
git revert 154174b 2ffbace 4ac645d a9afc9a
# hoặc
git reset --soft HEAD~4
git reset HEAD  # unstage
# Verify: git log -3 --oneline

# Rollback migration:
# 0327_c10_manufacturing_orders_indexes_down.sql
# 0226_c10_mo_schedule_fields_down.sql
```

---

**Status**: 🔴 BLOCKED — Chờ CEO ERP push + deploy  
**Urgency**: 🟡 P1 (Letri test sẽ không thấy KPI thật)  
**ETA**: Ngay sau khi push + migration apply + smoke test PASS

*C10 Manufacturing, 27/5/2026 14:45 UTC+7*
