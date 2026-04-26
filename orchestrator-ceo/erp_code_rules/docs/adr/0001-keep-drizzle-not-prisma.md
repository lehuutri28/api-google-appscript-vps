# ADR-0001: Giữ Drizzle ORM, không chuyển sang Prisma

> Created: 2026-04-26 | Author: Lê Hữu Trí | Status: Accepted

## Bối cảnh
WECHA ERP đã dùng Drizzle ORM 0.38. Có đề xuất chuyển sang Prisma vì ecosystem lớn + Studio UI.

## Quyết định
**Giữ Drizzle 0.38** cho toàn bộ project. Không migrate sang Prisma.

## Lý do
1. **Hiệu suất**: Drizzle ~2-3x nhanh hơn Prisma (không có query engine binary)
2. **Bundle size**: Drizzle 10MB vs Prisma 30-50MB
3. **SQL transparency**: Viết SQL như SQL, dễ optimize index
4. **PostgreSQL features advanced**: pgvector, RLS, materialized view native
5. **Migration cost**: 80 tables, 200+ queries → rewrite 4-6 tuần, không đáng

## Hệ quả
### Tích cực
- Giữ velocity, performance tốt, full SQL control
### Tiêu cực
- Ecosystem nhỏ hơn, Studio UI phải dùng external (DBeaver, dbdiagram)
- Migration tool đơn giản hơn

## Alternatives
- **Prisma**: Reject (cost/benefit)
- **TypeORM**: Reject (decorator-heavy, type weak)
- **MikroORM**: Reject (community nhỏ)

## Tham khảo
- https://orm.drizzle.team
