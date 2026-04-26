#!/usr/bin/env bash
# Hook: on-edit/01-block-sensitive-dirs
# Mục đích: Cảnh báo Claude Code khi edit file ở thư mục nhạy cảm
# Tác giả: WECHA ERP Team
#
# Sử dụng: gọi từ Claude Code via .claude/settings.json hooks config
# Input từ Claude: $CLAUDE_FILE_PATH (path file đang chuẩn bị edit)

set -euo pipefail

FILE_PATH="${CLAUDE_FILE_PATH:-${1:-}}"

if [[ -z "$FILE_PATH" ]]; then
  echo "ℹ️  [on-edit] No file path provided, skip"
  exit 0
fi

# Danh sách thư mục/file nhạy cảm — yêu cầu xác nhận hoặc chặn hoàn toàn
SENSITIVE_PATTERNS=(
  "modules/_core/auth/"
  "modules/commerce/payments/"
  "modules/commerce/orders/.*\.service\.ts$"
  "database/migrations/"
  "modules/ai/agents/"
  "modules/_platform/audit/"
  "/.env"
  "secrets/"
  "modules/accounting/"
)

for PATTERN in "${SENSITIVE_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" =~ $PATTERN ]]; then
    echo "🟡 ============================================"
    echo "⚠️  [on-edit] CẢNH BÁO: Đang edit file NHẠY CẢM"
    echo "============================================"
    echo "📁 File: $FILE_PATH"
    echo ""
    echo "📋 File này thuộc khu vực bảo mật cao:"
    echo "   - Auth/Permission → Rule 01 (Security)"
    echo "   - Payments/Orders → Tài chính, audit log 10 năm (TT 99)"
    echo "   - Database migrations → Cần backup + rollback plan"
    echo "   - AI agents → Phải check scope theo Rule 13"
    echo "   - Audit log → Append-only, không UPDATE/DELETE"
    echo ""
    echo "🔍 Trước khi edit, cần verify:"
    echo "   [ ] Đã đọc rule liên quan?"
    echo "   [ ] Đã đọc README của module?"
    echo "   [ ] Đã grep code tương tự để học pattern?"
    echo "   [ ] Có cần ADR (Architecture Decision Record)?"
    echo "   [ ] Có cần security review?"
    echo ""
    echo "💡 Nếu chưa chắc — DỪNG LẠI, hỏi sếp trước."
    echo "============================================"
    exit 0  # Không block, chỉ cảnh báo
  fi
done

exit 0
