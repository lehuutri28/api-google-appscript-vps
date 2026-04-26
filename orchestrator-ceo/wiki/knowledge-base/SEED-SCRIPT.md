# Knowledge Base Seed Script

Script chuẩn bị seed 5 wiki articles vào production knowledge base qua API.

## Điều kiện tiên quyết

1. **JWT Token từ admin account:**
   - Cần email và password của admin user
   - API endpoint login: `POST https://erp.wecha.vn/api/auth/login`

2. **Admin credentials:**
   ```
   Email: <ADMIN_EMAIL>
   Password: <ADMIN_PASSWORD>
   ```

3. **Dependencies:**
   - `curl` command
   - `jq` (JSON processor)
   - Truy cập được tới `https://erp.wecha.vn`

## Chuẩn bị

Thay thế các placeholder:
- `<ADMIN_EMAIL>`: email admin account (VD: admin@company.com)
- `<ADMIN_PASSWORD>`: password của admin
- `<TENANT_ID>`: ID của tenant (nếu không biết, dùng default từ DB)

## Script Bash

```bash
#!/bin/bash

# ============================================================
# Knowledge Base Seed Script
# Seed 5 wiki articles vào production DB qua API
# ============================================================

set -e

# Configuration
API_BASE="https://erp.wecha.vn/api"
ADMIN_EMAIL="<ADMIN_EMAIL>"
ADMIN_PASSWORD="<ADMIN_PASSWORD>"
TENANT_ID="${TENANT_ID:-default}"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# ─── Helper functions ────────────────────────────────────

log_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
  echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

# ─── Step 1: Login & Get JWT Token ──────────────────────

log_info "Step 1: Login với admin account..."

LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$ADMIN_EMAIL\",
    \"password\": \"$ADMIN_PASSWORD\"
  }")

JWT_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token // empty')

if [ -z "$JWT_TOKEN" ]; then
  log_error "Không lấy được JWT token. Kiểm tra admin credentials."
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

log_success "JWT token lấy thành công"
echo "Token: ${JWT_TOKEN:0:20}..."

# ─── Step 2: Define 5 Knowledge Articles ────────────────

declare -a ARTICLES=(
  # INFRA-001: Infrastructure & Deployment
  '{
    "title": "Gcloud Vertex AI Integration Guide",
    "category": "infra",
    "node_type": "sop",
    "tags": ["gcloud", "vertex-ai", "n8n"],
    "status": "internal",
    "content": "# Gcloud Vertex AI Integration\n\n## Setup\n1. Create Vertex AI project\n2. Enable Compute Engine API\n3. Configure service account\n4. Connect N8N workflow\n\n## API Keys\n- Store in environment variables\n- Never commit to git\n\n## Testing\n- Use curl để test embeddings\n- Verify response format"
  }'

  # HR-001: HR & Onboarding SOP
  '{
    "title": "Employee Onboarding Checklist",
    "category": "sop",
    "node_type": "article",
    "tags": ["hr", "onboarding"],
    "status": "published",
    "content": "# Employee Onboarding Checklist\n\n## Before Day 1\n- [ ] Setup workstation\n- [ ] Create email account\n- [ ] Prepare office space\n- [ ] Order equipment\n\n## Day 1 Activities\n- [ ] Welcome & orientation\n- [ ] IT setup & access\n- [ ] Role overview\n- [ ] Meet team\n\n## First Week\n- [ ] Complete compliance training\n- [ ] System access review\n- [ ] Process documentation\n- [ ] Team introductions"
  }'

  # SALES-001: Sales & POS SOP
  '{
    "title": "POS Transaction Processing",
    "category": "sop",
    "node_type": "article",
    "tags": ["pos", "ban-hang"],
    "status": "published",
    "content": "# POS Transaction Processing Guide\n\n## Cash Sales\n1. Ring up items\n2. Apply discounts (if authorized)\n3. Confirm payment\n4. Generate receipt\n5. Handle returns (if needed)\n\n## Payment Methods\n- Cash: accept & count\n- Card: swipe & verify\n- Mobile: QR code\n- Check: ID verification\n\n## Daily Close\n- Reconcile drawer\n- Count physical cash\n- Generate X-report\n- Secure safe drop"
  }'

  # INV-001: Inventory & Warehouse SOP
  '{
    "title": "Warehouse Receiving Process",
    "category": "sop",
    "node_type": "article",
    "tags": ["kho", "nhap-kho"],
    "status": "published",
    "content": "# Warehouse Receiving Process\n\n## Before Arrival\n- Verify PO exists\n- Check expected quantity\n- Assign bay/dock\n\n## Receipt Workflow\n1. Physical inspection\n2. Count items\n3. Verify against PO\n4. Check for damage\n5. System entry\n6. Location assignment\n7. Sticker/label items\n\n## Quality Check\n- Random sampling\n- Document defects\n- Create return authorization if needed"
  }'

  # LMS-001: LMS & Training SOP
  '{
    "title": "Course Creation & Publishing",
    "category": "sop",
    "node_type": "article",
    "tags": ["lms", "khoa-hoc"],
    "status": "published",
    "content": "# Course Creation & Publishing\n\n## Course Setup\n- Create course record\n- Set learning objectives\n- Define target audience\n- Assign instructors\n\n## Content Structure\n- Module 1: Fundamentals\n- Module 2: Hands-on\n- Module 3: Assessment\n- Module 4: Wrap-up\n\n## Publishing\n1. Review all content\n2. Run quality checks\n3. Set visibility\n4. Announce to learners\n5. Monitor enrollment\n6. Collect feedback"
  }'
)

# ─── Step 3: Seed Articles ──────────────────────────────

log_info "Step 2: Seeding 5 knowledge articles..."

ARTICLE_IDS=()
CREATED_COUNT=0

for i in "${!ARTICLES[@]}"; do
  ARTICLE="${ARTICLES[$i]}"
  ARTICLE_NUM=$((i + 1))

  log_info "Creating article $ARTICLE_NUM / ${#ARTICLES[@]}..."

  # POST request để create article
  RESPONSE=$(curl -s -X POST "$API_BASE/knowledge/nodes" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -d "$ARTICLE")

  # Extract article ID từ response
  ARTICLE_ID=$(echo "$RESPONSE" | jq -r '.id // empty')

  if [ -n "$ARTICLE_ID" ]; then
    ARTICLE_IDS+=("$ARTICLE_ID")
    ((CREATED_COUNT++))
    log_success "Article $ARTICLE_NUM created: $ARTICLE_ID"
  else
    log_error "Failed to create article $ARTICLE_NUM"
    echo "Response: $RESPONSE"
  fi
done

# ─── Step 4: Verify Articles ────────────────────────────

log_info "Step 3: Verifying created articles..."

VERIFY_RESPONSE=$(curl -s -X GET "$API_BASE/knowledge/nodes?limit=10" \
  -H "Authorization: Bearer $JWT_TOKEN")

TOTAL_ARTICLES=$(echo "$VERIFY_RESPONSE" | jq '.data | length // 0')

log_success "Knowledge base now contains $TOTAL_ARTICLES articles"
echo ""
echo "Created article IDs:"
for ID in "${ARTICLE_IDS[@]}"; do
  echo "  - $ID"
done

# ─── Summary ────────────────────────────────────────────

echo ""
echo "============================================================"
echo "Seed Script Summary"
echo "============================================================"
echo "Created articles: $CREATED_COUNT / ${#ARTICLES[@]}"
echo "Total articles in KB: $TOTAL_ARTICLES"
echo ""

if [ "$CREATED_COUNT" -eq "${#ARTICLES[@]}" ]; then
  log_success "All articles seeded successfully!"
  exit 0
else
  log_error "Some articles failed to create"
  exit 1
fi
```

## Cách chạy

### 1. Chuẩn bị credentials
```bash
export ADMIN_EMAIL="admin@company.com"
export ADMIN_PASSWORD="your-password-here"
```

### 2. Chạy script
```bash
chmod +x seed-knowledge-base.sh
./seed-knowledge-base.sh
```

### 3. Kiểm tra kết quả
```bash
# Lấy JWT token
JWT=$(curl -s -X POST "https://erp.wecha.vn/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"your-password"}' \
  | jq -r '.token')

# List all articles
curl -s -X GET "https://erp.wecha.vn/api/knowledge/nodes?limit=100" \
  -H "Authorization: Bearer $JWT" | jq '.data | length'
```

## Troubleshooting

### "Invalid credentials"
- Kiểm tra email & password
- Verify user là admin
- Kiểm tra user account có active không

### "Connection refused"
- Verify API server đang chạy
- Kiểm tra URL: `https://erp.wecha.vn`
- Kiểm tra network access

### "Permission denied"
- Confirm user có admin role
- Kiểm tra JWT token còn hạn không
- Token hết hạn → re-login

### Article creation fails
- Kiểm tra payload JSON format
- Verify required fields (title, category, content)
- Kiểm tra API response error message

## Notes

- Script dùng `jq` để parse JSON. Cài bằng: `brew install jq` (macOS) hoặc `apt-get install jq` (Linux)
- JWT token hết hạn sau ~1 giờ, script sẽ fail → re-run từ đầu
- Articles được set status="published" sẽ public cho tất cả users
- Articles set status="internal" chỉ admin thấy (Phase 2 permissions chưa apply)
- Nếu cần seed lại, articles sẽ duplicate → xóa cũ trước hoặc check UNIQUE constraint

## API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Get JWT token |
| POST | `/api/knowledge/nodes` | Create article |
| GET | `/api/knowledge/nodes` | List articles |
| GET | `/api/knowledge/nodes/{id}` | Get article |
| PATCH | `/api/knowledge/nodes/{id}` | Update article |
| DELETE | `/api/knowledge/nodes/{id}` | Delete article |

---

**Sprint**: Phase 2 Knowledge Base
**Created**: 2026-04-22
**Status**: Ready for local testing before production deployment
