# BRIEF — Cron 7h sáng tự gửi lời chúc sinh nhật KH qua Zalo OA

**Người brief**: Opus CEO ERP (session 2/5/2026)
**Người duyệt**: Letri (đã chốt 4 thứ ngày 2/5)
**Người triển khai**: CEO C11 (n8n) — KHÔNG phải em vì rule 57 cấm động n8n Docker
**Priority**: MEDIUM — defer 1 tuần sau pilot HCM 6/5 ổn

## 🎯 Letri đã chốt 4 thứ (2/5/2026)

| # | Quyết định |
|---|-----------|
| 1 | **Kênh:** Zalo OA paid plan (gửi được cả KH chưa quan tâm OA — Zalo OA Premium / Smart Mass) |
| 2 | **Template:** Em đã soạn (paste bên dưới + 2 mã KM) |
| 3 | **Voucher:** `BIRTHDAY-TRA` 5% trà + `BIRTHDAY-COURSE` 10% khoá học (đã có SQL: [docs/seeds/2026-05-02-create-birthday-promotions.sql](../../docs/seeds/2026-05-02-create-birthday-promotions.sql)) |
| 4 | **Giờ gửi:** 7h sáng hàng ngày |

## 📋 Phase A — đã DONE (em làm 2/5)

✅ Birthday widget trên `/admin/crm` — list KH sinh nhật + nút Copy/Gửi tay
✅ BE endpoint `POST /customer-crm/birthdays/:id/greet` ghi timeline
✅ Template lời chúc đã có 2 mã KM
✅ SQL tạo 2 promotion sẵn sàng (chờ Letri apply)

## 📋 Phase B — TODO (CEO C11 wire)

### B1 — ERP cron job tạo "queue draft" 7h sáng (em làm sau pilot)

**File em sẽ tạo:** `apps/api/src/modules/customer-crm/birthday-cron.service.ts`

```typescript
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class BirthdayCronService {
  // 7h sáng mỗi ngày, múi giờ Asia/Ho_Chi_Minh
  @Cron('0 7 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async sendBirthdayGreetings() {
    // 1. Query KH sinh nhật hôm nay (chưa greet today)
    const list = await this.crmService.getBirthdaysToday(VUA_AN_TOAN_TENANT);
    const need = list.filter(c => !c.greetedToday);

    // 2. Mỗi KH:
    for (const kh of need) {
      // a. Insert vào table queue mới `birthday_queue`:
      //    { customer_id, channel: zalo|sms|email, status: 'pending', message, created_at }
      // b. Phát event 'birthday.queued' (n8n workflow nghe webhook hoặc poll)
    }
  }
}
```

**Bảng mới cần migration:** `birthday_queue` để n8n poll

### B2 — n8n workflow gửi Zalo OA (CEO C11 build)

**Workflow path:** `n8n/workflows/wf-XX-birthday-zalo-oa-cron.json`

**Trigger options (CEO C11 chọn):**
- (a) **Cron node n8n** chạy 7h05 (sau ERP cron 7h00) → query `birthday_queue` qua psql node → loop gửi Zalo OA → callback POST `/customer-crm/birthdays/:id/greet?channel=zalo&auto=true`
- (b) **Webhook trigger** ERP push event `birthday.queued` → n8n nhận → gửi Zalo OA → callback

→ Recommend (a) đơn giản hơn, không cần ERP code webhook.

**Zalo OA API CEO C11 cần:**
- Access token Zalo OA Premium (anh Letri cấp)
- Template message ID đã được Zalo duyệt (CEO C11 submit lên Zalo OA Console)
- API endpoint: `https://openapi.zalo.me/v3.0/oa/message/template`

**Body Zalo template:**
```json
{
  "recipient": { "user_id": "<zalo_user_id_or_phone>" },
  "message": {
    "template_id": "<TEMPLATE_ID_DUYỆT>",
    "template_data": {
      "ten_khach": "<fullName>",
      "ma_tra": "BIRTHDAY-TRA",
      "ma_course": "BIRTHDAY-COURSE"
    }
  }
}
```

**Zalo OA template em đề xuất submit (CEO C11 paste lên Zalo Console duyệt):**

```
🎂 {{ten_khach}} ơi, Wecha thân chúc sinh nhật vui vẻ, sức khỏe dồi dào!

Tặng riêng anh/chị 2 mã ưu đãi sinh nhật hôm nay:

🍵 Mã {{ma_tra}} — giảm 5% mua trà các loại
📚 Mã {{ma_course}} — giảm 10% khoá học pha chế

(Áp dụng đến hết ngày sinh nhật)

Hẹn gặp anh/chị tại quầy nhé! 💚
```

### B3 — Fallback channel cho KH không có Zalo

- Thứ tự thử: Zalo OA → Email → SMS → SKIP
- KH chỉ có SĐT không Zalo: dùng SMS gateway (cần cấu hình riêng — defer)
- KH chỉ có email: dùng template HTML đơn giản

### B4 — Audit log

Mỗi lần gửi xong (success hoặc fail):
- INSERT customer_timeline `interaction_type=zalo|sms|email`, `reference_type=birthday_greeting`, `status=resolved`, `direction=outbound`, content có cả template + 2 mã KM
- Cron 8h sáng chạy report đếm: tổng KH sinh nhật / đã gửi Zalo / đã gửi SMS / fail / skip → email anh Letri

## 📅 Timeline đề xuất

| Ngày | Việc | Người |
|------|------|-------|
| 2/5 (DONE) | Phase A widget + template + SQL promotion | Em |
| 6-11/5 | Pilot HCM ổn | Letri smoke |
| 12/5 | Letri SSH apply SQL promotion (sau khi verify category UUID đúng) | Letri |
| 13-15/5 | Em code cron `BirthdayCronService` + table `birthday_queue` (deploy chung wave A 12/5 hoặc wave riêng) | Em |
| 13-15/5 | CEO C11 build n8n workflow + submit Zalo template duyệt | CEO C11 |
| 16/5 | Test e2e với 1 KH test (anh tạo KH có birthday=hôm nay) | Letri + em + CEO C11 |
| 17/5+ | Live — auto chạy 7h sáng mỗi ngày | Tự động |

## 🛡️ Memory rules tuân thủ

- ⭐⭐⭐ rule 57: KHÔNG động n8n Docker — em chỉ tạo cron ERP + table queue, n8n workflow CEO C11 build qua UI n8n.io thay vì sửa container.
- ⭐⭐ rule 38: Security/stability ASK — Letri đã chốt 4 thứ, em làm theo.
- ⭐⭐⭐ rule 2: KHÔNG paste Zalo OA token rõ — Letri tự paste qua n8n UI khi setup credential.
- ⭐⭐⭐ rule 53: HYBRID deploy — code thêm (table mới + cron mới), KHÔNG sửa cron cũ.

## 📤 Câu hỏi gửi CEO C11 (Letri forward)

1. CEO đã có Zalo OA Premium / Smart Mass token chưa? Anh Letri cấp khi nào?
2. Có muốn em tạo bảng `birthday_queue` hay CEO C11 query trực tiếp `customer_timeline` (nơi em ghi `reference_type='birthday_greeting'` + `status='open'`)?
3. Workflow n8n trigger: cron 7h05 (option a) hay webhook ERP (option b)?
4. SMS fallback: CEO có SMS gateway tích hợp sẵn (vd Speedsms, Twilio) hay defer?

→ CEO C11 trả lời qua TASK_LOG hoặc Letri forward em.
