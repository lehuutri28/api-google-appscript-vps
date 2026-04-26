# Hooks - WECHA ERP

> Hooks là cơ chế tự động hóa thực thi rules. Đây là phần làm cho rules trở nên VĨNH VIỄN, không phụ thuộc vào việc developer hay AI có nhớ làm theo hay không.

## Cấu trúc

```
.claude/hooks/
├── pre-commit/                          # Chạy trước khi git commit
│   ├── 01-run-formatter.sh             # Auto-format prettier
│   ├── 02-run-linter.sh                # ESLint check, fail nếu lỗi
│   ├── 03-type-check.sh                # tsc --noEmit
│   ├── 04-block-secrets.sh             # gitleaks detect secrets
│   └── 05-check-tenant-id.sh           # Cảnh báo thiếu filter tenant
│
├── pre-push/                            # Chạy trước khi git push
│   ├── 01-run-tests.sh                 # Unit tests
│   └── 02-check-migration-down.sh      # Mọi migration phải có .down.sql
│
└── on-edit/                             # Chạy khi Claude/dev edit file
    ├── 01-block-sensitive-dirs.sh      # Cảnh báo edit thư mục nhạy cảm
    └── 02-alert-payment-changes.sh     # Alert Telegram khi edit payment code
```

## Cài đặt

### 1. Cài husky

```bash
pnpm add -D husky
pnpm husky init
```

### 2. Link hooks vào git

```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

for hook in .claude/hooks/pre-commit/*.sh; do
  if [ -x "$hook" ]; then
    "$hook" || exit $?
  fi
done
```

```bash
# .husky/pre-push
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

for hook in .claude/hooks/pre-push/*.sh; do
  if [ -x "$hook" ]; then
    "$hook" || exit $?
  fi
done
```

### 3. Make executable

```bash
chmod +x .claude/hooks/pre-commit/*.sh
chmod +x .claude/hooks/pre-push/*.sh
chmod +x .claude/hooks/on-edit/*.sh
chmod +x .husky/pre-commit
chmod +x .husky/pre-push
```

### 4. Cài tools cần thiết

```bash
# gitleaks (secret detection)
brew install gitleaks         # macOS
sudo apt install gitleaks     # Ubuntu/Debian

# Verify
gitleaks version
```

### 5. Config Claude Code (on-edit hooks)

`.claude/settings.json`:
```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": ".claude/hooks/on-edit/01-block-sensitive-dirs.sh"
          },
          {
            "type": "command",
            "command": ".claude/hooks/on-edit/02-alert-payment-changes.sh"
          }
        ]
      }
    ]
  }
}
```

## Bypass khi cần

```bash
# Bypass pre-commit (ví dụ WIP commit cho backup)
git commit --no-verify -m "WIP: ..."

# Bypass pre-push (cực hiếm, lý do rõ ràng)
git push --no-verify
```

⚠️ **Bypass = trách nhiệm cá nhân.** Mọi bypass production push BẮT BUỘC ghi note trong PR + báo cáo Slack.

## Variables môi trường

| Var | Để làm gì | Mặc định |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Telegram bot cho alert | empty (skip alert) |
| `TELEGRAM_OPS_CHAT_ID` | Chat ID ops team | empty (skip alert) |

Đặt trong `~/.zshrc` hoặc `.env.local` (không commit).

## Testing hooks

```bash
# Test pre-commit hooks
.claude/hooks/pre-commit/04-block-secrets.sh

# Test với 1 file cụ thể
CLAUDE_FILE_PATH="apps/api/src/modules/_core/auth/services/auth.service.ts" \
  .claude/hooks/on-edit/01-block-sensitive-dirs.sh
```

## Thêm hook mới

1. Tạo file `.sh` trong thư mục phù hợp
2. `chmod +x`
3. Naming: `<order>-<verb>-<noun>.sh` (vd: `06-check-decimal-money.sh`)
4. Header có comment Mục đích + Tác giả
5. Set `set -euo pipefail` để fail-fast
6. Exit code 0 = pass, exit code != 0 = block

## Anti-patterns

- ❌ Hook chạy quá lâu (> 30s) → frustrating, dev sẽ bypass
- ❌ Hook có false positive nhiều → mất uy tín, dev sẽ bypass
- ❌ Hook fail mà không có hint sửa thế nào
- ❌ Hook đòi hỏi tool chưa cài mà không có graceful fallback
- ❌ Hook không có exit code rõ ràng

## Liên hệ

Bug hoặc đề xuất hook mới: tạo issue ở `infra/issues` với label `hook`.
