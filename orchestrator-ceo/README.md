# CEO Orchestrator - Skill + Subagents Bundle

Bộ skill và subagent giúp Opus 4.7 **tự động điều phối worker theo model** để tối ưu token cho CEO đa nhiệm.

## Cấu trúc

```
ceo-orchestrator/
├── SKILL.md                          # Skill chính - logic điều phối
├── README.md                          # File này
├── references/
│   ├── routing-matrix.md              # Map task → model chi tiết
│   ├── model-selection.md             # Decision tree chọn model
│   └── token-budget.md                # Quy tắc tiết kiệm token
├── agents/
│   ├── worker-haiku.md                # Worker Haiku 4.5 (60% volume)
│   ├── worker-sonnet.md               # Worker Sonnet 4.6 (35% volume)
│   ├── worker-opus.md                 # Worker Opus 4.7 (5% volume)
│   ├── explorer.md                    # Search/explore codebase (Haiku)
│   └── reviewer.md                    # Code review (Sonnet)
└── scripts/
    └── install.sh                     # Script cài đặt tự động
```

## Cách hoạt động

```
CEO yêu cầu
    ↓
Opus 4.7 (orchestrator - main session)
    ↓ phân loại task
    ├─→ worker-haiku   (task đơn giản, lặp lại)
    ├─→ worker-sonnet  (task có business logic)
    ├─→ worker-opus    (task kiến trúc, chiến lược)
    ├─→ explorer       (search codebase)
    └─→ reviewer       (review trước merge)
    ↓ tổng hợp + auto-review
CEO nhận kết quả + token report
```

## Cài đặt trên Mac M1

### Cách 1: Tự động (khuyến nghị)
```bash
cd ceo-orchestrator
chmod +x scripts/install.sh
./scripts/install.sh
source ~/.zshrc
```

### Cách 2: Thủ công
```bash
# Tạo thư mục
mkdir -p ~/.claude/skills/ceo-orchestrator
mkdir -p ~/.claude/agents

# Copy skill
cp SKILL.md ~/.claude/skills/ceo-orchestrator/
cp -r references/ ~/.claude/skills/ceo-orchestrator/

# Copy subagents
cp agents/*.md ~/.claude/agents/

# Set env variable
echo 'export CLAUDE_CODE_SUBAGENT_MODEL="claude-haiku-4-5-20251001"' >> ~/.zshrc
source ~/.zshrc
```

## Cách dùng

### Khởi động Claude Code với Opus orchestrator
```bash
claude --model claude-opus-4-7
```

### Test các use case của CEO

#### Use case 1: Sửa hệ thống qua chatbot
```
"Nhân viên báo chatbot không trả lời được FAQ reset password.
Kiểm tra knowledge base + sửa flow + test lại."
```
→ Orchestrator sẽ:
1. Spawn `explorer` (Haiku) tìm chatbot code
2. Spawn `worker-haiku` check knowledge base
3. Spawn `worker-sonnet` sửa flow
4. Spawn `reviewer` (Sonnet) review fix
5. Trả CEO kết quả + token report

#### Use case 2: Đối soát MISA + sao kê
```
"Đối soát sao kê Vietcombank tháng 11 với hóa đơn MISA AMIS,
tìm giao dịch không khớp và báo cáo."
```
→ Orchestrator sẽ:
1. Spawn `worker-haiku` parse sao kê (volume cao)
2. Spawn `worker-haiku` match với hóa đơn MISA
3. Spawn `worker-sonnet` xử lý edge case không khớp
4. Tổng hợp báo cáo
→ Tiết kiệm ~70% token so với dùng Sonnet/Opus toàn bộ

#### Use case 3: Build module ERP mới
```
"Thiết kế và build module quản lý công nợ khách hàng
cho hệ thống ERP, tích hợp với MISA AMIS."
```
→ Orchestrator sẽ:
1. Tự suy nghĩ kiến trúc (Opus orchestrator)
2. Spawn `worker-opus` design schema DB chi tiết (1 lần)
3. Spawn song song:
   - `worker-sonnet` × 3: NestJS service, controller, Next.js UI
   - `worker-haiku` × 2: DTO/entity, migration
4. Spawn `reviewer` review tổng thể
5. Đề xuất plan deploy

#### Use case 4: Báo cáo CEO định kỳ
```
"Sinh báo cáo CEO tuần này từ data POS + ERP."
```
→ Orchestrator sẽ:
1. Spawn `worker-haiku` query + aggregate data
2. Spawn `worker-sonnet` phân tích trend + insight
3. Spawn `worker-sonnet` viết exec summary
4. Trả PDF/Markdown ready

#### Use case 5: n8n workflow phức tạp
```
"Tạo workflow n8n: mỗi sáng lấy dữ liệu MISA eShop,
tính doanh thu, gửi báo cáo Slack + email cho 3 manager."
```
→ Orchestrator sẽ:
1. Tự phác thảo flow (orchestrator)
2. Spawn `worker-sonnet` viết workflow JSON
3. Spawn `worker-haiku` viết function node đơn giản
4. Trả file JSON ready import

## Tùy chỉnh

### Thay đổi default subagent model
Trong `~/.zshrc`:
```bash
# Để Sonnet làm default thay vì Haiku
export CLAUDE_CODE_SUBAGENT_MODEL="claude-sonnet-4-6-20250929"
```

### Tắt orchestrator (dùng main agent thuần)
Đơn giản đổi model:
```bash
claude --model claude-sonnet-4-6  # không trigger skill orchestrator
```

### Thêm subagent mới cho domain riêng
Tạo file mới trong `~/.claude/agents/`:
```yaml
---
name: misa-specialist
description: Chuyên gia tích hợp MISA AMIS/eShop. Dùng khi task liên quan API MISA.
tools: Read, Write, Bash
model: sonnet
---

# MISA Specialist
[instructions...]
```

Sau đó update `references/routing-matrix.md` thêm mapping cho domain này.

## Token economy report

Sau mỗi session lớn, orchestrator tự động báo cáo:
```
## Token Report Session
- Haiku: 45 calls (~12K tokens)
- Sonnet: 18 calls (~85K tokens)
- Opus (orchestrator): ~40K tokens
- Tổng: ~137K tokens
- Tiết kiệm so với toàn Opus: ~65%
```

## Troubleshooting

### Orchestrator không trigger
- Check skill có trong `~/.claude/skills/`
- Check description skill đủ "pushy" (skill description)
- Restart Claude Code session

### Subagent không được spawn
- Check files trong `~/.claude/agents/`
- Check YAML frontmatter đúng format
- Restart session để reload agents

### Token vẫn cao
- Check log xem task gì gọi Opus nhiều
- Update `references/routing-matrix.md` để route Opus tasks → Sonnet
- Tăng cache TTL trong `references/token-budget.md`

### Quality output thấp
- Check worker có đủ context không (prompt từ orchestrator có chi tiết?)
- Có thể cần escalate model cho domain cụ thể
- Update `references/model-selection.md` rules

## Cập nhật

```bash
cd ceo-orchestrator
git pull  # nếu version control
./scripts/install.sh  # re-install
```

## License & Credit

Skill này được thiết kế riêng cho workflow CEO của CÔNG TY TNHH VUA AN TOÀN.
Dựa trên Claude Code Subagents architecture (Anthropic).
