# C15 — Checklist quyền truy cập Letri cấp (audit 2026-05-03)

> Anh paste credentials qua nơi an toàn (1Password share / Bitwarden send / encrypted email). **TUYỆT ĐỐI KHÔNG paste rõ trong chat Claude.**

## 1. cPanel Mắt Bão (CRITICAL — chặn backup)

- [ ] URL cPanel (vd `https://kh-cp.matbao.com:2083` hoặc IP)
- [ ] Username
- [ ] Password
- **Em dùng để**: download full source `public_html/` + database export + email config

## 2. Database MySQL (đọc trong `.env` Laravel sau khi có cPanel)

- [ ] Tự lấy được sau khi vào cPanel → File Manager → `.env`
- Em sẽ tự dump bằng phpMyAdmin hoặc cPanel Backup Wizard

## 3. Google Search Console

- [ ] Email anh đang verify GSC với nguyenlieuantoan.com
- [ ] Add em làm "Owner" hoặc "Full user" — **anh tự add qua GSC UI**, không cần chia sẻ password Google
- **Em dùng để**: export URL đang ranking + click data + submit sitemap mới sau migrate

## 4. Tên miền nguyenlieuantoan.com

- [ ] Đăng ký ở đâu? (Mắt Bão / PA / Z.com / GoDaddy?)
- [ ] Quyền sửa DNS (đổi A record khi launch web mới)
- **Em dùng để**: cut DNS từ web Laravel cũ → web Next.js mới khi sẵn sàng

## 5. Phụ trợ (nice-to-have)

- [ ] Google Analytics property ID + quyền Editor
- [ ] Cloudflare account (nếu có) — để bật WAF + cache
- [ ] Facebook Page admin (fb:app_id 271261144126873 trong meta) — để cập nhật OG tags sau khi đổi domain

---

**Khi anh cấp xong #1 + #3 + #4 → em bắt đầu Phase 1 backup ngay (không đập gì).**
