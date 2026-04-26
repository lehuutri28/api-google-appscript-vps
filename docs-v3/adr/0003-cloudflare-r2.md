# ADR-0003: Cloudflare R2 cho object storage

> Created: 2026-04-26 | Author: Lê Hữu Trí | Status: Accepted

## Bối cảnh
Cần object storage cho file upload, hoá đơn PDF (10 năm), backup, video LMS, certificates. Volume estimate: 500GB Y1 → 5TB Y3.

## Quyết định
**Cloudflare R2** cho tất cả object storage (Wave 3 onwards).

## Lý do
1. **Cost**: R2 $0.015/GB + $0 egress vs S3 $0.023/GB + $0.09/GB egress → tiết kiệm ~$9000/năm
2. **S3-compatible API** → drop-in
3. **Geographic**: Cloudflare có DC tại Singapore, latency thấp cho VN
4. **CDN integration**: native, free
5. **No egress fee**: quan trọng cho LMS video streaming

## Hệ quả
### Tích cực
- Tiết kiệm chi phí, performance tốt, CDN free
### Tiêu cực
- Less mature so với S3, less compliance certs
- Lock-in nhẹ với Cloudflare

## Alternatives
- **AWS S3**: Reject (egress phí cao)
- **MinIO self-hosted**: Reject (ops overhead)
- **Backblaze B2**: Reject (không CDN free)

## Migration plan (Wave 3)
1. Audit current storage
2. Setup R2 buckets: wecha-uploads, wecha-invoices, wecha-backups, wecha-static
3. Update code (AWS SDK config)
4. rclone copy migration
5. Verify checksums
6. Switch DNS, cleanup sau 30 ngày grace
