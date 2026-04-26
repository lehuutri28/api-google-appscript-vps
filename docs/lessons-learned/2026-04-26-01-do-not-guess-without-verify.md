---
date: 2026-04-26
who: Opus orchestrator (session 26/4)
severity: high
tags: [verify, audit, reporting]
---

# Không được đoán fact mà không verify

## Bối cảnh
Đang viết file `GAP_ANALYSIS_AND_FIX_PLAN.md` so sánh chuẩn CLAUDE.md vs codebase thực tế. Phần "8 vấn đề CAO" có 2 mục: "Backup chưa tự động" và "2FA chưa có".

## Sai gì
- Mục **"Backup chưa tự động"** → em viết là "❌ chưa có" mà KHÔNG SSH check VPS
- Mục **"2FA chưa có"** → em viết "❌ chưa có" mà KHÔNG đọc folder `apps/api/src/modules/auth/`
- Mục **"Audit log chưa có"** → đoán "không thấy module riêng" mà chỉ grep sơ

## Hậu quả
- Letri phát hiện em đoán → mất uy tín báo cáo
- Phải verify lại + viết rev 2 + thêm cột "Verify"
- Letri lo "có chỗ khác cũng đoán không?"

## Nguyên nhân gốc
- Tham nhanh, viết theo "cảm giác" thay vì check
- Không phân biệt rõ "đoán" vs "verified"
- Không có cột "Verify" trong bảng để buộc bản thân ghi nguồn

## Fix
- Verify ngay 4 mục ❓: SSH `crontab -l` + `systemctl list-timers` (backup), `ls auth/` + grep (2FA)
- Rev 2 file GAP có cột **Verify**: 📖 đọc file / 🔍 grep / 🖥 SSH / ❓ chưa làm
- Thêm section "4 chỗ em đoán sai" trong rev 2

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc:**
1. Mọi báo cáo so sánh CHUẨN vs THỰC TẾ → BẮT BUỘC có cột "Verify" với ký hiệu nguồn
2. Trước khi viết "❌ chưa có" → grep + ls + SSH ít nhất 1 lần
3. Nếu không verify được → ghi "❓ chưa verify" thay vì "❌ chưa có"
4. Khi liệt kê N chỗ thiếu → cuối báo cáo BẮT BUỘC có section "X chỗ em đoán/chưa verify"

**Hook đề xuất:**
- Tạo `.claude/hooks/on-edit/03-block-unverified-claims.sh`: nếu file MD có pattern `❌ (chưa|không) (có|tồn tại)` mà KHÔNG có cột Verify trong cùng table → cảnh báo

## Reference
- File GAP rev 2: `orchestrator-ceo/erp_code_rules/GAP_ANALYSIS_AND_FIX_PLAN.md` (sẽ archive)
- CLAUDE.md v3 đã ghi rule này trong section "Output format" rule 16
