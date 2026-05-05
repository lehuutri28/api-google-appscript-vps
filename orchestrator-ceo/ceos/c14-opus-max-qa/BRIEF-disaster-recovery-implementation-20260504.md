# BRIEF: Disaster Recovery + Business Continuity Implementation — ADR-0027
> Created: 2026-05-04
> ID: ADR-0027-DR-BCP-20260504
> Status: Chờ Letri cấp ngân sách Hot Backup VPS + Opus CEO phân công CEO con
> Effort: 4-5 tuần setup + ongoing 1-2 ngày/tháng
> Coordinator: Opus CEO ERP

---

## Tóm tắt

Triển khai Disaster Recovery + Business Continuity Plan đầy đủ cho Vua An Toàn ERP (erp.wecha.vn). Bao gồm: backup 3-2-1 strategy với cron 1h, Hot Backup VPS warm standby, Cloudflare R2 offsite, failover 3 tier (30-60 phút tùy tình huống đến 4h Tier 3), 5 runbook ứng phó sự cố, drill schedule, và 5 bảng DB tracking toàn bộ.

**RTO = 4 giờ | RPO = 1 giờ**

---

## Effort ước tính

| Tuần | Scope | Owner |
|------|-------|-------|
| 1 | Migration 5 bảng (0220-0224) + Drizzle schema + API endpoints (7 endpoint) | C1 BE |
| 2 | Scripts shell 4 file (backup/restore/failover/verify) + cron setup | C1 BE |
| 3 | Hot Backup VPS setup (Postgres streaming replication + rsync) | C1 BE + Letri VPS |
| 4 | Cloudflare R2 setup + rclone config + weekly upload + cross-region | C1 BE |
| 5 | Dashboard UI + drill schedule UI + dry-run drill lần 1 | C9 FE + C1 BE |

**Ongoing (sau week 5):**
- Week 1 mỗi tháng: monthly drill (backup restore sandbox)
- Tháng 3/6/9/12: quarterly drill (DNS failover + replica promote)
- Tháng 1 hàng năm: full DR drill (simulate datacenter loss)

---

## Migration Plan (5 bảng)

Số migration: **0220 – 0224** (5 bảng, 1 migration/bảng theo FK dependency)

| # | Migration | Bảng | FK dependency |
|---|-----------|------|---------------|
| 0220 | `dr_backups` | Tracking mọi backup event | tenants, users |
| 0221 | `dr_backup_verifications` | Kết quả test restore | dr_backups, tenants, users |
| 0222 | `dr_failover_events` | Sự kiện failover + incident | tenants, dr_backups, users |
| 0223 | `dr_drills` | Lịch + kết quả drill | tenants, users |
| 0224 | `dr_runbook_versions` | Version control runbook | tenants, users (self-ref) |

**Lưu ý migration:**
- Trước khi tạo migration: check số cuối đang dùng trên main: `SELECT MAX(version) FROM drizzle_migrations`
- Nếu ADR-0022 (0177-0186) và ADR-0023 đã chạy → 0220 là số tiếp theo an toàn
- `dr_backup_verifications` (0221) phải sau `dr_backups` (0220)
- `dr_failover_events` (0222) có FK tùy chọn → `dr_backups` → sau 0220
- `dr_drills` và `dr_runbook_versions` (0223-0224) độc lập, chỉ cần tenants + users

---

## Infrastructure cần mua thêm

### Hot Backup VPS (QUAN TRỌNG — Letri phê duyệt)

| Mục | Chi tiết |
|-----|---------|
| Provider | DigitalOcean / Vultr / Contabo (chọn khác datacenter Production) |
| Spec | 4 vCPU / 8GB RAM / 80GB SSD |
| Region | Singapore (lý tưởng) hoặc khác region Production |
| Chi phí ước tính | 500,000 – 1,000,000 VND/tháng |
| Mục đích | Postgres streaming replica (5-10 phút lag) + NestJS standby + rsync backup |
| Quan trọng | Phải khác datacenter với Production VPS để Tier 3 có warm standby |

**Nếu không có ngân sách Hot VPS ngay:** ưu tiên R2 backup trước, failover Tier 2 mất thêm 1-2h.

### Cloudflare R2 Storage

| Mục | Chi tiết |
|-----|---------|
| Plan | Cloudflare R2 (pay-as-you-go) |
| Storage ước tính | 50-100GB/tháng (daily backup + weekly archive) |
| Chi phí ước tính | 50,000 – 100,000 VND/tháng |
| Bucket | 2 bucket: `erp-backup-sg` (Singapore) + `erp-backup-us` (US) |
| Encryption | AES-256 trước khi upload — R2 chỉ thấy encrypted blob |

### Cyber Insurance (khuyến nghị — Letri quyết định)

Nếu Letri muốn mua bảo hiểm cyber:
- Bảo hiểm ransomware + business interruption + data breach liability
- NĐ 13/2023: nếu PII bị lộ phải báo Bộ CA và bồi thường KH → có insurance thì bớt rủi ro
- Liên hệ: Bảo Việt / PTI / AXA Vietnam (hỏi gói SME Cyber)
- Chi phí: 5-15 triệu/năm tùy coverage

---

## Files cần tạo (không kể migrations)

```
scripts/
  dr/
    backup-postgres.sh          # cron 1h
    restore-postgres.sh         # manual, require confirm
    failover-to-replica.sh      # chạy trên Hot VPS khi Production down
    verify-backup.sh            # cron Chủ nhật 06:00

/etc/cron.d/erp-dr              # cron entries
/etc/erp/.env.backup            # backup credentials (chmod 600, NOT in git)
/var/backups/erp/postgres/      # local backup folder
/var/log/erp-dr/                # backup/restore logs
```

---

## Phân công CEO con đề xuất

| CEO | Scope |
|-----|-------|
| C1 BE | Migration 5 bảng + 7 API endpoints + 4 shell scripts + cron setup |
| C1 BE (tuần 3-4) | Hot VPS setup (Postgres replication + rsync) + R2 rclone config |
| C9 FE/UX | DR Dashboard UI + drill schedule UI |
| C14 QA | Test 5 runbook scenarios + verify backup/restore flow |

**Letri cần làm:**
- Phê duyệt ngân sách Hot Backup VPS (~500k-1tr/tháng)
- Phê duyệt Cloudflare R2 (~50-100k/tháng)
- Cung cấp SSH key mới cho Hot Backup VPS (tự gõ — không paste qua chat)
- Confirm khi drill quarterly/yearly (Letri phải có mặt xác nhận)

---

## Rủi ro triển khai

| Rủi ro | Xác suất | Impact | Giảm thiểu |
|--------|----------|--------|-----------|
| Hot VPS cùng DC với Production | Trung bình | Cao | Chọn provider/region khác nhau rõ ràng |
| pg_restore fail do version mismatch | Thấp | Cao | Test restore trong sandbox mỗi tuần |
| Bandwidth R2 upload chậm với backup lớn | Trung bình | Thấp | Compress + chunked upload |
| Cron backup fail âm thầm | Cao | Cao | Alert Telegram khi backup fail; monitor dr_backups |
| Script restore chạy nhầm production | Thấp | Nghiêm trọng | Require "YES RESTORE PRODUCTION" confirm trong script |

---

## Definition of Done

- [ ] Migration 0220-0224 chạy thành công trên production
- [ ] 4 scripts shell tested trên staging
- [ ] Cron backup chạy 1h, verify backup xanh trong dr_dashboard
- [ ] Hot Backup VPS replica lag < 10 phút
- [ ] R2 daily upload hoạt động + weekly archive confirmed
- [ ] Monthly drill lần 1 hoàn thành + ghi dr_drills = pass
- [ ] 7 API endpoints có swagger docs
- [ ] DR Dashboard hiển thị RTO/RPO compliance
- [ ] Letri review + ACK runbook 5 cảnh disaster

---

## Liên quan ADR

- ADR-0007: Wave 3 nhóm A — R2 weekly backup (bổ sung thành backup strategy đầy đủ)
- ADR-0022: Financial Planning — invoice/payment data thuộc loại critical cần RPO 1h
- Rule N14: Reversible actions — restore backup là mechanism chính
- Rule N6: Audit log — mọi backup/restore/failover log vào audit_logs
