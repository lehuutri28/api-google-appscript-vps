# MODEL SELECTION - Decision Logic Nâng Cao

> Khi routing matrix chưa đủ rõ ràng, dùng decision tree này.

## Câu hỏi cần trả lời (theo thứ tự)

### 1. Task có thể cache được không?
- ✅ Có → check cache trước, hit → trả về luôn (0 token)
- ❌ Không → tiếp bước 2

**Cache được**: FAQ, code snippet phổ biến, response template, lookup data ít đổi
**Không cache**: Báo cáo real-time, query data động, response phụ thuộc thời điểm

### 2. Task có thể tách song song không?
- ✅ Có (≥3 task độc lập) → spawn N worker song song
- ❌ Không → 1 worker tuần tự

**Tách được**:
- Build 3 module độc lập
- Phân tích 5 báo cáo khác nhau
- Sửa bug ở 4 file không liên quan

**Không tách**:
- Task có dependency tuần tự (A → B → C)
- Cùng edit 1 file
- Cần share state real-time

### 3. Task thuộc loại nào?

#### Loại A: Mechanical (không cần hiểu, chỉ cần làm đúng format)
→ **HAIKU 4.5**
- Format/parse/validate/classify
- Sinh boilerplate theo template
- Trích xuất thông tin có pattern rõ
- Match/compare data

#### Loại B: Logical (cần hiểu business + reasoning vừa)
→ **SONNET 4.6**
- Code feature có business rule
- Phân tích báo cáo + insight
- Sửa bug có thể trace được
- Thiết kế workflow trung bình

#### Loại C: Strategic (cần tư duy sâu, ảnh hưởng dài hạn)
→ **OPUS 4.7**
- Kiến trúc hệ thống mới
- Quyết định kinh doanh quan trọng
- Debug bug "ma" (không rõ root cause)
- Tối ưu performance phức tạp

### 4. Mức độ rủi ro nếu sai?

| Rủi ro | Tier ưu tiên |
|---|---|
| Thấp (test, dev, draft) | Haiku |
| Trung bình (staging, internal tool) | Sonnet |
| Cao (production, customer-facing, money) | Sonnet + reviewer (Sonnet) |
| Rất cao (DB migration, security, finance) | Opus + reviewer (Opus) |

### 5. Volume task tương tự?

- 1 task → bất kỳ model nào phù hợp
- 5-10 task tương tự → batch vào 1 prompt cho model rẻ nhất
- >10 task tương tự → bắt buộc Haiku + cache

## Auto-escalation rules

Orchestrator tự động escalate khi:

```
IF worker_output.confidence < threshold:
    escalate_to_next_tier()
    
IF worker_output.has_errors:
    IF can_self_fix_by_orchestrator:
        fix_and_return()
    ELSE:
        escalate_to_next_tier()

IF retry_count >= 2:
    STOP retry
    escalate_to_next_tier()
    
IF model == OPUS AND output_unsatisfactory:
    return_to_user_with_explanation()  # không escalate vô tận
```

## Auto-downgrade rules

Khi nhận ra task đơn giản hơn dự kiến:

```
IF task_was_routed_to_sonnet AND output_is_pure_template:
    log("Có thể dùng Haiku lần sau")
    suggest_caching()

IF task_was_routed_to_opus AND no_real_reasoning_needed:
    log("Lãng phí Opus, dùng Sonnet lần sau")
```

## Đặc thù workload CEO

### Khi đang code ERP (focus session)
- Main: Opus 4.7 (orchestrator + kiến trúc)
- Default subagent: Sonnet 4.6
- Explorer: Haiku 4.5
- → Opus chỉ ra quyết định, Sonnet implement

### Khi vận hành chatbot nhân viên
- Main: Sonnet 4.6 (đủ thông minh, tiết kiệm)
- Subagent FAQ: Haiku 4.5
- Subagent sửa bug: Sonnet 4.6
- → Hiếm khi cần Opus, chỉ escalate khi yêu cầu kiến trúc

### Khi làm báo cáo định kỳ
- Main: Sonnet 4.6
- Worker parse data: Haiku 4.5
- Worker sinh insight: Sonnet 4.6
- Worker viết exec summary: Sonnet 4.6
- → Opus chỉ khi CEO yêu cầu phân tích chiến lược

### Khi đối soát MISA + ngân hàng
- Main: Haiku 4.5 (đủ sức điều phối)
- Worker parse: Haiku 4.5
- Worker match: Haiku 4.5
- Worker xử lý exception: Sonnet 4.6
- → Workload này cực rẻ token nếu route đúng

### Khi thiết kế module mới (one-off)
- Main: Opus 4.7
- Worker DB design: Opus 4.7 (chấp nhận tốn)
- Worker code implement: Sonnet 4.6
- Worker boilerplate: Haiku 4.5
- → 1 lần đầu tốn Opus, sau đó toàn Sonnet/Haiku
