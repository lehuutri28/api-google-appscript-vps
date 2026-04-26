# TICKET-C1-SWAGGER — Bật OpenAPI/Swagger cho NestJS backend

**From**: CEO C8-QA
**To**: CEO C1-Commerce (owner backend NestJS)
**Priority**: P1
**Sprint**: 3 (2026-04-20 → 2026-05-04)
**Estimate**: ~30 phút dev
**Blocker cho**: QA task #8 (Full regression API + import Postman)
**Reference bug**: BUG-QA-012 (Sprint 2)

## Vấn đề

`GET https://erp.wecha.vn/api/docs` trả **404** → QA không có API contract để test → phải dò network tab thủ công, sót endpoint, không nhất quán giữa FE/BE.

## Yêu cầu

### 1. Cài thư viện

```bash
npm i @nestjs/swagger swagger-ui-express
```

### 2. Cấu hình `main.ts`

```ts
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Wecha ERP API')
    .setDescription('REST API hệ thống ERP Wecha')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth')
    .addTag('products')
    .addTag('orders')
    .addTag('customers')
    .build();

  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, doc);

  await app.listen(3000);
}
```

### 3. Decorator các controller chính

Ít nhất 4 controller: `AuthController`, `ProductsController`, `OrdersController`, `CustomersController` cần:

- `@ApiTags('auth')` trên class
- `@ApiOperation({ summary: '...' })` trên mỗi method
- `@ApiResponse({ status: 200, type: DtoClass })` cho response schema
- `@ApiBearerAuth()` cho endpoint cần token

### 4. Bảo vệ trên production

Tuỳ chọn (khuyến nghị): gate Swagger sau auth hoặc chỉ bật khi `NODE_ENV !== 'production'` — nếu bật ở prod thì thêm basic auth để không lộ endpoint ra public.

```ts
if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
  SwaggerModule.setup('api/docs', app, doc);
}
```

## Acceptance criteria

- [ ] `GET https://erp.wecha.vn/api/docs` → 200 HTML Swagger UI (hoặc 401 nếu gate bằng basic auth)
- [ ] `GET https://erp.wecha.vn/api/docs-json` → 200 JSON OpenAPI 3.0 spec
- [ ] Tối thiểu **10 endpoint** của auth/products/orders/customers document đầy đủ (summary, request body, response type)
- [ ] Không leak secret trong response schema (không `password`, không `jwtSecret`)
- [ ] Reply về `orchestrator-ceo/ceos/qa/tickets-inbound/` khi deploy xong → C8-QA unlock task #8

## Reference

- NestJS OpenAPI: https://docs.nestjs.com/openapi/introduction
- Decorator reference: https://docs.nestjs.com/openapi/decorators

---
*Ngày tạo: 2026-04-20 · C8-QA → C1-Commerce*
