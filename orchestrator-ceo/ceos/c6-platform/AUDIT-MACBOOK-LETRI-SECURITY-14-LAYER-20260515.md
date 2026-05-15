# AUDIT 14 LỚP BẢO MẬT MACBOOK M1 — Anh Letri

**Người thực hiện**: C6 Platform | **Ngày**: 15/5/2026 | **Bám memory**: project_endpoint_security_admin_device.md

> ⚠️ Em chưa kiểm tra trực tiếp Macbook anh được (em chỉ thấy được server VPS, không thấy máy anh). File này liệt kê 14 lớp + lệnh anh TỰ gõ vào ứng dụng "Terminal" trên Macbook để biết hiện trạng. Sau khi anh paste kết quả, em sẽ chốt danh sách 10 việc <6tr cost theo độ ưu tiên.

> 💡 **Tại sao Macbook của anh QUAN TRỌNG hơn máy nhân viên**: Macbook anh giữ "chìa khoá vạn năng" mở server (chứa toàn bộ data 14.756 khách + công thức bí mật + giao dịch ngân hàng). Mất Macbook = mất nhà. Nên em audit 14 lớp này nghiêm túc như két sắt nhà băng.

---

## Tóm tắt 14 lớp — bảng tổng quan

| # | Lớp bảo vệ | Tác dụng đời thường | Mức nguy nếu thiếu | Chi phí | Thời gian setup |
|---|---|---|---|---|---|
| 1 | FileVault — mã hoá ổ cứng | Mất máy → người nhặt không đọc được data | RẤT CAO | 0đ | 30 phút |
| 2 | Firewall macOS | Chặn kết nối lạ vào máy | TRUNG BÌNH | 0đ | 5 phút |
| 3 | Gatekeeper + XProtect | Chặn app malware không ký số | TRUNG BÌNH | 0đ | 5 phút |
| 4 | SIP — chống phá hệ thống | Chống root user phá macOS | TRUNG BÌNH | 0đ | 5 phút |
| 5 | Find My Mac | Mất máy → định vị + khoá xa | CAO | 0đ | 10 phút |
| 6 | Mật khẩu mạnh + TouchID | Chống brute-force | CAO | 0đ | 10 phút |
| 7 | iCloud Keychain + 2FA Apple ID | Chống chiếm tài khoản Apple | CAO | 0đ | 15 phút |
| 8 | SSH key có passphrase | Trộm khoá VPS → vô dụng nếu không passphrase | RẤT CAO | 0đ | 15 phút |
| 9 | Time Machine — backup ổ ngoài mã hoá | Mất máy / dính virus → restore | CAO | ~2 triệu (ổ 2TB) | 1 giờ |
| 10 | VPN khi dùng WiFi công cộng | Chống nghe lén ở café/sân bay | TRUNG BÌNH | 0đ (Cloudflare WARP free) | 15 phút |
| 11 | 1Password / Bitwarden | Lưu password an toàn (không Notes/Excel) | CAO | 100k/tháng | 1 giờ migrate |
| 12 | Browser hardening | Tách tab admin / giải trí | TRUNG BÌNH | 0đ | 1 giờ |
| 13 | Antivirus Malwarebytes | Phát hiện trojan thông thường | THẤP-TB | 0đ (free version) | 15 phút |
| 14 | Auto-lock 1-5 phút | Rời máy → tự khoá màn hình | TRUNG BÌNH | 0đ | 5 phút |

**Cộng dồn**: 4 việc 0đ <1h tổng cho mức P0, ~5 triệu hardware cho P1, ~1-2 triệu license cho P2.

---

## Chi tiết từng lớp

### LỚP 1 — FileVault (mã hoá ổ cứng)

**Tác dụng**: Nếu mất Macbook ở quán cà phê / sân bay / taxi, người nhặt cắm ổ cứng vào máy khác → KHÔNG đọc được data (vì ổ đã được "khoá két sắt" mã hoá). Như két sắt khoá cứng cả ổ cứng, không có mật khẩu của anh thì cạy không ra.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: FileVault đã bật chưa?
**Lý do**: Macbook M1 của anh chứa toàn bộ chìa khoá vào server (file `.ssh` + 1Password vault + session đăng nhập Google/Cloudflare). Nếu chưa mã hoá → mất Macbook là người nhặt mở ổ cứng trong 10 phút bằng cách tháo ổ + cắm vào máy khác. Lộ trắng.
**Anh paste lệnh này vào Terminal**:
```
fdesetup status
```
**Kết quả**:
- Hiện `FileVault is On.` → OK qua lớp 2
- Hiện `FileVault is Off.` → CẦN BẬT NGAY. Vào: System Settings → Privacy & Security → FileVault → Turn On. In recovery key ra giấy, cất KÉT SẮT tại nhà. KHÔNG lưu vào iCloud (vì nếu iCloud bị chiếm thì recovery key cũng lộ).

**Rủi ro nếu thiếu**: Mất Macbook tại café → kẻ trộm gỡ ổ cứng → đọc plain text mọi thứ trong 10-30 phút → có chìa khoá vào server → xoá DB / tống tiền ransomware / lộ data 14.756 KH.

**Hành động đề xuất**: P0 (ưu tiên cao nhất) — bật ngay nếu chưa. Setup 30 phút, máy chạy mã hoá nền 1-2 giờ, KHÔNG ảnh hưởng dùng máy bình thường.

**Chi phí**: 0đ.

---

### LỚP 2 — Firewall macOS

**Tác dụng**: Tường lửa chặn các kết nối lạ từ Internet vào máy. Như cổng nhà có khoá, người lạ không tự ý đi vào sân.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Firewall macOS đã bật chưa?
**Lý do**: Khi anh dùng WiFi café / khách sạn / sân bay, các máy khác trong cùng mạng có thể thử "gõ cửa" Macbook anh. Firewall tắt = ai gõ cửa cũng vào được. Firewall bật = chỉ app anh cho phép mới được kết nối.
**Anh paste lệnh này vào Terminal**:
```
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
```
**Kết quả**:
- Hiện `Firewall is enabled.` → OK qua lớp 3
- Hiện `Firewall is disabled.` → BẬT: System Settings → Network → Firewall → Turn On. Bật thêm "Stealth Mode" (máy không trả lời ping → kẻ scan mạng không thấy Macbook anh tồn tại).

**Rủi ro nếu thiếu**: Dùng WiFi công cộng café → cùng mạng với hacker → bị quét port + khai thác lỗ hổng → cài trojan từ xa.

**Hành động đề xuất**: P0 — bật ngay, 5 phút setup, KHÔNG ảnh hưởng dùng máy.

**Chi phí**: 0đ. (Nâng cấp P2: Little Snitch ~1.1 triệu để chặn cả chiều ra — phát hiện trojan trong máy đang gửi data ra ngoài.)

---

### LỚP 3 — Gatekeeper + XProtect

**Tác dụng**: Apple kiểm tra mọi app trước khi chạy. App không ký số (không rõ ai làm) → chặn. Như bảo vệ chung cư kiểm tra giấy tờ trước khi cho khách vào.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Gatekeeper đã bật chưa?
**Lý do**: Hacker hay gửi file `.dmg` / `.pkg` qua email phishing (giả Cloudflare / AWS / Anthropic). Anh click 2 lần → cài malware. Gatekeeper sẽ chặn nếu file không ký số hợp lệ.
**Anh paste lệnh này vào Terminal**:
```
spctl --status
```
**Kết quả**:
- Hiện `assessments enabled` → OK qua lớp 4
- Hiện `assessments disabled` → BẬT lại: vào System Settings → Privacy & Security → Allow apps from: chọn "App Store and identified developers".

**Rủi ro nếu thiếu**: Email giả "MISA AMIS reset password" → file `.pkg` đính kèm → anh click → trojan cài sẵn keylogger ghi mọi password anh gõ + đọc file ssh.

**Hành động đề xuất**: P0 — kiểm tra ngay. Macbook mới mặc định BẬT, nhưng ai đó hỗ trợ sửa máy có thể đã tắt.

**Chi phí**: 0đ.

---

### LỚP 4 — SIP (System Integrity Protection)

**Tác dụng**: Tầng bảo vệ của macOS, không cho ngay cả tài khoản admin (root) phá các file hệ thống quan trọng. Như luật bảo vệ hiến pháp, ngay cả thủ tướng cũng không sửa được.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: SIP đã bật chưa?
**Lý do**: Nếu malware leo lên được quyền admin trên Macbook anh, SIP sẽ chặn nó sửa các file hệ thống → malware khó "trụ lâu". Nếu SIP tắt → malware cài vĩnh viễn.
**Anh paste lệnh này vào Terminal**:
```
csrutil status
```
**Kết quả**:
- Hiện `System Integrity Protection status: enabled.` → OK qua lớp 5
- Hiện `System Integrity Protection status: disabled.` → CẦN BẬT lại. Quy trình: tắt máy → nhấn giữ nút nguồn → chọn Recovery Mode → Terminal → gõ `csrutil enable` → khởi động lại.

**Rủi ro nếu thiếu**: Một số dev tắt SIP để debug rồi quên bật lại → malware lợi dụng cài vĩnh viễn vào hệ thống → reinstall macOS cũng còn.

**Hành động đề xuất**: P0 — kiểm tra ngay. Macbook mới mặc định BẬT.

**Chi phí**: 0đ.

---

### LỚP 5 — Find My Mac

**Tác dụng**: Mất Macbook → vào icloud.com định vị bản đồ + khoá từ xa + xoá data từ xa. Như app "tìm điện thoại" cho Macbook.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Find My Mac đã bật chưa?
**Lý do**: Quên Macbook ở quán cà phê / taxi → có 30-60 phút vàng để khoá máy từ xa qua icloud.com trước khi tên trộm gỡ đăng xuất / mở máy được. Không bật = bó tay.
**Anh kiểm tra trong System Settings**:
1. Mở System Settings (biểu tượng bánh răng)
2. Bấm tên anh (avatar Apple ID) ở đầu danh sách
3. Chọn "iCloud" → tìm dòng "Find My Mac"
4. Phải hiện "On" cho cả "Find My Mac" và "Find My network"

**Kết quả**:
- Cả 2 đều "On" → OK qua lớp 6
- Có dòng "Off" → bấm vào → bật lên → khai thác hơn nữa: bật "Activation Lock" để kẻ trộm không cài lại macOS được.

**Rủi ro nếu thiếu**: Mất máy → kẻ trộm reset lại Macbook → bán lại 25-30 triệu → anh không lấy lại được + data nếu chưa FileVault thì lộ luôn.

**Hành động đề xuất**: P0 — bật ngay, 10 phút setup.

**Chi phí**: 0đ.

---

### LỚP 6 — Mật khẩu mạnh + TouchID

**Tác dụng**: Mật khẩu đăng nhập Macbook đủ dài + dùng TouchID quét vân tay thay vì gõ tay (đỡ bị nhìn lén).

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Mật khẩu đăng nhập Macbook đang bao nhiêu ký tự?
**Lý do**: Mật khẩu 6 ký tự dạng `123456` / `letri88` → máy thử brute-force 5 triệu lần/giây = vỡ trong 5 phút. Mật khẩu ≥ 12 ký tự kèm chữ hoa / số / ký tự đặc biệt = thử hàng nghìn năm không vỡ.
**Anh tự kiểm tra (không cần lệnh)**:
- Nếu mật khẩu hiện tại < 12 ký tự HOẶC dạng dễ đoán (tên / sinh nhật / 123456) → ĐỔI NGAY: System Settings → Touch ID & Password → Change Password → đặt câu mật khẩu ≥ 16 ký tự dạng `Caphe-Sang-7h-Cuoi-Tuan!` (câu tiếng Việt dễ nhớ, khó đoán).
- Nếu chưa cài TouchID → cài 2-3 ngón tay: System Settings → Touch ID & Password → Add Fingerprint.

**Kết quả**:
- Mật khẩu ≥ 16 ký tự + có TouchID → OK qua lớp 7
- Mật khẩu < 12 ký tự HOẶC dễ đoán → đổi ngay theo hướng dẫn trên

**Rủi ro nếu thiếu**: Mất máy + mật khẩu yếu = vỡ trong vài phút (kể cả có FileVault, vì FileVault hỏi cùng mật khẩu này).

**Hành động đề xuất**: P0 — đổi ngay nếu < 16 ký tự. 10 phút setup.

**Chi phí**: 0đ.

---

### LỚP 7 — iCloud Keychain + 2FA Apple ID

**Tác dụng**: Tài khoản Apple ID của anh phải có xác thực 2 lớp (2FA). Không có = ai biết mật khẩu Apple ID anh = chiếm toàn bộ iCloud + iMessage + Photos + Find My.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: 2FA Apple ID đã bật chưa?
**Lý do**: Hacker tìm được mật khẩu Apple ID (qua data leak website cũ) → đăng nhập icloud.com → vô hiệu Find My Mac của anh → đọc Photos / iMessage. 2FA = thêm bước OTP gửi vào iPhone trước khi đăng nhập được.
**Anh kiểm tra trong System Settings**:
1. Mở System Settings → bấm tên anh ở đầu
2. Chọn "Sign-In & Security"
3. Tìm dòng "Two-Factor Authentication" — phải hiện "On"

**Kết quả**:
- "On" → OK qua lớp 8
- "Off" → bật ngay: bấm Turn On → thêm số điện thoại tin cậy → xác nhận OTP.

**Rủi ro nếu thiếu**: Hacker chiếm Apple ID → xoá Find My Mac từ xa → trộm máy KHÔNG bị khoá → restore Photos / iCloud Notes / Keychain (password lưu Safari) lên máy khác → lộ trắng.

**Hành động đề xuất**: P0 — bật 2FA ngay, 15 phút setup.

**Chi phí**: 0đ. Nâng cấp P1: dùng YubiKey thay vì SMS OTP (chống bị trộm SIM swap).

---

### LỚP 8 — SSH key có passphrase (CỰC QUAN TRỌNG)

**Tác dụng**: SSH key là "chìa khoá vào server VPS" của anh. Nếu có passphrase = chìa khoá có thêm mật mã, ai cầm chìa cũng vô dụng nếu không biết mật mã. Đây là LỚP QUAN TRỌNG NHẤT vì SSH key = chìa khoá vạn năng vào nhà.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: SSH key của anh có passphrase chưa?
**Lý do**: Trojan trên Macbook copy file SSH key gửi về máy hacker. Nếu KHÔNG passphrase → hacker dùng key ngay → SSH vào VPS xoá DB / cài ransomware / lộ data 14.756 KH. Nếu CÓ passphrase → key copied = vô dụng vì hacker không biết passphrase.
**Anh paste lệnh này vào Terminal**:
```
ssh-keygen -y -f ~/.ssh/id_ed25519
```
**Kết quả**:
- Hiện ra một chuỗi dài kiểu `ssh-ed25519 AAAAC3NzaC1l...` NGAY KHÔNG hỏi gì → KHÔNG có passphrase (rất nguy hiểm)
- Hiện ra `Enter passphrase:` yêu cầu nhập mật mã → OK có passphrase qua lớp 9
- Hiện `No such file` → anh chưa có SSH key dạng ed25519, có thể đang dùng dạng cũ `id_rsa`. Gõ thêm `ls -la ~/.ssh/` để xem file nào.

**Nếu chưa có passphrase**: tạo key mới có passphrase + thay key cũ trên VPS.
```
ssh-keygen -t ed25519 -a 100 -f ~/.ssh/id_ed25519_new
```
Khi hỏi passphrase, đặt câu ≥ 20 ký tự dạng `Toi-Yeu-Caphe-Sang-Wecha-2026!`. Sau đó báo em, em hướng dẫn copy key mới lên VPS rồi xoá key cũ.

**Bonus — agent timeout 1 giờ** (sau khi có passphrase): chỉ giữ passphrase trong bộ nhớ 1 giờ rồi quên đi:
```
ssh-add -t 3600 ~/.ssh/id_ed25519
```

**Rủi ro nếu thiếu**: Trojan đọc SSH key trong 30 giây → upload về server hacker → hacker SSH vào VPS prod ngay → xoá hết DB → ransomware. Đây là cảnh tệ nhất.

**Hành động đề xuất**: P0 — TỐI ƯU TIÊN. 15 phút setup. Nếu chưa có passphrase, đây là việc CỐT LÕI phải làm ngay tuần này.

**Chi phí**: 0đ. Nâng cấp P1: YubiKey hardware key ~3 triệu (chống cả trường hợp passphrase bị keylog).

---

### LỚP 9 — Time Machine — backup ổ ngoài mã hoá

**Tác dụng**: Tự động sao chép toàn bộ máy ra ổ cứng ngoài mỗi giờ. Dính virus ransomware mã hoá hết file → cắm ổ ngoài → restore lại. Như có "bản sao dự phòng" của Macbook.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Time Machine đã bật chưa?
**Lý do**: Ransomware mã hoá toàn bộ file Macbook → đòi 5000 USD bitcoin để giải mã. Không backup = chấp nhận trả hoặc mất hết. Có backup = format máy + restore = 2 giờ là xong, KHÔNG trả tiền.
**Anh kiểm tra trong System Settings**:
1. Mở System Settings → tìm "Time Machine"
2. Xem có hiện ổ ngoài đang backup không
3. Xem ngày backup gần nhất

**Kết quả**:
- Có ổ ngoài backup trong 7 ngày qua → OK qua lớp 10
- Chưa có ổ ngoài / chưa backup → MUA ổ cứng ngoài 2TB (~2 triệu, hiệu SanDisk / Samsung T7) → cắm vào → System Settings → Time Machine → Add Backup Disk → CHỌN encrypted (mã hoá) → đặt mật khẩu mạnh cho ổ → để máy backup qua đêm.

**Quy tắc cất ổ backup**:
- KHÔNG cất chung phòng với Macbook (kẻ trộm vào nhà bê cả 2 đi)
- Cất tủ khoá phòng khác / nhà mẹ / két sắt văn phòng
- Test restore mỗi 3 tháng (kéo 1-2 file ra xem có mở được không)

**Rủi ro nếu thiếu**: Ransomware mã hoá toàn ổ → mất hết source code project / file kế toán / hợp đồng / công thức / hình ảnh KH. Không backup = phải trả 5000-50000 USD bitcoin.

**Hành động đề xuất**: P1 — mua ổ 2TB tuần này, setup 1 giờ.

**Chi phí**: ~2 triệu cho ổ ngoài 2TB. KHÔNG phí license (Time Machine miễn phí).

---

### LỚP 10 — VPN khi dùng WiFi công cộng

**Tác dụng**: Khi anh làm việc ở café / khách sạn / sân bay, WiFi đó có thể bị giả mạo hoặc bị hacker cùng mạng nghe lén. VPN tạo "đường hầm mã hoá" từ Macbook anh đến server VPN → ai cùng WiFi cũng chỉ thấy gói tin mã hoá không đọc được.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Có app VPN nào đang cài trên Macbook không?
**Lý do**: Café trên đường → WiFi tên "Free_WiFi" → có thể là hacker giả mạo. Anh đăng nhập admin ERP → hacker đọc được JWT cookie → vào admin. VPN bật = traffic được mã hoá đến tận server VPN, hacker chỉ thấy "noise" vô nghĩa.
**Anh tự kiểm tra**:
- Mở Launchpad → tìm: Cloudflare WARP / NordVPN / ExpressVPN / ProtonVPN / TunnelBear
- Có 1 trong các app trên = OK qua lớp 11
- KHÔNG có → cài Cloudflare WARP miễn phí: tải tại 1.1.1.1 (chính là Cloudflare, không phải app lạ), bấm Install, mở app, bật toggle.

**Kết quả**:
- Có app VPN + bật khi ở quán cà phê → OK
- Chưa có → cài Cloudflare WARP free (15 phút)

**Quy tắc dùng VPN**:
- LUÔN bật khi không ở văn phòng / nhà
- Tắt khi ở nhà (vì WiFi nhà đã tin cậy, VPN bật vô ích thêm chậm)
- Café / khách sạn / sân bay / công viên = BẬT 100%

**Rủi ro nếu thiếu**: WiFi café bị MITM (man-in-the-middle) → đọc traffic admin → lấy JWT → vào ERP xoá khách / chuyển tiền giả.

**Hành động đề xuất**: P1 — cài Cloudflare WARP free trong 15 phút.

**Chi phí**: 0đ (Cloudflare WARP free). Nâng cấp P3: NordVPN / ProtonVPN trả phí ~80-150k/tháng nếu cần exit node nước ngoài.

---

### LỚP 11 — 1Password / Bitwarden (két sắt mật khẩu)

**Tác dụng**: Tất cả mật khẩu (admin ERP / MISA / AWS / Cloudflare / Gmail / Apple ID / hơn 100 site khác) lưu trong 1 "két sắt phần mềm" có khoá master. KHÔNG bao giờ ghi giấy / Notes / Excel.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Anh đang lưu password ở đâu?
**Lý do**: Lưu Notes app = nếu Macbook bị hack, malware đọc Notes trong 5 giây = lộ toàn bộ password. Lưu Excel = tương tự. Lưu giấy = mất giấy là tiêu. 1Password / Bitwarden = mã hoá AES-256, không có master pass thì không mở được, kể cả Apple cũng không mở được.
**Anh tự kiểm tra**:
- Có app 1Password / Bitwarden đang dùng = OK qua lớp 12
- Đang lưu Notes / Excel / giấy / nhớ trong đầu → P1 cần migrate

**Cách migrate sang Bitwarden (miễn phí dùng cá nhân)**:
1. Tải Bitwarden (Mac App Store hoặc bitwarden.com)
2. Đăng ký tài khoản với email + Master Password ≥ 24 ký tự (câu kiểu `Toi-Mo-Quan-Caphe-Wecha-2026-Sang-Sang!`)
3. Bật 2FA cho tài khoản Bitwarden (qua app Google Authenticator / YubiKey)
4. Nhập từng password vào: tên site / username / password / ghi chú
5. Sau khi nhập đủ, XOÁ password khỏi Notes / Excel + tẩy giấy
6. Mỗi khi đăng nhập web, mở Bitwarden, copy password, paste

**Khuyến nghị**: Bitwarden FREE đủ dùng. Nếu muốn nhiều tính năng (chia sẻ với NV, audit) → 1Password Business ~100k/tháng/user.

**Rủi ro nếu thiếu**: Trojan đọc Notes app → 100% password lộ → mất toàn bộ tài khoản trong 1 đêm.

**Hành động đề xuất**: P1 — setup tuần này, ~1 giờ migrate.

**Chi phí**: 0đ (Bitwarden free) HOẶC 100k/tháng (1Password Family).

---

### LỚP 12 — Browser hardening (tách tab admin / giải trí)

**Tác dụng**: Tab anh duyệt Facebook / Youtube / website lạ → KHÔNG được CHUNG profile với tab anh đăng nhập admin ERP. Như 2 phòng riêng trong nhà, phòng khách (giải trí) không kết nối phòng két (admin).

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Anh đăng nhập admin ERP cùng browser với Facebook / Youtube không?
**Lý do**: Anh click 1 quảng cáo lạ trên Facebook → website đó có lỗ hổng → đọc được cookie admin ERP cùng browser → vào /admin xoá data. Tách 2 browser hoặc 2 profile = anh click quảng cáo lạ thì chỉ cookie giải trí lộ, cookie admin an toàn.

**3 cách tách (chọn 1)**:

**Cách 1 — Brave Browser dedicated cho admin** (đơn giản nhất, em recommend):
- Tải Brave Browser cho riêng việc admin ERP / MISA / AWS / Cloudflare
- Chrome / Safari hiện tại dùng cho Facebook / Youtube / mua sắm / lướt web
- Quy tắc: ADMIN = Brave, GIẢI TRÍ = Chrome. KHÔNG lẫn.

**Cách 2 — Firefox Container** (gọn hơn nhưng cần học):
- Tải Firefox + extension "Multi-Account Container"
- Tạo container "Admin" với màu đỏ → mở admin ERP / MISA / AWS trong container này
- Tạo container "Giải trí" với màu xanh → mở Facebook / Youtube trong container này
- 2 container không thấy cookie của nhau

**Cách 3 — Chrome Profile**:
- Chrome → click avatar góc trên phải → Add Profile → đặt tên "Wecha Admin"
- Profile 1 = giải trí, Profile 2 = admin
- Mỗi profile có icon khác nhau

**Quy tắc extension**:
- Browser admin CHỈ cài: uBlock Origin (chặn quảng cáo) + Bitwarden (auto-fill password). Hết. KHÔNG cài thêm gì.
- Browser giải trí có thể cài nhiều hơn nhưng KHÔNG đăng nhập admin trên đó.

**Rủi ro nếu thiếu**: Click 1 quảng cáo Facebook tải file ZIP → file có lỗ hổng exploit Chrome 0-day → hacker đọc cookie admin ERP cùng Chrome → vào /admin → xoá 14.756 KH.

**Hành động đề xuất**: P2 — 1 giờ migrate, làm trong tuần này.

**Chi phí**: 0đ.

---

### LỚP 13 — Antivirus Malwarebytes

**Tác dụng**: Phần mềm quét malware định kỳ + chặn site độc khi anh duyệt web. Như đội cảnh vệ tuần tra trong nhà 24/7.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Có app antivirus nào trên Macbook không?
**Lý do**: macOS có XProtect mặc định nhưng database virus update chậm + chỉ phát hiện malware phổ biến. Malwarebytes free version quét sâu hơn, phát hiện trojan / adware mới nhất. Nên có thêm 1 lớp.
**Anh tự kiểm tra**:
- Mở Launchpad → tìm "Malwarebytes" hoặc "Avast" hoặc "Bitdefender"
- Có 1 trong các app trên + cập nhật trong 30 ngày qua = OK qua lớp 14
- Không có → cài Malwarebytes free

**Cách cài Malwarebytes free**:
1. Tải tại malwarebytes.com (CHỈ tải từ site chính thức, KHÔNG tải từ link Google ads)
2. Cài đặt, mở app
3. Bấm "Scan" → để chạy 10-15 phút quét toàn máy
4. Xem báo cáo, xoá threat phát hiện
5. Set quét tự động hàng tuần (Settings → Schedule)

**Lưu ý**: Free version chỉ scan thủ công + on-demand. KHÔNG cần mua Premium ($40/năm) vì Macbook M1 ít virus hơn Windows.

**Rủi ro nếu thiếu**: Trojan cài lén từ file đính kèm / download → chạy nền nhiều tháng → ăn cắp dần data → khó phát hiện nếu không có antivirus quét.

**Hành động đề xuất**: P2 — 15 phút cài.

**Chi phí**: 0đ (free version đủ dùng).

---

### LỚP 14 — Auto-lock 1-5 phút

**Tác dụng**: Anh rời máy 2 phút đi vệ sinh / pha cà phê → màn hình tự khoá → cần mật khẩu / TouchID mở lại. Tránh người khác liếc vào / chụp màn hình lúc anh vắng.

**Trạng thái hiện tại**: ❓ Cần anh kiểm tra

**Em kiểm tra**: Auto-lock đặt bao nhiêu phút?
**Lý do**: Anh ngồi café với khách, đi vệ sinh 3 phút → khách / người bên cạnh liếc vào Macbook → thấy giao diện admin ERP với data 14.756 KH → chụp ảnh điện thoại. Đặt lock 1 phút = chỉ cần đi 1 phút là máy khoá.
**Anh kiểm tra trong System Settings**:
1. System Settings → Lock Screen
2. Xem dòng "Require password after screen saver begins or display is turned off"
3. Phải đặt: "Immediately" hoặc "5 seconds" (sau khi màn hình tắt)
4. Xem dòng "Start Screen Saver when inactive" → đặt 1 phút (hoặc 2 phút)

**Kết quả**:
- "Immediately" + screen saver 1 phút = OK
- Đang là "5 minutes" hoặc "Never" → đổi ngay xuống "Immediately" + 1 phút

**Bonus — Hot Corner khoá nhanh**:
- System Settings → Desktop & Dock → Hot Corners (cuối trang)
- Đặt 1 góc màn hình (vd: top-right) = "Lock Screen"
- Anh vẩy chuột lên góc đó = máy khoá ngay, không cần đợi 1 phút

**Rủi ro nếu thiếu**: Rời máy 5 phút → 1 NV / khách hàng / bạn chụp màn hình điện thoại data nhạy cảm. Hoặc hacker xã hội kỹ thuật (đi cùng anh đến văn phòng) thừa cơ chạy lệnh nhanh.

**Hành động đề xuất**: P0 — 5 phút setup.

**Chi phí**: 0đ.

---

## Tổng kết — 10 việc theo độ ưu tiên

Sau khi anh paste kết quả 14 lệnh check ở trên, em sẽ chốt CHÍNH XÁC danh sách này. Tạm thời em đề xuất theo memory pattern + brief C6:

### Bảng 10 việc P0/P1/P2

| Priority | Việc | Effort | Chi phí | Lớp liên quan |
|---|---|---|---|---|
| P0 | Bật FileVault (mã hoá ổ) | 30 phút | 0đ | 1 |
| P0 | Lock screen 1 phút + TouchID + Hot Corner | 10 phút | 0đ | 14 |
| P0 | SSH key passphrase + agent timeout 1h | 15 phút | 0đ | 8 |
| P0 | Tắt SSH agent forwarding (-A) | 5 phút | 0đ | 8 |
| P0 | Kiểm tra Firewall + Gatekeeper + SIP đều ON | 15 phút | 0đ | 2, 3, 4 |
| P0 | Bật 2FA Apple ID + Find My Mac | 15 phút | 0đ | 5, 7 |
| P1 | Mua 2 YubiKey 5C (1 dùng + 1 backup) | Order Amazon | ~3 triệu | 7, 8, 11 |
| P1 | Setup Bitwarden / 1Password vault | 1 giờ migrate | 0đ - 100k/tháng | 11 |
| P1 | Mua ổ cứng 2TB + bật Time Machine encrypted | 1 giờ setup | ~2 triệu | 9 |
| P1 | Cài Cloudflare WARP VPN free | 15 phút | 0đ | 10 |
| P2 | Little Snitch firewall outbound | $45 1 lần | ~1.1 triệu | 2 (nâng cấp) |
| P2 | Brave / Firefox Container hardening | 1 giờ migrate | 0đ | 12 |
| P2 | Malwarebytes free + scan định kỳ | 15 phút | 0đ | 13 |

**Tổng cost ngay**: ~6-7 triệu hardware + license (mua 1 lần) + 100k/tháng nếu chọn 1Password.
**Tổng effort anh Letri**: ~nửa ngày setup + 1 lần mua hardware.

---

## Roadmap 30 ngày triển khai

| Tuần | Việc | Anh làm hay nhờ em |
|---|---|---|
| Tuần 1 (16-22/5) | 6 việc P0 = 0đ, dưới 1.5 giờ tổng — FileVault / Lock / SSH passphrase / Firewall check / 2FA Apple / VPN | Anh tự làm theo hướng dẫn |
| Tuần 1 cuối | Đặt mua 2 YubiKey + ổ 2TB trên Tiki / Amazon | Anh order |
| Tuần 2 (23-29/5) | Nhận hàng → setup YubiKey GitHub/AWS/Cloudflare + Time Machine + Bitwarden | Em hướng dẫn từng bước, anh paste lệnh |
| Tuần 3 (30/5-5/6) | Browser hardening (Brave / Firefox Container) + Malwarebytes scan | Anh tự setup |
| Tuần 4 (6-12/6) | Little Snitch (nếu cần) + drill diễn tập "giả vờ mất Macbook" để biết quy trình | Em + anh cùng |

---

## Khi phát hiện bị hack — 6 bước emergency

(Em tóm tắt từ memory chi tiết, dành cho anh đọc và biết ai làm gì):

### Bước 1 — Phát hiện (1 phút đầu)
- **Dấu hiệu**: Có cảnh báo "Login lạ" từ Cloudflare / Google / Apple. Hoặc anh thấy chuột tự di chuyển. Hoặc dashboard ERP thấy đơn hàng lạ.
- **Anh làm ngay**: KHÔNG tắt máy (mất bằng chứng). Chụp ảnh màn hình bằng iPhone. Báo em qua Zalo / chat.

### Bước 2 — Cô lập (5-15 phút)
- Em làm: chặn IP nghi ngờ trên Cloudflare, vô hiệu mọi phiên đăng nhập admin, đổi mật khẩu database, tắt tạm dịch vụ nếu cần.
- Anh: rút cáp mạng Macbook hoặc tắt WiFi (cắt kết nối hacker), KHÔNG tắt nguồn máy.

### Bước 3 — Điều tra (30 phút - 2 giờ)
- Em làm: chụp snapshot ổ Macbook, đọc log server, ghi timeline "hacker vào lúc nào, làm gì, lấy gì".
- Anh: kể em mọi việc bất thường gần đây (email lạ click, file lạ tải, người lạ mượn máy).

### Bước 4 — Khôi phục (2-12 giờ)
- Em làm: phục hồi database từ bản backup, đổi toàn bộ mật khẩu / khoá API / chìa khoá nội bộ, vá lỗ hổng đã bị khai thác.
- Anh: cài lại Macbook (clean install macOS) → restore từ Time Machine bản pre-incident.

### Bước 5 — Báo cáo (24 giờ)
- Anh báo: luật sư + người phụ trách bảo vệ dữ liệu cá nhân (DPO).
- **Pháp luật**: Nếu lộ thông tin của ≥ 100 khách hàng → BẮT BUỘC báo Bộ Công an trong 72 giờ (Nghị định 13/2023). Phạt 80-100 triệu nếu không báo + 1-5% doanh thu năm.
- Báo khách hàng bị ảnh hưởng qua email / SMS + yêu cầu họ đổi mật khẩu.

### Bước 6 — Rút kinh nghiệm (1 tuần sau)
- Em viết báo cáo lessons-learned đầy đủ: hacker vào bằng cách nào, lỗ hổng nào, cách vá vĩnh viễn.
- Cập nhật phòng thủ thiếu (vd: phát hiện thiếu lớp nào thì bổ sung).
- Drill diễn tập lại với NV (giả vờ phishing email, xem ai click).

---

## Reference

- Memory: `project_endpoint_security_admin_device.md` (14 lớp B chi tiết + Zero Trust architecture)
- Brief: `c6-platform/BRIEF-C6-PLATFORM-DISK-SECURITY-DEPLOY-20260515.md`
- Pháp luật: Nghị định 13/2023 về bảo vệ dữ liệu cá nhân (phải báo Bộ Công an trong 72h nếu lộ PII ≥ 100 KH)
- Memory feedback Letri: `feedback_letri_no_code_jargon_strict.md` (đời thường, không jargon)

---

## Lưu ý cuối — anh cần biết

1. **Không phải làm hết 14 lớp trong 1 ngày**. Tuần 1 chỉ cần 6 việc P0 (1.5 giờ) là Macbook anh đã chắc chắn hơn 70%. Còn lại trải dài 3 tuần.

2. **Cốt lõi nhất là LỚP 8 (SSH passphrase) + LỚP 1 (FileVault)**. Nếu chỉ làm được 2 việc duy nhất tuần này, làm 2 cái này. Đây là 2 cánh cửa chính vào "nhà" anh.

3. **YubiKey không bắt buộc tuần đầu**. Nó là lớp bảo vệ cao cấp (hardware), order Amazon mất 1-2 tuần về Việt Nam. Tuần 1 anh xài passphrase + 2FA TOTP (Google Authenticator) là đủ tạm thời.

4. **Em không tự chạy lệnh trên Macbook anh được**. Em chỉ AUDIT trên giấy. Anh paste 14 lệnh check em đã viết sẵn ở trên → trả em kết quả → em chốt danh sách CHÍNH XÁC những việc anh cần làm theo thứ tự ưu tiên.

5. **Nếu bị hack giữa chừng audit**: gọi em ngay qua Zalo / chat ERP. Em có quy trình 6 bước emergency response sẵn ở trên.
