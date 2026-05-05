---
date: 2026-04-28
who: Opus orchestrator
severity: high
tags: [ui, css, deploy, git-checkout, uncommitted-loss]
---

# KieuDang CSS fix bị mất do `git checkout` ngầm — phải rollback prod 17:06

## Bối cảnh

- Buổi sáng 28/4 11:15 worker C9 v2 đã apply KieuDang style vào block `[data-theme="maxglass-light"]` trong `apps/web/src/app/globals.css`. Letri xác nhận "đã thấy giao diện ổn".
- Deploy 14:43 + 15:37 thành công với KieuDang OK.
- Buổi chiều em (Opus) dispatch nhiều worker code song song: Wave 1A/B/D, Wave 5 ACL, Storage Monitor, Branch Wizard, Code trang Danh mục SX.
- Lúc ~16:00 fix 33 TS errors do schema TS chưa khớp DB. Trong quá trình đó em hoặc worker chạy `git checkout HEAD -- ...` để clean orphan imports → **làm mất KieuDang fix uncommitted**.
- Deploy 17:06 đẩy version git HEAD lên prod → maxglass-light revert về `rgba(255,255,255,0.95)` solid trắng.

## Sai gì

Cụ thể: KieuDang fix tồn tại CHỈ ở working tree (uncommitted). Khi git checkout/restore một file → mất theo. Em đã không commit ngay sau khi worker apply.

## Hậu quả

- Letri báo "mất giao diện mặt trăng" + "mất luôn catalog hàng hoá" lúc ~17:25 (chữ trắng trên nền trắng = invisible)
- Phải ROLLBACK prod về deploy 15:37 — mất thêm trang `/admin/manufacturing/categories` mới + Wave 5 ACL bảo mật kho
- Letri stress, mất niềm tin: "mày bị điên gì rồi thế"
- Tổn thất ~30 phút (rollback + verify + giải thích)

Có rollback được — backup tar 17:02:58 còn nguyên.

## Nguyên nhân gốc

1. Worker C9 v2 (11:15) apply CSS xong **không tự commit** — chỉ ghi vào working tree
2. Em (Opus) không commit ngay sau khi review worker output
3. Khi fix 33 TS errors lúc ~16:00, em thực hiện `git checkout HEAD -- apps/api/src/database/schema/index.ts` để xoá orphan imports — có khả năng broaden scope vô tình động vào globals.css
4. KHÔNG có bước verify CSS signature TRƯỚC khi deploy
5. KHÔNG có pre-deploy hook check signature
6. Worker output không bắt buộc đề xuất commit message

## Fix

- Rollback prod về 17:02:58 (trước deploy 17:06): `ssh root@157.10.199.124 'mv /opt/pos-system /opt/pos-system.broken-20260428-170258 && mv /opt/pos-system.old-20260428-170258 /opt/pos-system && pm2 restart pos-api pos-web'`
- Verify smoke OK lúc 17:30
- Letri xác nhận "OK đã thấy lại"

## CÁCH TRÁNH LẶP (rules cho Opus + worker)

### Quy tắc 1 — Commit NGAY sau khi worker apply CSS/UI fix
```bash
cd claude/pos-system
git add apps/web/src/app/globals.css
git commit -m "fix(ui): apply KieuDang style for [data-theme=maxglass-light]"
```

### Quy tắc 2 — KIỂM uncommitted TRƯỚC mọi `git checkout`
```bash
git status --short  # phải EMPTY hoặc chỉ file mong muốn revert
```

### Quy tắc 3 — Backup file CSS quan trọng song song
```bash
cp apps/web/src/app/globals.css apps/web/src/app/globals.css.kieudang.bak
```

### Quy tắc 4 — Pre-deploy verify CSS signature
Thêm vào `scripts/safe-deploy.sh`:
```bash
KIEUDANG_COUNT=$(grep -c "rgba(255,255,255,0.10)\|phache.com.vn\|139,94,60" claude/pos-system/apps/web/src/app/globals.css)
if [ "$KIEUDANG_COUNT" -lt 5 ]; then
  fail "ABORT: KieuDang CSS signature missing. Re-apply trước khi deploy."
  exit 1
fi
```

### Quy tắc 5 — Worker apply CSS BẮT BUỘC ghi proposal commit
Worker output trong REPORT phải có dòng:
```
ĐỀ XUẤT COMMIT (Opus chạy ngay):
git add apps/web/src/app/globals.css
git commit -m "fix(ui): ..."
```

### Quy tắc 6 — Memory mới
Đã ghi: `~/.claude/.../memory/feedback_kieudang_must_commit_immediately.md` với 5 quy tắc trên.

## Reference

- Memory: `feedback_kieudang_must_commit_immediately.md` (mới 28/4)
- Memory: `feedback_dark_mode_must_be_dark.md`
- Memory: `feedback_no_bypass_safe_deploy_confirm.md`
- Spec: `orchestrator-ceo/ceos/c9-ux/SPEC-MAXGLASS-LIGHT-KIEUDANG-20260428.md`
- Source style: `claude/project-google-apps-script-lms/lms-english-rebuid-ahy/KieuDang.html`
- Rollback command saved: `/opt/backup/deploy-20260428-170258/pos-system-before.tar.gz`
