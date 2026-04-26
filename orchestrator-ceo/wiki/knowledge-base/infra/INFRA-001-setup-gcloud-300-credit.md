# INFRA-001 — Hướng dẫn kích hoạt Google Cloud $300 Free Credit + tạo Service Account cho n8n

## Tổng quan

- **Mục đích**: Kích hoạt $300 free credit Google Cloud, cấu hình IAM/Org Policy, tạo Service Account JSON key để n8n gọi Vertex AI API.
- **Thời gian dự kiến**: ~30–45 phút.
- **Yêu cầu trước khi làm**:
  - Tài khoản Gmail mới (chưa từng đăng ký Google Cloud free trial).
  - Credit card hợp lệ (không bị charge nếu tổng chi phí dưới $300 và không upgrade lên paid).
  - Đã là admin tổ chức (Organization Admin) trên Google Cloud.
- **Người thực hiện**: IT Admin / DevOps.
- **Ngôn ngữ giao diện**: Hướng dẫn viết theo tiếng Anh; nếu console hiển thị tiếng Pháp thì tên menu tương đương ghi kèm trong ngoặc.

---

## Mục lục

1. [Bước 1: Chuyển view sang Organization](#bước-1-chuyển-view-sang-organization)
2. [Bước 2: Gán 11 IAM roles cấp Organization](#bước-2-gán-11-iam-roles-cấp-organization)
3. [Bước 3: Tắt 2 Org Policies chặn tạo Service Account key](#bước-3-tắt-2-org-policies-chặn-tạo-service-account-key)
4. [Bước 4: Kích hoạt billing $300 + link vào project](#bước-4-kích-hoạt-billing-300--link-vào-project)
5. [Bước 5: Enable Vertex AI API](#bước-5-enable-vertex-ai-api)
6. [Bước 6: Tạo Service Account + tải JSON key](#bước-6-tạo-service-account--tải-json-key)
7. [Bước 7: Import key vào n8n](#bước-7-import-key-vào-n8n)
8. [Bước 8: Verify hoạt động end-to-end](#bước-8-verify-hoạt-động-end-to-end)
9. [FAQ / Troubleshooting](#faq--troubleshooting)
10. [Tham chiếu](#tham-chiếu)

---

## Bước 1: Chuyển view sang Organization

**Mục đích**: Để thao tác IAM và Org Policy ở cấp tổ chức thay vì chỉ trong một project cụ thể — nếu không chuyển, nhiều setting sẽ không xuất hiện.

**Thao tác**:

1.1. Truy cập [https://console.cloud.google.com](https://console.cloud.google.com), đăng nhập bằng tài khoản admin.

1.2. Ở góc trên cùng bên trái, nhấn vào **dropdown project** (thường hiển thị tên project đang chọn hoặc "Select a project").

1.3. Trong cửa sổ pop-up hiện ra, chọn tab **All** hoặc tab **Browse**.

1.4. Tìm dòng có icon hình tòa nhà (organization icon) — đây là tên tổ chức của bạn (ví dụ: `yourdomain.com`). Nhấn vào **tên tổ chức** đó (không phải vào một project con bên trong).

1.5. Thanh header sẽ chuyển thành: `Google Cloud > <Tên tổ chức>` thay vì tên project.

**Verify**: URL đổi thành dạng `https://console.cloud.google.com/iam-admin/...?organizationId=<ORG_ID>`. Phần breadcrumb header hiển thị tên organization, không phải tên project.

**Lỗi thường gặp**: Nếu không thấy tab organization trong dropdown, tài khoản chưa được cấp quyền Organization Viewer trở lên. Liên hệ super admin để được thêm vào organization trước.

---

## Bước 2: Gán 11 IAM roles cấp Organization

**Mục đích**: Tài khoản thực hiện phải có đủ quyền để chỉnh Org Policy, tạo billing, tạo project, tạo Service Account key — thiếu bất kỳ role nào sẽ bị 403 ở các bước sau.

**Thao tác**:

2.1. Vào menu trái, chọn **IAM & Admin** > **IAM**.

2.2. Đảm bảo scope đang là **Organization** (xem breadcrumb header).

2.3. Nhấn **+ Grant Access** (nút màu xanh góc trên).

2.4. Trong ô **New principals**, nhập email tài khoản admin đang thực hiện.

2.5. Trong ô **Role**, thêm lần lượt 11 roles sau (nhấn **+ Add another role** sau mỗi role):

| # | Role Name |
|---|-----------|
| 1 | `Service Usage Admin` |
| 2 | `Billing Account Admin` |
| 3 | `Organization Administrator` |
| 4 | `Service Account API Key Binding Admin` |
| 5 | `Organization Policy Administrator` |
| 6 | `Firebase Rules Admin` |
| 7 | `Billing Account Creator` |
| 8 | `Project Creator` |
| 9 | `Project Mover` |
| 10 | `Organization Role Viewer` |
| 11 | `Workforce Pool Admin` |

2.6. Nhấn **Save**. Chờ vài giây để policy propagate.

**Verify**: Quay lại trang IAM, tìm email vừa cấp — phải thấy đủ 11 roles trong cột "Role". Nếu dùng bộ lọc, tìm theo email.

**Lỗi thường gặp**:
- Nếu không tìm thấy role `Service Account API Key Binding Admin`: gõ từng từ riêng lẻ trong ô search role, một số role chỉ hiện khi scroll. Đảm bảo scope đang là Organization chứ không phải Project.
- Nếu Save bị lỗi `403 Permission Denied`: tài khoản hiện tại chưa phải Organization Administrator — cần nhờ super admin cấp role đó trước rồi làm lại.

---

## Bước 3: Tắt 2 Org Policies chặn tạo Service Account key

**Mục đích**: Google Cloud mặc định bật 2 policy ngăn tạo JSON key cho Service Account ở cấp tổ chức. Nếu không tắt, bước tạo key sau này sẽ bị block ngay giao diện.

**Thao tác**:

3.1. Vào **IAM & Admin** > **Organization Policies**.

3.2. Scope phải là **Organization** (kiểm tra breadcrumb).

3.3. Trong ô tìm kiếm, nhập `disableServiceAccountKey` để lọc nhanh.

3.4. **Tắt Policy A** — `iam-managed.disableServiceAccountApiKeyCreation`:

   - Nhấn vào tên policy để mở chi tiết.
   - Nhấn **Manage Policy** (hoặc nút Edit).
   - Trong phần **Policy source**, chọn **Override parent's policy** (ghi đè policy từ tổ chức cha).
   - Trong phần **Policy value**, chọn **Disabled** (hoặc toggle sang **Off**).
   - Nhấn **Set policy** / **Save**.

3.5. **Tắt Policy B** — `iam.disableServiceAccountKeyCreation`:

   - Quay lại danh sách Org Policies.
   - Nhấn vào `iam.disableServiceAccountKeyCreation`.
   - Lặp lại thao tác: **Override parent's policy** > **Disabled** > **Save**.

3.6. Chờ 1–2 phút để policy propagate toàn hệ thống.

**Verify**: Mở lại từng policy — phần **Effective policy** phải hiển thị `Enforced: false` hoặc trạng thái `Off`.

**Lỗi thường gặp**:
- "Không thấy nút Override parent policy": tài khoản thiếu role `Organization Policy Administrator` — kiểm tra lại Bước 2.
- "Save thành công nhưng effective policy vẫn Enforced": có thể policy được enforce từ resource cha khác. Kiểm tra tab **Inheritance** trong chi tiết policy xem tầng nào đang override.

---

## Bước 4: Kích hoạt billing $300 + link vào project

**Mục đích**: Vertex AI API chỉ hoạt động khi project có billing account hợp lệ. Free trial $300 giúp test mà không mất tiền thật.

**Thao tác**:

4.1. Truy cập [https://cloud.google.com/free](https://cloud.google.com/free), nhấn **Get started for free**.

4.2. Đăng nhập bằng tài khoản Gmail mới (chưa từng dùng free trial).

4.3. Điền thông tin quốc gia, chấp nhận Terms of Service.

4.4. Nhập thông tin credit card (chỉ dùng để xác minh danh tính, không bị charge tự động dưới $300).

4.5. Nhấn **Start my free trial** — Google tạo billing account mới với số dư $300, hiệu lực 90 ngày.

4.6. Sau khi có billing account, vào **Billing** > **My projects** trong Cloud Console.

4.7. Nhấn **Link a billing account** bên cạnh project cần dùng.

4.8. Chọn billing account vừa tạo (`<BILLING_ID>`), nhấn **Set Account**.

**Verify**: Vào **Billing** > **Overview** — thấy số dư $300 và trạng thái `Active`. Trong project, vào **Billing** > tên billing account phải khớp.

**Lỗi thường gặp**:
- "Gmail đã có free trial": phải dùng Gmail khác hoàn toàn mới. Không có cách bypass.
- "Không thấy project trong danh sách link": tài khoản thiếu role `Project Billing Manager` hoặc `Billing Account Admin` trên project đó.

---

## Bước 5: Enable Vertex AI API

**Mục đích**: API phải được bật thủ công cho từng project — mặc định tắt để tránh phát sinh chi phí ngoài ý muốn.

**Thao tác**:

5.1. Đảm bảo đang chọn đúng **project** (không phải organization) trong dropdown header.

5.2. Truy cập [https://console.cloud.google.com/apis/library](https://console.cloud.google.com/apis/library).

5.3. Trong ô tìm kiếm, nhập `Vertex AI`.

5.4. Nhấn vào **Vertex AI API** trong kết quả tìm kiếm.

5.5. Nhấn nút **Enable** màu xanh.

5.6. Chờ 30–60 giây để API được kích hoạt.

**Verify**: Sau khi enable, trang chuyển sang dashboard Vertex AI API với trạng thái **API enabled**. Hoặc vào **APIs & Services** > **Enabled APIs** — tìm thấy `Vertex AI API` trong danh sách.

**Lỗi thường gặp**:
- "Enable bị lỗi billing": project chưa link billing account — quay lại Bước 4.
- "Permission denied khi enable": thiếu role `Service Usage Admin` — kiểm tra Bước 2.

---

## Bước 6: Tạo Service Account + tải JSON key

**Mục đích**: n8n cần một Service Account (thay mặt application) để xác thực với Vertex AI API — không dùng tài khoản người dùng cá nhân.

**Thao tác**:

6.1. Vào **IAM & Admin** > **Service Accounts** (tiếng Pháp: **Comptes de service**).

6.2. Đảm bảo đang ở đúng **project** cần dùng.

6.3. Nhấn **+ Create Service Account**.

6.4. Điền thông tin:
   - **Service account name**: ví dụ `n8n-vertex-ai`
   - **Service account ID**: tự động điền theo tên (có thể giữ nguyên)
   - **Description**: `Service account for n8n to call Vertex AI API`

6.5. Nhấn **Create and Continue**.

6.6. Trong phần **Grant this service account access to project**, thêm role:
   - Nhấn **Select a role** > tìm `Vertex AI User` > chọn.

6.7. Nhấn **Continue** > **Done**. Service account tạo xong, có dạng email `<SA_EMAIL>`.

6.8. **Tạo JSON key**:
   - Trong danh sách Service Accounts, nhấn vào email `<SA_EMAIL>` vừa tạo.
   - Chọn tab **Keys** (tiếng Pháp: **Clés** / **Identifiants**).
   - Nhấn **Add Key** > **Create new key**.
   - Chọn định dạng **JSON**.
   - Nhấn **Create** — trình duyệt tự động tải file `<JSON_KEY_FILE>` về máy.

6.9. Lưu file JSON ở nơi an toàn — **không upload lên git, không chia sẻ qua email/chat**.

**Verify**: File JSON tải về phải chứa các field: `type`, `project_id`, `private_key_id`, `private_key`, `client_email`, `client_id`, `auth_uri`, `token_uri`. Mở file bằng text editor để kiểm tra.

**Lỗi thường gặp**:
- "Nút Add Key bị grayout (mờ) không nhấn được": Org Policy chưa tắt — quay lại Bước 3, kiểm tra effective policy.
- "Create key bị lỗi 403": thiếu role `Service Account API Key Binding Admin` ở cấp Organization — kiểm tra Bước 2.

---

## Bước 7: Import key vào n8n

**Mục đích**: Đưa JSON key vào n8n để các workflow dùng Vertex AI node có thể xác thực tự động.

**Thao tác**:

7.1. Đăng nhập vào n8n (ví dụ: `https://n8n.yourdomain.com`).

7.2. Vào **Settings** > **Credentials** (hoặc nhấn icon chìa khóa ở sidebar).

7.3. Nhấn **Add Credential**.

7.4. Tìm và chọn **Google Service Account API** trong danh sách loại credential.

7.5. Điền thông tin:
   - **Credential Name**: ví dụ `GCloud Vertex AI - Production`
   - **Service Account Email**: dán nội dung field `client_email` từ file JSON (`<SA_EMAIL>`)
   - **Private Key**: dán toàn bộ nội dung field `private_key` từ file JSON (bao gồm cả `-----BEGIN RSA PRIVATE KEY-----` và `-----END RSA PRIVATE KEY-----`)

7.6. Nhấn **Save**. n8n sẽ test kết nối tự động.

**Verify**: Credential hiển thị trạng thái **Connected** (icon màu xanh). Nếu thấy `Test was successful`, là ổn.

**Lỗi thường gặp**:
- "Private key format invalid": đảm bảo copy đúng toàn bộ chuỗi private key kể cả header/footer. Một số editor tự ngắt dòng — dùng text editor thuần (Notepad, VS Code) để copy.
- "Could not connect": kiểm tra n8n server có kết nối internet, và Vertex AI API đã enable ở Bước 5.

---

## Bước 8: Verify hoạt động end-to-end

**Mục đích**: Xác nhận toàn bộ pipeline từ n8n → Google Cloud → Vertex AI hoạt động trước khi đưa vào production workflow.

**Thao tác**:

8.1. Trong n8n, tạo workflow mới (New Workflow).

8.2. Thêm node **Vertex AI** (hoặc **Google Vertex AI Chat Model** nếu dùng LangChain nodes).

8.3. Trong node settings:
   - **Credential**: chọn credential vừa tạo ở Bước 7.
   - **Model**: chọn `gemini-1.5-flash` hoặc model có sẵn.
   - **Prompt**: nhập `Say hello in Vietnamese.`

8.4. Nhấn **Test step** (hoặc **Execute node**).

8.5. Kết quả trả về phải có text tiếng Việt trong phần output.

8.6. Vào **Google Cloud Console** > **Billing** > **Reports** — xác nhận có activity nhỏ (< $0.01) ghi nhận là API đã được gọi thật sự.

**Verify**: Output node không phải error, có nội dung text hợp lệ. Billing report ghi nhận usage.

**Lỗi thường gặp**:
- "Model not found": model chưa khả dụng ở region project. Thử đổi sang `gemini-1.0-pro` hoặc chọn lại region project (phải là `us-central1` hoặc `europe-west4`).
- "Quota exceeded": tài khoản mới có quota mặc định thấp. Vào **IAM & Admin** > **Quotas** > tìm Vertex AI để xem giới hạn hiện tại.

---

## FAQ / Troubleshooting

**"Tôi không thấy nút Override parent policy"**
→ Tài khoản thiếu role `Organization Policy Administrator`. Kiểm tra lại Bước 2 — phải gán role ở cấp **Organization**, không phải cấp project.

**"Save Org Policy bị lỗi 403 Permission Denied"**
→ Kiểm tra xem 11 roles đã được gán đủ chưa (Bước 2). Nếu vừa gán xong, đợi 2–3 phút cho IAM propagate rồi thử lại.

**"Effective policy vẫn Enforced dù đã tắt"**
→ Có thể một resource cha khác (folder hoặc organization cấp trên) đang enforce policy. Xem tab **Inheritance** trong Org Policy detail để truy tìm nguồn gốc.

**"Nút Add Key bị mờ (disabled) không click được"**
→ Ít nhất một trong 2 Org Policy vẫn còn enforce. Kiểm tra lại effective policy của cả `iam-managed.disableServiceAccountApiKeyCreation` và `iam.disableServiceAccountKeyCreation`.

**"n8n test node Vertex báo Authentication Failed"**
→ Kiểm tra lần lượt: (1) private key copy đủ không, (2) Vertex AI API đã enable chưa, (3) Service Account có role `Vertex AI User` chưa, (4) billing account active chưa.

**"Sau 90 ngày free trial hết, n8n bị lỗi"**
→ Hoặc nạp tiền upgrade lên paid, hoặc tạo billing account mới với Gmail khác và re-link project. Nhớ update credential n8n nếu đổi project/SA.

**"JSON key file bị mất"**
→ Google chỉ cho tải key 1 lần khi tạo. Phải xóa key cũ và tạo key mới (Bước 6.8). Key cũ tự động vô hiệu hóa sau khi xóa.

---

## Tham chiếu

- Google Cloud Free Tier: [https://cloud.google.com/free](https://cloud.google.com/free)
- Google Cloud IAM Roles: [https://cloud.google.com/iam/docs/understanding-roles](https://cloud.google.com/iam/docs/understanding-roles)
- Organization Policies: [https://cloud.google.com/resource-manager/docs/organization-policy/overview](https://cloud.google.com/resource-manager/docs/organization-policy/overview)
- Vertex AI Quickstart: [https://cloud.google.com/vertex-ai/docs/start/introduction-unified-platform](https://cloud.google.com/vertex-ai/docs/start/introduction-unified-platform)
- n8n Google Service Account credential: [https://docs.n8n.io/integrations/builtin/credentials/google/service-account/](https://docs.n8n.io/integrations/builtin/credentials/google/service-account/)

---

## Metadata

| Field | Value |
|-------|-------|
| Tác giả | C7 Knowledge (Wecha ERP) |
| Ngày tạo | 2026-04-22 |
| Version | 1.0 |
| Category | infra/cloud |
| Permission scope | `IT_ADMIN`, `DEVOPS`, `SUPER_ADMIN` — chỉ các role này được đọc (liên quan billing + cloud key) |
| Tags | `gcloud`, `vertex-ai`, `n8n`, `service-account`, `free-credit`, `iam`, `org-policy` |
| Review tiếp theo | 2026-07-22 (90 ngày sau — khi free trial hết hạn) |
