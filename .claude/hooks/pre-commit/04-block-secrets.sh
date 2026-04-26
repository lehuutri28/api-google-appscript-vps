#!/usr/bin/env bash
# Hook: pre-commit/04-block-secrets
# Mục đích: Detect & BLOCK secrets bằng gitleaks
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🔐 [pre-commit] Scanning for secrets..."

if ! command -v gitleaks &>/dev/null; then
  echo "⚠️  [pre-commit] gitleaks chưa cài. Install: brew install gitleaks (macOS) hoặc apt install gitleaks"
  echo "    Skip secret scan — KHÔNG AN TOÀN. Vui lòng cài đặt."
  exit 0
fi

if ! gitleaks protect --staged --redact --no-banner --exit-code 1; then
  echo ""
  echo "❌ [pre-commit] PHÁT HIỆN SECRET TRONG CODE — COMMIT BỊ CHẶN"
  echo ""
  echo "🔴 Hành động bắt buộc:"
  echo "   1. Loại bỏ secret khỏi file"
  echo "   2. Move secret vào biến môi trường (Doppler/Vault/.env.local)"
  echo "   3. Nếu secret đã từng commit ở past → ROTATE NGAY (đổi giá trị)"
  echo "   4. Re-commit"
  echo ""
  echo "💡 Patterns được detect:"
  echo "   - AWS keys, GCP service accounts"
  echo "   - API keys (Stripe, OpenAI, Anthropic, Gemini, MISA, ...)"
  echo "   - Private keys (RSA, SSH)"
  echo "   - Database connection strings có password"
  echo "   - JWT secrets, session secrets"
  exit 1
fi

echo "✅ [pre-commit] Không phát hiện secret"
exit 0
