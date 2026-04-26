# Memory rule: KHÔNG xoá MD, luôn archive

> Severity: **CRITICAL** | Apply: Mọi session, mọi worker/dev/AI

## Rule

**KHÔNG `rm -rf` file MD bất kỳ.** Luôn `git mv` vào `_archive/<category>/<date>/`.

## Lý do

Sai sót quá khứ là tài sản. File "không cần thiết" hôm nay có thể là **history quan trọng** ngày mai (audit, compliance, lessons learned, decision rationale).

## Đúng cách

```bash
mkdir -p _archive/legacy/<topic>-$(date +%Y-%m-%d)
git mv FILE.bak _archive/legacy/<topic>-$(date +%Y-%m-%d)/
cat > _archive/legacy/<topic>-$(date +%Y-%m-%d)/README.md << EOF
Archived: $(date +%Y-%m-%d)
Reason: [vì sao archive]
Replacement: [file mới ở đâu]
EOF
```

## Sai cách (CẤM)

```bash
rm CLAUDE.md.bak                    # MẤT history
rm -rf orchestrator-ceo/            # MẤT toàn bộ context
sed -i '/old/d' rule.md             # MẤT từng dòng
```

## Exception

Chỉ xoá files trong `_archive/` sau **7 năm** (theo Luật Kế toán retention) + DPO + Letri approve bằng văn bản.

## Reference

- IA Section F (KHÔNG XOÁ rule)
- Lessons learned: `docs/lessons-learned/`
- Letri yêu cầu 26/4: "kể cả các file thừa kế không được xoá mà phải lưu lại khi cần xem lại"
