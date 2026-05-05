# BRIEF: AI Voice Order Vietnamese — Implementation Plan

> ADR: 0039
> Date: 2026-05-04
> Author: Worker Sonnet 4.6
> Status: Chờ Opus CEO approve + Letri ACK cost + account setup

---

## 1. Tóm tắt

Xây hệ thống AI Voice Order (AIVO) để KH đặt hàng qua điện thoại mà không cần NV CSKH nhận tay.
Dự kiến giảm 60% workload CSKH + tăng đơn ngoài giờ 30%.

**Stack chính:**
- Stringee (telephony VN)
- FPT.AI (Speech-to-Text Vietnamese)
- Python FastAPI tái dùng từ ADR-0024 (NLU + entity extraction)
- NestJS voice module mới
- n8n 5 workflow
- SMS VietQR confirm

---

## 2. Effort & Timeline

**Tổng: 6-8 tuần**

| Tuần | Việc | Owner |
|------|------|-------|
| 1 | Setup Stringee dev account + webhook skeleton NestJS | C3 AI + Letri (đăng ký) |
| 2 | FPT.AI STT integration + voice_calls + voice_intents schema | C3 AI |
| 3 | Python NLU intent detection endpoint + SKU matching | C3 AI |
| 4 | voice_extracted_orders + SMS confirm flow + VietQR | C2 Commerce + C11 N8N |
| 5 | Admin dashboard API + IVR menu config | C2 Commerce |
| 6 | n8n workflows (5 flows) + handoff Slack notify | C11 N8N |
| 7 | Parallel run testing + accuracy tuning | C3 AI + QA |
| 8 | Cutover + monitoring + KPI baseline | Ops + C3 AI |

---

## 3. Migration Numbers

8 bảng mới — cần Opus CEO confirm số migration không conflict:

| Migration # | Bảng tạo | Ghi chú |
|-------------|---------|---------|
| 0318 | voice_calls | Table gốc + index |
| 0319 | voice_intents | FK → voice_calls |
| 0320 | voice_ivr_menus | Standalone config |
| 0321 | voice_extracted_orders | FK → voice_calls, orders |
| 0322 | voice_handoffs | FK → voice_calls, users |
| 0323 | voice_models | Model registry |
| 0324 | voice_call_quality_metrics | FK → voice_calls, orders |
| 0325 | voice_call_recordings | FK → voice_calls, audit constraint |

**Cần Opus verify:** 0318-0325 không conflict với migrations hiện tại.

---

## 4. Coordination

### C3 AI (Python FastAPI Service)
- Thêm 2 endpoint mới vào ADR-0024 service: `/voice/extract-intent` và `/voice/extract-order`
- Integrate FPT.AI SDK + Whisper fallback
- Custom vocabulary training với SKU catalog Wecha (~2000 SKU)
- Accuracy benchmark target: STT 91%, intent 87%, SKU match 84%

### C2 Commerce (NestJS)
- Module mới: `apps/api/src/modules/voice/`
  - `voice-webhook.controller.ts`
  - `voice-call.service.ts` (state machine)
  - `voice-order.service.ts` (confirm + create)
  - `voice-admin.controller.ts`
  - `voice-customer.controller.ts`
- Integrate với `commerce/orders` khi KH confirm
- Link với ADR-0008 Loyalty (cộng điểm)

### C11 N8N
Tạo 5 workflows:
1. `voice-sms-confirmation` — trigger khi extracted_orders.status=pending_confirmation → gửi SMS
2. `voice-handoff-notify` — trigger khi handoffs INSERT → Slack #cskh-alert
3. `voice-order-created` — trigger khi order confirmed → notify warehouse + CSKH
4. `voice-recording-purge` — cron 2h sáng daily → xóa recording >= 90 ngày
5. `voice-quality-weekly` — cron thứ Hai 7h → aggregate metrics → email Letri

### Letri (Cần action)
3 việc phải làm trước khi dev bắt đầu:

1. **Đăng ký Stringee account** → https://developer.stringee.com
   - Mua số VN hotline 1800-xxxx (~1-3tr/tháng)
   - Cung cấp App ID + Secret cho C3 AI

2. **Đăng ký FPT.AI account** → https://fpt.ai
   - Gói Speech-to-Text, estimate 500-1000 phút/ngày
   - Cung cấp API Key cho C3 AI

3. **ACK cost** (xem mục 5)

---

## 5. Cost Estimate

### Chi phí hàng tháng (sau khi go-live)

| Hạng mục | Estimate | Ghi chú |
|---------|---------|---------|
| FPT.AI STT | 2-4tr/tháng | 500đ/phút × 4000-8000 phút/tháng |
| Stringee telephony | 1-2tr/tháng | 400đ/phút + số hotline |
| Python AI service GPU | 1-2tr/tháng | Reuse VPS ADR-0024, tăng spec |
| SMS (confirm) | 200-500k/tháng | 500-1000đ/SMS × 1000-500 SMS/tháng |
| S3 audio storage | 200-500k/tháng | 90-day retention ~10GB/tháng |
| **Total** | **4-8tr/tháng** | Tăng dần theo volume |

### Chi phí setup (one-time)

| Hạng mục | Estimate |
|---------|---------|
| Dev effort (6-8 tuần, 3 CEO) | Internal cost |
| FPT.AI custom vocabulary training | 0 (tự làm) |
| Whisper fine-tune GPU time | ~500k |
| **Total one-time** | **~500k + internal dev** |

### ROI estimate

- Giảm 60% NV nhận đơn tương đương 1-2 NV CSKH = tiết kiệm ~10-20tr/tháng lương
- Tăng 30% đơn ngoài giờ = ~3-5tr/tháng doanh thu thêm
- **Payback: < 2 tháng sau go-live**

---

## 6. Test Cases (8 case)

| # | Scenario | Expected | Pass Criteria |
|---|---------|---------|--------------|
| TC01 | KH đặt 1 SKU quen thuộc, phát âm chuẩn | Intent=order, SKU match, SMS gửi | SKU match confidence > 0.85 |
| TC02 | KH đặt 3 SKU + 1 SKU không tồn tại | items[3].error=sku_not_found, unresolved=1 | Handoff KHÔNG xảy ra, SMS vẫn gửi với 3 SKU đã biết + note |
| TC03 | KH nói không rõ, confidence 0.45 | Handoff to agent | voice_handoffs INSERT trong < 5s |
| TC04 | KH hỏi đơn hàng (tracking) | Intent=tracking, trả order status | SMS tracking link gửi |
| TC05 | KH khiếu nại | Intent=complaint, auto_handoff=true | Handoff ngay, Slack notify |
| TC06 | KH gọi ngoài 22h, chọn AI | Flow AI bình thường | out_of_hours flag set, flow vẫn hoạt động |
| TC07 | KH confirm qua SMS link | Order tạo trong commerce/orders | order.id không null, loyalty cộng điểm |
| TC08 | Recording retention purge | Sau 90 ngày, deleted_at set, audio_url_encrypted null | Cron chạy, log audit ghi nhận |

---

## 7. Handoff Rules mặc định (config qua API)

```json
{
  "intent_confidence_threshold": 0.75,
  "extraction_confidence_threshold": 0.70,
  "max_retry_before_handoff": 2,
  "out_of_hours_action": "ai_only",
  "complaint_auto_handoff": true,
  "sku_not_found_threshold": 2,
  "handoff_queue": "cskh_general",
  "business_hours": {
    "start": "08:00",
    "end": "22:00",
    "timezone": "Asia/Ho_Chi_Minh",
    "days": ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
  }
}
```

---

## 8. Parallel Run Protocol (Tuần 7)

Để đảm bảo không mất đơn trong giai đoạn test:

1. **Semaphore flag** `AIVO_PARALLEL_RUN=true` → AI xử lý nhưng KHÔNG gửi SMS
2. NV CSKH nhận đơn bình thường
3. So sánh AI output vs NV nhập: track accuracy thực tế
4. Sau 5 ngày, nếu accuracy >= 85% → set `AIVO_LIVE=true`
5. NV CSKH vẫn standby cho handoff

---

## 9. Chờ Opus CEO Duyệt

1. Sprint assign: C3 AI + C2 Commerce bắt đầu tuần nào?
2. Confirm migration 0318-0325 không conflict
3. Forward Letri: cần đăng ký Stringee + FPT.AI account trước tuần 1
4. Letri ACK: budget 4-8tr/tháng vận hành
5. Quyết định: Số hotline 1800-xxxx mua qua Stringee hay từ nhà mạng riêng?

---

## 10. Dependencies với ADR khác

| ADR | Dependency |
|-----|-----------|
| ADR-0002 | Commerce orders: tạo order khi voice confirm |
| ADR-0008 | Loyalty: cộng điểm voice order |
| ADR-0020 | Customer Service: complaint → ticket trong ADR-0020 |
| ADR-0021 | Marketing Automation: trigger campaign khi order từ voice |
| ADR-0024 | Python AI service: tái dùng, thêm 2 endpoint voice |
| ADR-0029 | LMS N8N: các workflow mới (5 flow) |
