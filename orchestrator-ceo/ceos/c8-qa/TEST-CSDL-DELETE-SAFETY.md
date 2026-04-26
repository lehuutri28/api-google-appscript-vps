# TEST-CSDL-DELETE-SAFETY — C8 QA

**Date**: 2026-04-24  
**Owner**: C8-QA  
**Spec ref**: `ceos/c6-platform/SPEC-CSDL-DELETE-SAFETY.md`  
**Env**: Local (NOT production). Use env var `CSDL_ID` for test CSDL uuid, `TOKEN` for admin JWT.

---

## 8 TEST CASES

| # | Case | Endpoint | Input | Expected HTTP | Pass Criteria |
|---|------|----------|-------|---|---|
| 1 | List ẩn soft-deleted | GET /api/databases | — | 200 | Response array không chứa item có deleted_at set |
| 2 | Xoá CSDL rỗng (empty) → OK | DELETE /api/databases/:id | {confirm_name:"đúng tên",export_confirmed:true} | 200 | body.deleted_at set + hard_delete_after = deleted_at+30d |
| 3 | Xoá CSDL còn Chi nhánh → block 409 | GET check-dependencies then DELETE | {confirm_name, export_confirmed:true} | 409 | body.can_delete=false + branches>0 + message có "chi nhánh" |
| 4 | Gõ tên sai → 400 | DELETE /api/databases/:id | {confirm_name:"tên sai",export_confirmed:true} | 400 | body.error="CONFIRM_NAME_MISMATCH" |
| 5 | Export .sql.gz tải được | POST /api/databases/:id/export then GET download_url | — | 200 | Content-Type: application/gzip, file size > 0 |
| 6 | Restore trong 30 ngày → OK | POST /api/databases/:id/restore | — | 200 | body.restored_at set; GET list → CSDL xuất hiện lại |
| 7 | Cron hard-delete mock (quá 30 ngày) | POST restore sau deleted_at = now()-31d | — | 410 | body.error="PAST_RESTORE_WINDOW" |
| 8 | Badge "Không làm việc" — không chồng chữ | GET /admin/data-management (browser) | màn hình 375px mobile | 200 + visual | badge text không overflow; responsive 375px/768px/1280px |

---

## CURL SCRIPTS (paste-ready)

```bash
# Setup
export TOKEN="your_admin_jwt_here"
export CSDL_ID="your_test_csdl_uuid_here"
export CSDL_NAME="CSDL Test 2026"
export BASE="https://erp.wecha.vn/api"
# KHÔNG dùng CSDL production thật
```

### TC-1: List → không thấy soft-deleted
```bash
curl -s -H "Authorization: Bearer $TOKEN" "$BASE/databases" | python3 -c "
import json,sys; data=json.load(sys.stdin)
deleted=[x for x in data if x.get('deleted_at')]
print('PASS' if not deleted else f'FAIL: {len(deleted)} soft-deleted visible')
"
```

### TC-2: Export trước → rồi xoá rỗng
```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" "$BASE/databases/$CSDL_ID/export" | python3 -m json.tool
# Sau khi export thành công:
curl -s -X DELETE -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"confirm_name\":\"$CSDL_NAME\",\"export_confirmed\":true}" \
  "$BASE/databases/$CSDL_ID" | python3 -m json.tool
# Expect: deleted_at set
```

### TC-3: Check dependencies (CSDL có Chi nhánh)
```bash
curl -s -H "Authorization: Bearer $TOKEN" "$BASE/databases/$CSDL_ID/check-dependencies" | python3 -c "
import json,sys; d=json.load(sys.stdin)
print('PASS (blocked 409)' if not d.get('can_delete') else 'FAIL: should block')
"
```

### TC-4: Tên sai → 400
```bash
curl -s -w "\nHTTP:%{http_code}" -X DELETE \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"confirm_name":"TÊN SAI XỈ","export_confirmed":true}' \
  "$BASE/databases/$CSDL_ID"
# Expect HTTP:400 + CONFIRM_NAME_MISMATCH
```

### TC-5: Export + download
```bash
EXPORT=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" "$BASE/databases/$CSDL_ID/export")
DL_URL=$(echo $EXPORT | python3 -c "import json,sys; print(json.load(sys.stdin)['download_url'])")
curl -s -w "\nHTTP:%{http_code}\nSize:%{size_download}" -H "Authorization: Bearer $TOKEN" "$BASE$DL_URL" -o /tmp/csdl-export-test.sql.gz
# Expect HTTP:200, Size>0
```

### TC-6: Restore trong 30 ngày
```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" "$BASE/databases/$CSDL_ID/restore" | python3 -c "
import json,sys; d=json.load(sys.stdin)
print('PASS' if d.get('restored_at') else f'FAIL: {d}')
"
# Verify xuất hiện lại:
curl -s -H "Authorization: Bearer $TOKEN" "$BASE/databases" | python3 -c "
import json,sys,os; data=json.load(sys.stdin)
found=[x for x in data if x['id']==os.environ['CSDL_ID']]
print('PASS: CSDL back in list' if found else 'FAIL: not found')
"
```

### TC-7: Cron mock — manual set deleted_at = now()-31d
```bash
# psql -h localhost -U postgres -d erp_dev -c \
#   "UPDATE databases SET deleted_at = NOW() - INTERVAL '31 days' WHERE id = '$CSDL_ID';"
curl -s -w "\nHTTP:%{http_code}" -X POST \
  -H "Authorization: Bearer $TOKEN" "$BASE/databases/$CSDL_ID/restore"
# Expect HTTP:410 + PAST_RESTORE_WINDOW
```

### TC-8: Browser / DOM — badge no overflow
```
# Dùng Chrome DevTools hoặc manual:
# 1. Resize window 375px: F12 → Device toolbar width=375
# 2. Navigate /admin/data-management
# 3. Inspect badge "Không làm việc": classList check truncate / max-w / overflow-hidden
# 4. Không có text overflow lên tên CSDL
# Pass: badge gọn, tên CSDL không bị che
```

---

## UX NAVIGATION — 4-TIER (BUG-UX-020 pattern)

| Tier | Flow | Check | Pass |
|------|------|-------|------|
| ENTRY | Từ /admin/data-management → click Xoá → Modal mở | Modal hiện step 1 (check dependencies) | Modal visible, step 1 active |
| ESCAPE | Nhấn X / ESC trong modal bất kỳ step | Modal đóng, không xoá gì | CSDL vẫn trong list, no API DELETE called |
| JOURNEY | Step 1 Check → Step 2 Export → Step 3 Gõ tên → Step 4 Confirm | Mỗi bước enabled đúng thứ tự | Không skip bước; nút Next disabled nếu chưa xong |
| STANDALONE | Truy cập /admin/data-management/trash trực tiếp | Page load, danh sách trash hiện | HTTP 200, nút Restore, countdown "Còn X ngày" |
| ESCAPE HATCH | /admin/data-management/trash → Back | Về /admin/data-management | Breadcrumb hoặc Back button hoạt động |

---

## PASS/FAIL CRITERIA

- TC-1 to TC-7: All HTTP codes match expected → **PASS**
- TC-8: No visual overflow at 375px/768px/1280px → **PASS**
- UX: All 5 nav checks pass → **PASS**
- **Go condition**: 8/8 TC pass + 5/5 UX pass → C8 signs off for C1 merge
- **No-go**: Any TC 1-4 fail (core safety flow) → block merge

---

*C8-QA · 2026-04-24 · Haiku*
