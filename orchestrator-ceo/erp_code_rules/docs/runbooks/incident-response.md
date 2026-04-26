# Runbook: Incident Response

> Khi xảy ra sự cố: làm theo runbook này từng bước, KHÔNG ngẫu hứng

---

## Severity levels

| Severity | Mô tả | Response time | Escalation |
|---|---|---|---|
| SEV-1 | Toàn bộ hệ thống down, mất data | < 5 phút | Trí + on-call + leadership |
| SEV-2 | Service chính down, một phần user ảnh hưởng | < 15 phút | Trí + on-call |
| SEV-3 | Slow / partial degradation | < 1 giờ | On-call |
| SEV-4 | Bug nhỏ, workaround có | < 24 giờ | Backlog |

---

## Quy trình 5 bước

### 1. Detect (0-2 phút)
- Alert từ Grafana/Prometheus/Sentry/UptimeRobot
- User report qua Zalo OA support
- Confirm: false positive hay real?

### 2. Triage & Communicate (2-10 phút)
```
[ ] Xác định severity
[ ] Tạo incident channel: Telegram chat "INC-YYYYMMDD-HHMM-<short-name>"
[ ] Invite: Trí, on-call, relevant module owner
[ ] Initial status comm: "Đang investigate, ETA cập nhật trong 15 phút"
[ ] Status page update (nếu SEV-1/2)
```

### 3. Investigate (10-60 phút)
```
[ ] Recent changes? (deploy, config, migration trong 4 giờ qua)
[ ] Logs: Loki — search "error" trong service liên quan
[ ] Metrics: Grafana — CPU/RAM/disk/network spike?
[ ] DB: query active, lock contention?
[ ] External: Cloudflare status, Postgres status, Redis status?
[ ] Reproduce in staging?
```

### 4. Mitigate (30 phút - 4 giờ)
**Ưu tiên: dừng bleeding > root cause fix**

- **Rollback** nếu vừa deploy: `git revert <sha> && deploy`
- **Scale up** nếu CPU/RAM cao: tăng instance count
- **Throttle** nếu attacker: Cloudflare WAF rule
- **Failover** nếu primary down: promote replica
- **Restore** nếu mất data: từ backup gần nhất

### 5. Post-mortem (trong 1 tuần sau)
Template `docs/post-mortems/YYYY-MM-DD-<name>.md`:

```markdown
# Post-Mortem: <Title>

## Tóm tắt
- Severity: SEV-X
- Bắt đầu: HH:MM
- Phát hiện: HH:MM
- Mitigated: HH:MM
- Resolved: HH:MM
- Duration: X phút
- Impact: X users, $Y revenue loss

## Timeline
HH:MM - Event 1
HH:MM - Event 2

## Root cause
[Mô tả gốc rễ]

## Lessons learned
- What went well
- What went wrong
- Where we got lucky

## Action items
- [ ] Action 1 (Owner, Due date)
- [ ] Action 2

## References
- Incident channel link
- Logs link
- Metrics dashboard link
```

---

## Common scenarios

### Scenario 1: API 500 errors spike
1. Check Sentry — error nào nhiều nhất?
2. Check recent deploys → rollback nếu vừa deploy
3. Check DB connection pool exhausted? → tăng pool size
4. Check external API down? → enable circuit breaker

### Scenario 2: Database slow queries
1. `pg_stat_activity`: query nào chạy lâu?
2. `EXPLAIN ANALYZE`: thiếu index?
3. Kill long-running query: `SELECT pg_cancel_backend(pid)`
4. Add index nếu cần (CONCURRENTLY)
5. Add to slow_log dashboard để track

### Scenario 3: Disk full
1. `df -h` — partition nào?
2. `du -sh /*` — biggest dirs?
3. Cleanup logs cũ: `find /var/log -mtime +30 -delete`
4. Cleanup Docker: `docker system prune -a`
5. Rotate logs nếu chưa rotate
6. Resize disk nếu cần

### Scenario 4: Suspected data breach
1. **NGAY LẬP TỨC**: revoke tất cả JWT secrets, force re-login
2. Snapshot evidence (logs, DB state, network captures)
3. Block attacker IP (Cloudflare WAF)
4. Notify: Trí + DPO + leadership
5. Báo cáo Bộ Công an A05 trong 72 giờ (NĐ 13/2023)
6. Nếu PII leaked: notify users
7. Hire forensics nếu nghiêm trọng

---

## Contact list

| Role | Name | Phone | Backup |
|---|---|---|---|
| CEO/CTO | Lê Hữu Trí | 0777722777 | - |
| DPO | Lê Hữu Trí | 0777722777 | - |
| Database admin | TBD | - | - |
| Security lead | TBD | - | - |

## External
- Bộ Công an A05: [...]
- Cloudflare support: dashboard
- MISA support: [...]
- VNPay support: [...]
