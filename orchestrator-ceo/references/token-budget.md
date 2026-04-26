# TOKEN BUDGET - Quy Tắc Tiết Kiệm Token

> Áp dụng cho gói Claude Max. Mục tiêu: làm được nhiều việc nhất với ít token nhất.

## Phân bổ token mục tiêu (per session)

| Model | % volume task | % token budget |
|---|---|---|
| Haiku 4.5 | 60-70% | 10-15% |
| Sonnet 4.6 | 25-35% | 50-60% |
| Opus 4.7 | 3-5% | 25-35% |

Nếu Opus chiếm >40% token → cảnh báo CEO, route lại.

## 10 Quy tắc vàng

### 1. Cache mọi thứ có thể cache
- Redis TTL theo loại data:
  - FAQ chatbot: 7 ngày
  - Code snippet phổ biến: 30 ngày
  - Báo cáo định kỳ: 1-6 giờ tùy data
  - Lookup table (user, product): 24 giờ
- Cache key phải bao gồm: prompt hash + model + relevant context hash

### 2. Compact context thường xuyên
- Trong Claude Code: chạy `/compact` mỗi khi context > 50%
- Trong subagent: ép subagent return summary, không return raw output
- CLAUDE.md gọn (<2000 token tổng cho 3 tầng global/project/local)

### 3. Tách "think" và "do"
- Opus quyết định kiến trúc 1 LẦN
- Sonnet/Haiku thực thi NHIỀU LẦN theo plan của Opus
- Đừng spawn Opus mỗi lần code 1 component

### 4. Batch task tương tự
- 10 task phân loại ticket → gom 1 prompt Haiku, output JSON array
- 5 file format giống nhau → 1 prompt với array input
- Tránh: 10 lần spawn Haiku cho 10 task tương tự

### 5. Structured output > prose
- Yêu cầu JSON/XML thay vì văn bản dài
- Giảm 30-50% token output cho cùng thông tin
- Dễ parse, dễ cache

### 6. System prompt ngắn gọn
- Chỉ giữ instruction THẬT SỰ cần
- Move detail vào reference file (load on-demand)
- Subagent prompt < 500 token cho task đơn giản

### 7. Streaming + early stop
- Khi đã đủ thông tin, ngắt sớm (max_tokens hợp lý)
- Đừng để model "viết tiếp cho đẹp"

### 8. Context window economy
- Subagent không inherit toàn bộ context của parent
- Chỉ pass minimum context cần thiết qua prompt
- Tận dụng filesystem để pass data lớn (file path thay vì inline)

### 9. Reuse output qua filesystem
- Subagent A viết output vào file → Subagent B đọc file
- Tránh: pass output A qua context của B (nhân đôi token)

### 10. Monitor + report token usage
- Log token usage per task per model
- Báo CEO weekly: "Tuần này tiêu X token, tiết kiệm Y% so với baseline"
- Phát hiện task tốn token bất thường → optimize

## Cache strategy chi tiết

### Cache hits cao (luôn cache)
```
- Trả lời FAQ nhân viên          → TTL 7 ngày
- Boilerplate code (DTO, entity) → TTL 30 ngày
- SQL template phổ biến          → TTL 30 ngày
- Format response template       → TTL vĩnh viễn (đến khi đổi)
- Tool calling result tĩnh       → TTL 24 giờ
```

### Cache hits trung bình (cache có điều kiện)
```
- Báo cáo CEO/Manager  → TTL theo period (daily=24h, weekly=7d)
- User preferences     → TTL 24 giờ, invalidate on update
- Module documentation → TTL 7 ngày, invalidate on code change
```

### Không cache
```
- Real-time data (sao kê live, stock)
- Quyết định kiến trúc (mỗi lần khác nhau)
- Debug session (context-dependent)
- Personal/sensitive data
```

## Anti-pattern tốn token

### ❌ Spawn Opus cho task Haiku làm được
```
SAI: Opus worker format JSON
ĐÚNG: Haiku worker format JSON
Tiết kiệm: ~15x token
```

### ❌ Re-spawn cùng worker nhiều lần
```
SAI: Sonnet thử 5 lần fix bug → vẫn sai
ĐÚNG: Sonnet thử 1 lần → escalate Opus
Tiết kiệm: 4 lần Sonnet call
```

### ❌ Pass full context qua subagent
```
SAI: Pass toàn bộ history 50K token vào subagent
ĐÚNG: Pass file path + summary 2K token
Tiết kiệm: 48K token mỗi spawn
```

### ❌ Không cache FAQ
```
SAI: Mỗi nhân viên hỏi "reset password" → gọi LLM
ĐÚNG: Cache response 7 ngày
Tiết kiệm: 99% token cho FAQ
```

### ❌ Spawn quá nhiều subagent cùng lúc
```
SAI: 10 subagent cho 1 feature đơn giản
ĐÚNG: 2-3 subagent well-scoped
Tiết kiệm: Coordination overhead + duplicate work
```

## Báo cáo token weekly cho CEO

Format chuẩn:
```
## Token Report Tuần [N]

### Tổng quan
- Tổng token: X (Y% quota Max)
- Số task hoàn thành: Z
- Cost per task trung bình: W token

### Phân bổ theo model
- Haiku: A token (B% volume)
- Sonnet: C token (D% volume)  
- Opus: E token (F% volume)

### Top 5 task tốn token nhất
1. [task] - [token] - [đề xuất tối ưu]
...

### Cache hit rate
- Tổng request: M
- Cache hit: N (P%)
- Đề xuất tăng cache: [task type]

### Đề xuất tuần sau
- [optimization 1]
- [optimization 2]
```
