# 🎯 POS-FNB MASTER PLAN v4.0
**Build mới hoàn toàn — NestJS + Next.js + Auto Browser Testing**

> **Author**: Lê Hữu Trí (Letri) | **Date**: 2026-05-01  
> **Status**: ✅ Ready to execute  
> **Strategy**: Refactor hết, build từ đầu, port logic từ Apps Script  
> **Timeline**: 10-14 ngày (2 tuần) | **Release target**: 2026-05-15

---

## 🆕 KHÁC BIỆT v4 vs v3

| | v3 (cũ) | **v4 (mới)** |
|---|---|---|
| Strategy | Pull Apps Script + refactor in-place | **Port LOGIC, build FROM SCRATCH** |
| Frontend | Apps Script client mỏng | **Next.js 14 web app** |
| Apps Script | Giữ làm UI client | **DEPRECATE** sau khi web app stable |
| Test | Manual click | **Playwright headless + Claude Worker tự test** |
| Code style | Refactor code cũ | **Modular từ đầu, comment tiếng Việt rõ ràng** |
| Khách hiện tại | Update tại chỗ | **Migration sang web app + import data từ Sheet** |
| Timeline | 7 ngày | **10-14 ngày** (2 tuần kỹ lưỡng) |
| Sprint | 4 sprint refactor | **6 sprint build mới** |

---

## 🏗️ KIẾN TRÚC TỔNG THỂ v4

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND: Next.js 14 (app.phache.com.vn)                         │
│ - Tailwind CSS + shadcn/ui                                       │
│ - React Query cho state                                          │
│ - JWT auth từ backend                                            │
│ - Module: Auth | POS | Kho | Cost | Tax | Báo cáo                │
└──────────────────────────┬───────────────────────────────────────┘
                           │ HTTPS REST + JWT
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND: NestJS (api.phache.com.vn:3100)                         │
│ ├─ Auth Module (JWT, RBAC, multi-branch)                         │
│ ├─ POS Module (Order, Inventory, Promotion)                      │
│ ├─ Cost Module (BTP, Recipe, decimal.js)                         │
│ ├─ Tax Module (NĐ 141, 5 nhóm ngành)                             │
│ ├─ Report Module (Dashboard, Export)                             │
│ └─ Migration Module (Import từ Google Sheet cũ của khách)        │
└──────────────────────────┬───────────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│ DATA: PostgreSQL + Redis (VPS 157.10.199.124)                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ TESTING: Playwright + Claude Worker (auto browser test)          │
│ - Mỗi commit tự test 30+ user journey                            │
│ - Screenshot khi fail                                            │
│ - Report về Telegram cho Letri                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ APPS SCRIPT CŨ (giữ chạy song song trong giai đoạn migration)    │
│ - Khách dùng song song 2 hệ thống ~30 ngày                       │
│ - Sau khi migrate xong → deprecate Apps Script                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📅 6 SPRINT (10-14 ngày)

### 🟢 Sprint 1 — Foundation + Auth (2 ngày)
**Worker**: Sonnet (90%) + Opus (10% security)

**Deliverables**:
- NestJS project init với pnpm + TypeScript strict
- Next.js 14 project init với app router
- PostgreSQL schema cho Auth (users, roles, branches, permissions)
- Endpoint: `/v1/auth/login`, `/logout`, `/me`, `/refresh`
- JWT + RBAC middleware
- Frontend: trang login, dashboard rỗng
- **Playwright setup**: 5 test case auth (login OK, login fail, logout, RBAC, multi-branch)
- **Claude worker tự test**: setup script chạy tests rồi report

**Acceptance**:
- Coverage Auth ≥ 80%
- Playwright pass 5/5 test
- Login với 3 role mẫu (Admin/Manager/Staff) đều OK

---

### 🟡 Sprint 2 — POS + Inventory (3 ngày)
**Worker**: Sonnet

**Deliverables**:
- Schema: Menu, Order, OrderItem, KhoNguyenLieu, KhoBTP, NhapKho, XuatKho, LogKho
- Endpoint POS:
  - `POST /v1/pos/orders` (createOrder)
  - `GET /v1/pos/orders/:id`
  - `POST /v1/pos/inventory/in` (nhập kho)
  - `POST /v1/pos/inventory/out` (xuất kho)
- Logic: `processOrderInventory()` (port từ Apps Script)
- Frontend: trang POS (chọn món → tính tiền → thanh toán)
- Frontend: trang Kho (nhập/xuất, xem tồn)
- **Playwright**: 10 test case (tạo đơn, hủy đơn, áp KM, trừ kho, cảnh báo tồn thấp)

**Logic port từ Apps Script**:
```
Apps Script              →  NestJS
─────────────────────────────────────
createOrder()           →  PosService.createOrder()
processOrderInventory() →  InventoryService.deductStock()
nhapKho()              →  InventoryService.importStock()
xuatKho()              →  InventoryService.exportStock()
```

**Comment guide cho code mới**:
```typescript
/**
 * Trừ kho khi bán hàng (port từ Apps Script processOrderInventory)
 * 
 * LOGIC NGHIỆP VỤ:
 * 1. Với mỗi món trong đơn → tìm công thức trong CongThucMon
 * 2. Nếu loại = 'BTP' → trừ trực tiếp KhoBTP
 * 3. Nếu loại = 'NL' → duyệt CongThucChiTiet, trừ từng nguyên liệu
 * 4. Nếu BTP không đủ → throw cảnh báo
 * 
 * @param orderId - ID đơn hàng
 * @param branchId - Chi nhánh thực hiện (multi-branch isolation)
 * @returns Danh sách item đã trừ + cảnh báo nếu có
 */
async deductStock(orderId: string, branchId: string): Promise<DeductResult> { ... }
```

---

### 🟠 Sprint 3 — Cost Engine (2 ngày)
**Worker**: Opus (logic phức tạp + decimal.js)

**Deliverables**:
- Schema: NguyenLieu, BanThanhPham, CongThucBTP, CongThucMon, CongThucMonChiTiet, CostMon
- Logic core với **decimal.js**:
  - `calculateBTPcost(idBtp)` - tính giá vốn 1g/1ml BTP
  - `calculateItemCost(tenMon)` - tính giá vốn món (BTP nested)
  - `getItemCost(tenMon)` - đọc cache hoặc tính lại
  - `updateAllCosts()` - recalc khi giá NL đổi
- Frontend: trang Recipe Builder (kéo thả nguyên liệu/BTP)
- Frontend: trang Cost Dashboard (xem giá vốn, lợi nhuận từng món)
- **Playwright**: 8 test case (5 case từ MASTER_PLAN_v3 + 3 case decimal precision)

**Edge case bắt buộc**:
| Case | Input | Expected |
|---|---|---|
| BTP đơn | 1 BTP có 3 NL | Cost chính xác đến 0.01đ |
| BTP nested 2 cấp | BTP A chứa BTP B | Tính đúng theo nguyên liệu gốc |
| BTP nested 3 cấp | BTP A → BTP B → BTP C | decimal.js không mất precision |
| Đổi giá NL | NL001 từ 100k → 120k | Tất cả món chứa NL001 update cost trong < 5s |
| 1 ml = 0.001 lít | Chia rất nhỏ | Không bị 0 |

---

### 🔴 Sprint 4 — Tax Engine (2 ngày)
**Worker**: Opus (NĐ luật phải chính xác)

**Deliverables**:
- Schema: IndustryGroups (5 nhóm), TaxDeclaration, TaxAlert
- Endpoint:
  - `POST /v1/tax/calculate` (input: doanh thu + nhóm ngành + chi phí)
  - `POST /v1/tax/check-threshold` (mức A/B/C/D)
  - `POST /v1/tax/recommend-method` (% DT vs lợi nhuận)
  - `POST /v1/tax/projection` (dự báo doanh thu năm)
  - `POST /v1/tax/multi-industry` (tách bạch nhiều ngành)
- Frontend: trang Tax Dashboard (cảnh báo + so sánh phương pháp + dự báo)
- **Playwright**: 12 test case theo bảng edge cases trong CLAUDE.md

**5 nhóm ngành seed** (CHUẨN theo TT 40/2021):
```
NHOM_I  - Phân phối hàng hoá       - 1%   + 0.5%
NHOM_II - Dịch vụ thuần (đào tạo)  - 5%   + 2%
NHOM_III- Sản xuất + ăn uống       - 3%   + 1.5%   ← Quán cà phê
NHOM_IV - Hoạt động khác           - 2%   + 1%
NHOM_V  - Cho thuê tài sản         - 5%   + 5%
```

---

### 🔵 Sprint 5 — Report + License + Migration từ Sheet (2 ngày)
**Worker**: Sonnet (Report) + Opus (License HMAC)

**Deliverables**:
- Schema: License, ApiCallLog, ReportSnapshot
- License system với HMAC + nonce cache (như plan v3 đã viết)
- Endpoint:
  - `POST /admin/licenses` (Letri tạo license)
  - `GET /admin/stats` (dashboard chuỗi)
  - `POST /v1/migrations/import-sheet` (import data từ Google Sheet cũ)
- **Migration script** đọc POS_APP_V2.xlsx của khách → import vào DB:
  - Chạy 1 lần khi khách chuyển sang web app
  - Map 32 sheet → tables
  - Validate data, báo cáo conflict
- Frontend: trang Báo cáo (doanh thu theo ngày/tuần/tháng)
- Frontend: trang Admin (Letri quản lý khách)
- **Playwright**: 10 test case

---

### 🟣 Sprint 6 — Polish + Deploy + Customer Migration (1-3 ngày)
**Worker**: Sonnet + Haiku

**Deliverables**:
- Deploy lên VPS với docker-compose
- Setup nginx + Let's Encrypt cho `app.phache.com.vn` và `api.phache.com.vn`
- Backup automation (cron pg_dump)
- Monitoring: Grafana hoặc UptimeRobot free
- Documentation cho khách:
  - Hướng dẫn migrate từ Sheet sang web app
  - Video screencast (anh quay)
  - Q&A 20 câu thường gặp
- **Playwright full E2E**: 30+ test case cuối cùng
- **Load test**: 100 concurrent users

---

## 🤖 BROWSER AUTO TEST với CLAUDE WORKER

### Cách hoạt động

```
┌─────────────────────────────────────────────────────────┐
│ Claude Worker tự test mỗi sprint:                        │
│                                                          │
│ 1. Đọc TEST_PLAN.md của sprint đó                        │
│ 2. Spawn Playwright browser headless                     │
│ 3. Chạy từng test case:                                  │
│    - Click button, fill form, navigate                   │
│    - Screenshot mỗi step                                 │
│    - Verify expected output                              │
│ 4. Nếu fail → save screenshot + DOM snapshot             │
│ 5. Generate report HTML + gửi Telegram cho Letri         │
│ 6. Letri chỉ review report, không phải click thủ công    │
└─────────────────────────────────────────────────────────┘
```

### Setup Playwright + Claude Worker

```javascript
// tests/auto-runner.ts
import { chromium } from 'playwright';
import { TestPlan } from './test-plan';

class ClaudeWorkerTester {
  async runSprint(sprintId: string) {
    const plan = await TestPlan.load(sprintId);
    const browser = await chromium.launch({ headless: true });
    const results = [];
    
    for (const testCase of plan.cases) {
      const page = await browser.newPage();
      
      try {
        // Execute steps
        for (const step of testCase.steps) {
          if (step.action === 'goto') await page.goto(step.url);
          if (step.action === 'click') await page.click(step.selector);
          if (step.action === 'fill') await page.fill(step.selector, step.value);
          if (step.action === 'expect_text') {
            const text = await page.textContent(step.selector);
            if (!text?.includes(step.value)) throw new Error(`Expected ${step.value}, got ${text}`);
          }
          
          // Screenshot mỗi step
          await page.screenshot({ 
            path: `reports/${sprintId}/${testCase.id}/step-${step.order}.png` 
          });
        }
        
        results.push({ testCase: testCase.id, status: 'PASS' });
      } catch (error) {
        await page.screenshot({ 
          path: `reports/${sprintId}/${testCase.id}/FAIL.png` 
        });
        results.push({ testCase: testCase.id, status: 'FAIL', error: error.message });
      }
      
      await page.close();
    }
    
    await browser.close();
    
    // Generate HTML report
    const reportHtml = this.generateReport(results);
    await fs.writeFile(`reports/${sprintId}/index.html`, reportHtml);
    
    // Notify Telegram
    const passCount = results.filter(r => r.status === 'PASS').length;
    const failCount = results.filter(r => r.status === 'FAIL').length;
    await this.notifyTelegram({
      sprint: sprintId,
      total: results.length,
      pass: passCount,
      fail: failCount,
      reportUrl: `http://localhost:8080/reports/${sprintId}`
    });
    
    return results;
  }
}
```

### Test plan format (DSL đơn giản)

```yaml
# tests/sprint-1-auth.yaml
sprint: sprint-1-auth
cases:
  - id: TC-AUTH-001
    name: Login với admin
    steps:
      - action: goto
        url: http://localhost:3000/login
      - action: fill
        selector: input[name=username]
        value: admin
      - action: fill
        selector: input[name=password]
        value: admin123
      - action: click
        selector: button[type=submit]
      - action: expect_text
        selector: h1
        value: Dashboard
  
  - id: TC-AUTH-002
    name: Login sai password
    steps:
      - action: goto
        url: http://localhost:3000/login
      - action: fill
        selector: input[name=username]
        value: admin
      - action: fill
        selector: input[name=password]
        value: wrong-password
      - action: click
        selector: button[type=submit]
      - action: expect_text
        selector: .error-message
        value: Sai mật khẩu
```

### Lệnh chạy

```bash
# Test 1 sprint
pnpm test:sprint sprint-1-auth

# Test full
pnpm test:all

# Test + report Telegram
pnpm test:all --notify

# Headed mode (debug)
pnpm test:sprint sprint-1-auth --headed --slow-mo=500
```

### Letri xem report

- File HTML: `reports/sprint-X/index.html` (mở trong browser)
- Telegram message: `✅ 8/10 PASS | ❌ 2/10 FAIL | Report: <link>`
- Screenshot fail: tự động attach vào Telegram

---

## 📦 CODE STRUCTURE (modular + comment dễ hiểu)

### Backend (NestJS)

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/                          # Sprint 1
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts         # API endpoints
│   │   │   ├── auth.service.ts            # Business logic
│   │   │   ├── strategies/                # JWT, local
│   │   │   ├── guards/                    # RbacGuard, BranchGuard
│   │   │   ├── dto/                       # LoginDto, RefreshDto
│   │   │   ├── entities/                  # User, Role, Branch
│   │   │   └── README.md                  # ★ Doc cho module này
│   │   │
│   │   ├── pos/                           # Sprint 2
│   │   │   ├── pos.module.ts
│   │   │   ├── orders/
│   │   │   │   ├── orders.controller.ts
│   │   │   │   ├── orders.service.ts
│   │   │   │   └── README.md             # ★ Logic createOrder
│   │   │   ├── inventory/
│   │   │   │   ├── inventory.controller.ts
│   │   │   │   ├── inventory.service.ts
│   │   │   │   └── README.md             # ★ Logic trừ kho
│   │   │   └── promotions/
│   │   │
│   │   ├── cost/                          # Sprint 3
│   │   │   ├── cost.module.ts
│   │   │   ├── btp/
│   │   │   ├── recipe/
│   │   │   ├── calculator/                # Decimal.js engine
│   │   │   └── README.md                  # ★ Cost calculation flow
│   │   │
│   │   ├── tax/                           # Sprint 4
│   │   │   ├── tax.module.ts
│   │   │   ├── industry-groups/           # 5 nhóm seed
│   │   │   ├── calculator/                # NĐ 141 logic
│   │   │   ├── alerts/
│   │   │   └── README.md                  # ★ NĐ 68/141 + TT 40
│   │   │
│   │   ├── report/                        # Sprint 5
│   │   ├── license/                       # Sprint 5
│   │   ├── migration/                     # Sprint 5 (import Sheet)
│   │   └── admin/
│   │
│   ├── common/
│   │   ├── decorators/                    # @CurrentUser, @RequirePermission
│   │   ├── filters/                       # Exception filters
│   │   ├── interceptors/                  # Logging, Transform
│   │   ├── pipes/                         # Validation
│   │   └── helpers/
│   │       ├── decimal.helper.ts          # ★ Decimal.js wrapper
│   │       └── vnd-format.helper.ts
│   │
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   │       ├── industry-groups.seed.ts    # 5 nhóm ngành
│   │       ├── permissions.seed.ts        # 29 quyền
│   │       └── roles.seed.ts              # 5 role
│   │
│   └── main.ts
│
├── tests/
│   ├── unit/                              # Vitest
│   ├── integration/                       # Supertest
│   ├── e2e/                               # Playwright
│   │   ├── plans/                         # ★ YAML test plans
│   │   ├── runner.ts                      # ★ Claude Worker runner
│   │   └── reports/                       # HTML reports
│   └── fixtures/
│
├── docs/
│   ├── API.md                             # ★ Swagger compiled
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
│
├── docker-compose.yml
├── Dockerfile
└── package.json
```

### Frontend (Next.js)

```
frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── layout.tsx                     # Sidebar + topbar
│   │   ├── pos/                           # Sprint 2 UI
│   │   ├── kho/
│   │   ├── cost/
│   │   ├── tax/                           # Sprint 4 UI
│   │   ├── bao-cao/
│   │   └── admin/
│   └── layout.tsx
│
├── components/
│   ├── ui/                                # shadcn components
│   ├── pos/
│   │   ├── OrderCart.tsx                  # ★ Component giỏ hàng
│   │   ├── MenuGrid.tsx
│   │   └── PaymentDialog.tsx
│   ├── tax/
│   │   ├── TaxAlertBanner.tsx             # ★ Banner cảnh báo
│   │   ├── ThresholdProgressBar.tsx       # ★ Progress 0 → 1 tỷ
│   │   └── MethodComparison.tsx
│   └── shared/
│
├── lib/
│   ├── api/                               # API client
│   ├── hooks/                             # Custom React hooks
│   └── utils/
│
├── tests/                                 # Component tests
└── package.json
```

### Comment standard

Mỗi function quan trọng phải có:

```typescript
/**
 * <Tên hàm tiếng Việt>
 * 
 * MỤC ĐÍCH:
 * <1 câu mô tả>
 * 
 * LOGIC NGHIỆP VỤ:
 * 1. <bước 1>
 * 2. <bước 2>
 * 
 * EDGE CASES:
 * - <case 1>: xử lý ra sao
 * - <case 2>: ...
 * 
 * REFERENCE:
 * - <link tới spec, NĐ, TT>
 * - <port từ Apps Script function nào>
 * 
 * @param ...
 * @returns ...
 * @throws ...
 */
```

Mỗi module phải có `README.md` giải thích:
- Module này làm gì
- Dependency nào
- API endpoints
- Schema chính
- Test coverage
- Cách chạy local

---

## 🔄 MIGRATION KHÁCH TỪ APPS SCRIPT SANG WEB APP

### Triết lý

- **KHÔNG ép khách chuyển ngay**
- **Chạy song song 30 ngày**: web app + Apps Script cùng dùng được
- **Migration script** import data từ Sheet sang DB
- **Sync 2 chiều** trong giai đoạn chuyển tiếp (optional)

### Migration script

```typescript
// migration/import-from-sheet.ts
async function importCustomerData(licenseKey: string, sheetUrl: string) {
  // 1. Verify license
  const license = await licenseService.validate(licenseKey);
  
  // 2. Download Sheet via Drive API
  const xlsxFile = await downloadGoogleSheet(sheetUrl);
  
  // 3. Map 32 sheet → tables
  const mapping = {
    'NguoiDung': UserRepo,
    'ChiNhanh': BranchRepo,
    'Menu': MenuRepo,
    'KhoNguyenLieu': InventoryRepo,
    'DonHang': OrderRepo,
    'ChiTietDon': OrderItemRepo,
    // ... 26 sheet còn lại
  };
  
  // 4. Import từng sheet với validation
  for (const [sheetName, repo] of Object.entries(mapping)) {
    const data = readSheet(xlsxFile, sheetName);
    const validated = await validateAndTransform(data, repo);
    await repo.bulkInsert(validated);
  }
  
  // 5. Verify counts
  const report = await this.generateMigrationReport(license.id);
  
  return report;
}
```

### Flow khách hàng chuyển

```
Ngày 1: Letri tạo account web app cho khách + import data
Ngày 2-30: Khách dùng SONG SONG cả 2 hệ thống
   - Web app: dùng để bán + báo cáo
   - Apps Script: backup, đối chiếu
   - Sync 2 chiều: order ở Apps Script tự đồng bộ lên web app
Ngày 31: Khách quen web app → tắt Apps Script
   - Backup Sheet 1 lần cuối
   - Lock Sheet read-only
   - Khách dùng 100% web app
```

---

## 🚦 STOP GATES (mỗi sprint)

Letri review trước khi sang sprint tiếp:

### Sprint 1 (Auth)
- [ ] Backend chạy `pnpm start:dev` không lỗi
- [ ] Frontend `pnpm dev` chạy `localhost:3000`
- [ ] Login admin/manager/staff đều OK
- [ ] Playwright pass 5/5
- [ ] Coverage ≥ 80%
- [ ] Code đã có comment + README cho module Auth

### Sprint 2 (POS)
- [ ] Tạo đơn hàng → trừ kho đúng
- [ ] BTP nested 2 cấp tính đúng
- [ ] Multi-branch isolation
- [ ] Playwright pass 10/10
- [ ] README có sơ đồ flow createOrder

### Sprint 3 (Cost)
- [ ] 8 case test cost đều khớp tay tính
- [ ] decimal.js không mất precision
- [ ] Đổi giá NL → cost update < 5s
- [ ] Playwright pass 8/8

### Sprint 4 (Tax)
- [ ] 12 case test thuế đều đúng theo NĐ 141
- [ ] 5 nhóm ngành áp tỷ lệ chuẩn TT 40
- [ ] Hỗn hợp ngành tách bạch
- [ ] Playwright pass 12/12

### Sprint 5 (Report + License + Migration)
- [ ] License HMAC chống replay
- [ ] Migration import từ POS_APP_V2.xlsx OK
- [ ] Báo cáo doanh thu khớp với Apps Script cũ
- [ ] Playwright pass 10/10

### Sprint 6 (Deploy)
- [ ] Web app chạy stable trên VPS
- [ ] HTTPS Let's Encrypt OK
- [ ] Backup cron hoạt động
- [ ] Load test 100 concurrent OK
- [ ] Playwright full E2E pass 30/30
- [ ] Doc cho khách hoàn chỉnh

---

## 🎯 KPI TỔNG THỂ

| Metric | Target | Measure |
|---|---|---|
| Total sprint | 6 | Done in 10-14 days |
| Test coverage backend | ≥ 80% | Vitest report |
| Playwright pass rate | 100% | E2E report |
| API response time | < 200ms p95 | Grafana |
| Page load time | < 2s | Lighthouse |
| Code modularity | 1 module = 1 folder | File structure |
| README coverage | 100% module có README | Manual check |
| Comment coverage | 100% public function | TSDoc lint |

---

## 📚 FILE CẦN CHUẨN BỊ

```
/Users/letri/Projects/erp-project/POS-FNB-V4/
├── CLAUDE.md                          # ★ Update từ v3
├── docs/
│   ├── MASTER_PLAN_v4.md              # ★ File này
│   ├── ARCHITECTURE.md
│   ├── PORTING_GUIDE.md               # ★ Map Apps Script → NestJS
│   ├── TEST_STRATEGY.md               # ★ Browser auto test
│   └── lessons-learned/
│
├── PROMPTS/
│   ├── SPRINT_1_AUTH.md               # ★ Sẽ viết tiếp
│   ├── SPRINT_2_POS.md
│   ├── SPRINT_3_COST.md
│   ├── SPRINT_4_TAX.md
│   ├── SPRINT_5_REPORT_LICENSE.md
│   └── SPRINT_6_DEPLOY.md
│
├── backend/                           # NestJS (build mới)
├── frontend/                          # Next.js (build mới)
├── tests/                             # Playwright + Claude Worker
└── reference/
    ├── POS_APP_V2.xlsx                # ★ File khách hiện tại để port
    └── apps-script-original/          # ★ Code Apps Script gốc để reference
```

---

## ⚠️ RỦI RO & MITIGATION

| Rủi ro | Mức độ | Mitigation |
|---|---|---|
| Build mới mất nhiều thời gian hơn dự kiến | 🟠 Trung | Mỗi sprint có buffer 0.5 ngày, sprint 6 có 1-3 ngày flex |
| Logic port từ Apps Script bị thiếu | 🔴 Cao | Pull Apps Script về reference/, đối chiếu từng function |
| Khách không chịu chuyển sang web app | 🟠 Trung | Chạy song song 30 ngày, có hỗ trợ migrate, không ép |
| Playwright test flaky | 🟡 Thấp | Retry 3 lần, dùng selector ổn định (data-testid) |
| Decimal.js làm chậm performance | 🟡 Thấp | Benchmark, nếu cần cache aggressively |
| Tax logic sai NĐ 141 | 🔴 Cao | Opus + 12 edge case + Letri review trước deploy |
| VPS không đủ tài nguyên cho web app + db + n8n + ERP cũ | 🟠 Trung | Pre-flight check + scale up VPS nếu cần |

---

## 🚀 LỆNH KHỞI ĐỘNG

```bash
# 1. Tạo workspace v4
cd /Users/letri/Projects/erp-project/
mkdir -p POS-FNB-V4/{docs/lessons-learned,PROMPTS,reference}
cd POS-FNB-V4/

# 2. Copy file reference
cp ~/Downloads/POS_APP_V2.xlsx reference/
cp ~/Downloads/MASTER_PLAN_v4.md docs/
cp ~/Downloads/CLAUDE.md ./

# 3. Setup git
git init && git add . && git commit -m "feat: init v4 master plan"

# 4. Khởi động Claude Code session 1 (Sonnet)
claude --model claude-sonnet-4-6
# Paste prompt SPRINT_1_AUTH.md (em sẽ viết tiếp sau khi anh confirm v4)
```

---

## ✅ NEXT STEPS

Sau khi anh confirm Master Plan v4 này, em sẽ viết tiếp:

1. **CLAUDE.md v4** (update từ v3, thêm rule auto-test)
2. **SPRINT_1_AUTH.md prompt** (cho Claude Code chạy)
3. **Playwright runner template** (Claude Worker tự test)
4. **PORTING_GUIDE.md** (map từng function Apps Script → NestJS)

Anh có muốn em làm tiếp không?
