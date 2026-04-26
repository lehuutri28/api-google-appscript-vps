# C8-QA Lighthouse CI — erp.wecha.vn

Track performance regression mỗi sprint. Budget: Perf ≥80, A11y ≥95, Best Practices ≥90, SEO ≥80.

## Chạy local

```bash
# Cài tool một lần
npm i -g @lhci/cli lighthouse
brew install jq          # macOS; Linux: apt install jq

# Audit 4 pages, in bảng score cuối
chmod +x ./run-lighthouse.sh
./run-lighthouse.sh

# Kết quả HTML/JSON tại /tmp/c8-qa/lh-<slug>.report.*
```

## Chạy CI (GitHub Actions)

1. Copy file `.github/workflows/lighthouse.yml` vào `.github/workflows/` của repo thật.
2. Đảm bảo `lighthouserc.json` có mặt tại root repo (hoặc điều chỉnh path trong workflow).
3. Tạo secret `LHCI_GITHUB_APP_TOKEN` nếu muốn comment chi tiết lên PR (tùy chọn).
4. Mở PR vào `main` — workflow tự chạy và comment kết quả.

## Cập nhật budget khi app cải thiện

Sửa `lighthouserc.json`, field `assert.assertions`, tăng `minScore` (thang 0.0–1.0):

```json
"categories:performance": ["error", { "minScore": 0.85 }]
```

Sau đó commit và đẩy — CI sẽ dùng ngưỡng mới từ lần chạy tiếp theo.

## Pages được kiểm tra

- `/login` — hiện tại Perf ≈73, cần đạt ≥80 trước khi bỏ flag FAIL.
- `/admin/dashboard`
- `/admin/products`
- `/admin/reports/online`
