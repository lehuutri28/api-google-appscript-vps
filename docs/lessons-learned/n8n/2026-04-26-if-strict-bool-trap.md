---
date: 2026-04-26
who: C11 N8N AUTOMATION (workflow facebook_chatai_quangcao TFqbKnIKTNPgPxBl)
severity: high
tags: [n8n, if-node, strict-mode, type-validation, ads-loss]
---

# N8N IF v2.2 — strict mode + boolean operator: `=== true` làm fail FALSE branch

## Bối cảnh
Workflow `facebook_chatai_quangcao` active 3 ngày. Letri báo: **100% khách quảng cáo đi nhánh FALSE** dù `referral_info` trả `has_referral_event: true` rõ ràng.

## Sai gì
Node `IF_REFERRAL` config:
```
leftValue:        ={{ $json.has_referral_event === true }}
operator:         boolean / true / singleValue
typeValidation:   strict
```

Expression `{{ ... === true }}` — n8n stringify intermediate value thành **string** `"true"`. Operator `boolean.true` + strict mode yêu cầu **native boolean** type. String "true" ≠ boolean true → fail → đi FALSE branch → khách rớt vào `xem_nhiemvu` thông thường.

## Bằng chứng
- Execution id 660330, 660327 (2026-04-26 12:10): input `{has_referral_event:true, ad_id:"120252072433730112", post_id:"1060056416314589", referral_source:"ADS", message_text:"Địa chỉ học ở đâu?"}`
- Path đi: `face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu` (FALSE branch)

## Hậu quả
- ~50 lead quảng cáo / 3 ngày bị mất bulk consultation
- Mất context post_id → không gửi tin tư vấn theo bài quảng cáo cụ thể
- Telegram alert hot lead không trigger
- ai_closing_log không log gì cho ads branch
- Mất chi phí ads ~25-35k/lead × 50 = 1.2-1.7tr VND lãng phí

## Nguyên nhân gốc
- N8n IF v2.2 strict mode khắc nghiệt với type — expression intermediate khó giữ nguyên type boolean
- Người viết workflow viết `=== true` theo thói quen JS, KHÔNG biết n8n strict mode quirk
- KHÔNG test sample TRUE branch trước khi activate workflow

## Fix
**Option A (đề xuất)**: bỏ `=== true` ở leftValue:
```
leftValue: ={{ $json.has_referral_event }}
```
N8n pass thẳng giá trị field (native boolean) → operator match.

**Option B**: đổi `typeValidation: loose` (cho phép coerce string → boolean).

**Option C**: dùng `string.equals` operator + rightValue=`true`.

Áp dụng qua n8n UI (zero downtime, không SSH), test với 1 sample inbox → verify execution path đi qua nhánh TRUE.

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc khi config IF node:**
1. KHÔNG viết `=== true` / `!== false` trong leftValue khi operator là `boolean.*`
2. LUÔN test IF node với 2 sample (true + false case) TRƯỚC khi activate workflow
3. Khi field source là Code node → return native types `{flag: true}`, KHÔNG `{flag: "true"}`
4. Workflow active production phải có **canary test** 1 message thật để verify branch path

**Hook đề xuất:**
- `.claude/hooks/on-workflow-activate/check-if-strict-bool.sh`: scan workflow JSON tìm pattern `"leftValue":\s*"={{[^}]+===\s*(true|false)\s*}}".*"type":\s*"boolean"` → cảnh báo trước khi activate
- Pre-merge check: workflow JSON có IF node + boolean operator → require test execution log đính kèm

## Reference
- Workflow: `facebook_chatai_quangcao` ID `TFqbKnIKTNPgPxBl` (n8n production)
- Execution log: id 660330, 660327 (2026-04-26 12:10:25 +07)
- Index N8N pitfalls khác: `n8n/_PITFALLS-INDEX.md`
