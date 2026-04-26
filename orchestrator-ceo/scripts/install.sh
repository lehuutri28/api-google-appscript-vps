#!/bin/bash
# Setup script cho CEO Orchestrator
# Chạy trên Mac M1 hoặc Windows (qua WSL/Git Bash)

set -e

echo "🚀 Cài đặt CEO Orchestrator skill + subagents"
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    CLAUDE_DIR="$HOME/.claude"
    OS_NAME="macOS"
elif [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "msys" ]]; then
    CLAUDE_DIR="$HOME/.claude"
    OS_NAME="Linux/Windows"
else
    echo "❌ OS không hỗ trợ: $OSTYPE"
    exit 1
fi

echo "📍 Phát hiện OS: $OS_NAME"
echo "📁 Claude dir: $CLAUDE_DIR"
echo ""

# Create directories
mkdir -p "$CLAUDE_DIR/skills/ceo-orchestrator"
mkdir -p "$CLAUDE_DIR/agents"

# Copy skill files
echo "📦 Copy skill files..."
cp -r SKILL.md references/ "$CLAUDE_DIR/skills/ceo-orchestrator/"

# Copy subagents to user-level agents directory
echo "🤖 Copy subagents..."
cp agents/*.md "$CLAUDE_DIR/agents/"

# Set environment variables
SHELL_RC=""
if [[ "$SHELL" == *"zsh"* ]]; then
    SHELL_RC="$HOME/.zshrc"
elif [[ "$SHELL" == *"bash"* ]]; then
    SHELL_RC="$HOME/.bashrc"
fi

if [[ -n "$SHELL_RC" ]]; then
    echo ""
    echo "⚙️  Thêm environment variables vào $SHELL_RC..."
    
    # Check if already added
    if ! grep -q "CLAUDE_CODE_SUBAGENT_MODEL" "$SHELL_RC" 2>/dev/null; then
        cat >> "$SHELL_RC" << 'EOF'

# CEO Orchestrator settings
export CLAUDE_CODE_SUBAGENT_MODEL="claude-haiku-4-5-20251001"
# Bật agent teams experimental (optional)
# export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
EOF
        echo "✅ Đã thêm. Chạy: source $SHELL_RC"
    else
        echo "⏭️  Đã có sẵn, bỏ qua."
    fi
fi

echo ""
echo "✅ Cài đặt hoàn tất!"
echo ""
echo "📚 Cách sử dụng:"
echo "1. Restart terminal hoặc: source $SHELL_RC"
echo "2. Start Claude Code: claude --model claude-opus-4-7"
echo "3. Orchestrator sẽ tự động trigger khi bạn yêu cầu task"
echo ""
echo "🧪 Test thử:"
echo '   claude "Sửa giúp chatbot lỗi không trả lời FAQ về reset password"'
echo ""
echo "📊 Xem subagent có sẵn:"
echo "   ls $CLAUDE_DIR/agents/"
echo ""
echo "📖 Xem skill:"
echo "   cat $CLAUDE_DIR/skills/ceo-orchestrator/SKILL.md"
