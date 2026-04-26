# Skill: Franchise WECHA

> Khi nào load: Build module nhượng quyền, royalty, supply chain to partners

---

## Domain context

WECHA = thương hiệu trà sữa nhượng quyền của VUA AN TOÀN.
- Đối tác franchise (franchisee) trả phí nhượng quyền + royalty
- Nhập nguyên liệu từ VUA AN TOÀN
- Dùng menu chuẩn + recipe chuẩn
- Báo cáo doanh thu định kỳ
- Multi-tenant: mỗi franchise = sub-tenant của tenant chính

---

## Schema

```typescript
// Đối tác franchise
export const franchisePartners = pgTable('franchise_partners', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),       // Tenant của VUA AN TOÀN (chủ thương hiệu)
  
  partner_code: text('partner_code').notNull(), // 'WECHA-PARTNER-001'
  legal_name: text('legal_name').notNull(),     // Tên pháp nhân
  trade_name: text('trade_name'),               // Tên thương mại
  tax_code: text('tax_code'),
  business_license: text('business_license'),
  
  contact_person: text('contact_person').notNull(),
  contact_phone: text('contact_phone').notNull(),
  contact_email: text('contact_email'),
  
  address: text('address'),
  city: text('city'),
  province: text('province'),
  
  // Sub-tenant ID (cho phân quyền data isolation)
  sub_tenant_id: text('sub_tenant_id').notNull().unique(),
  
  status: text('status').notNull().default('prospect'),
  // 'prospect', 'contracted', 'training', 'opening', 'active', 'paused', 'terminated'
  
  ...auditFields,
}, (t) => ({
  uniqCode: uniqueIndex('partner_code_unique').on(t.tenant_id, t.partner_code),
}));

// Hợp đồng nhượng quyền
export const franchiseContracts = pgTable('franchise_contracts', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  partner_id: text('partner_id').notNull().references(() => franchisePartners.id),
  
  contract_number: text('contract_number').notNull(),
  contract_type: text('contract_type').notNull(), // 'master', 'single_unit', 'multi_unit'
  
  signed_date: date('signed_date').notNull(),
  start_date: date('start_date').notNull(),
  end_date: date('end_date').notNull(),
  
  // Financial terms
  initial_fee: decimal('initial_fee', { precision: 15, scale: 2 }).notNull(),  // Phí nhượng quyền ban đầu
  initial_fee_paid: boolean('initial_fee_paid').notNull().default(false),
  
  royalty_type: text('royalty_type').notNull(),   // 'percent_revenue', 'fixed_monthly', 'tiered'
  royalty_rate: decimal('royalty_rate', { precision: 5, scale: 4 }),  // 0.05 = 5%
  royalty_fixed: decimal('royalty_fixed', { precision: 15, scale: 2 }),
  royalty_tiers: jsonb('royalty_tiers'),
  
  marketing_fee_rate: decimal('marketing_fee_rate', { precision: 5, scale: 4 }), // % doanh thu cho marketing fund
  
  // Territory
  territory: text('territory'),                   // 'Quận 7, TP.HCM'
  exclusivity_radius_km: decimal('exclusivity_radius_km', { precision: 6, scale: 2 }),
  
  // Operational
  min_purchase_per_month: decimal('min_purchase_per_month', { precision: 15, scale: 2 }),
  
  status: text('status').notNull().default('draft'),
  // 'draft', 'pending_signature', 'active', 'expired', 'terminated'
  
  contract_pdf_url: text('contract_pdf_url'),
  
  ...auditFields,
});

// Chi nhánh franchise (1 partner có thể nhiều chi nhánh)
export const franchiseBranches = pgTable('franchise_branches', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  partner_id: text('partner_id').notNull().references(() => franchisePartners.id),
  contract_id: text('contract_id').notNull().references(() => franchiseContracts.id),
  
  branch_code: text('branch_code').notNull(),
  branch_name: text('branch_name').notNull(),
  
  address: text('address').notNull(),
  city: text('city'),
  province: text('province'),
  latitude: decimal('latitude', { precision: 10, scale: 7 }),
  longitude: decimal('longitude', { precision: 10, scale: 7 }),
  
  store_size_sqm: decimal('store_size_sqm', { precision: 8, scale: 2 }),
  seating_capacity: integer('seating_capacity'),
  
  opened_date: date('opened_date'),
  closed_date: date('closed_date'),
  
  manager_user_id: text('manager_user_id'),
  
  status: text('status').notNull().default('preparing'),
  // 'preparing', 'training', 'opening', 'active', 'paused', 'closed'
  
  ...auditFields,
}, (t) => ({
  uniqCode: uniqueIndex('branch_code_unique').on(t.tenant_id, t.branch_code),
}));

// Báo cáo doanh thu hàng tháng từ franchise
export const franchiseRevenueReports = pgTable('franchise_revenue_reports', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  partner_id: text('partner_id').notNull().references(() => franchisePartners.id),
  contract_id: text('contract_id').notNull(),
  branch_id: text('branch_id').references(() => franchiseBranches.id),  // Null = consolidated
  
  period_year: integer('period_year').notNull(),
  period_month: integer('period_month').notNull(),
  
  reported_revenue: decimal('reported_revenue', { precision: 15, scale: 2 }).notNull(),
  audited_revenue: decimal('audited_revenue', { precision: 15, scale: 2 }),
  
  total_orders: integer('total_orders'),
  
  royalty_amount: decimal('royalty_amount', { precision: 15, scale: 2 }).notNull(),
  marketing_fee_amount: decimal('marketing_fee_amount', { precision: 15, scale: 2 }),
  total_fees: decimal('total_fees', { precision: 15, scale: 2 }).notNull(),
  
  status: text('status').notNull().default('submitted'),
  // 'submitted', 'reviewing', 'approved', 'disputed', 'paid'
  
  submitted_at: timestamp('submitted_at', { withTimezone: true }),
  approved_at: timestamp('approved_at', { withTimezone: true }),
  paid_at: timestamp('paid_at', { withTimezone: true }),
  
  notes: text('notes'),
  attachments: jsonb('attachments'),
  
  ...auditFields,
}, (t) => ({
  uniqReport: uniqueIndex('report_unique').on(t.partner_id, t.branch_id, t.period_year, t.period_month),
}));

// Đơn nhập nguyên liệu từ franchise → VUA AN TOÀN
export const franchiseSupplyOrders = pgTable('franchise_supply_orders', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  partner_id: text('partner_id').notNull().references(() => franchisePartners.id),
  branch_id: text('branch_id').references(() => franchiseBranches.id),
  
  order_number: text('order_number').notNull(),
  ordered_at: timestamp('ordered_at', { withTimezone: true }).notNull().defaultNow(),
  requested_delivery_date: date('requested_delivery_date'),
  
  subtotal: decimal('subtotal', { precision: 15, scale: 2 }).notNull(),
  shipping_fee: decimal('shipping_fee', { precision: 15, scale: 2 }).default('0'),
  total: decimal('total', { precision: 15, scale: 2 }).notNull(),
  
  payment_status: text('payment_status').notNull().default('unpaid'),
  // 'unpaid', 'partial', 'paid', 'credit'
  
  fulfillment_status: text('fulfillment_status').notNull().default('pending'),
  // 'pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'
  
  shipped_at: timestamp('shipped_at', { withTimezone: true }),
  delivered_at: timestamp('delivered_at', { withTimezone: true }),
  
  ...auditFields,
});
```

---

## Multi-tenant strategy với franchise

```typescript
// 4 lớp defense (Rule 02) — adapt cho franchise

// 1. Tenant context có 2 cấp
interface TenantContext {
  primary_tenant_id: string;     // VUA AN TOÀN
  sub_tenant_id?: string;         // Franchise partner (nếu user thuộc franchise)
  is_franchise_user: boolean;
}

// 2. Filter helper — auto include sub_tenant nếu franchise user
export function franchiseAwareFilter<T extends { tenant_id; sub_tenant_id? }>(table: T) {
  const ctx = tenantContext.getStore();
  
  if (ctx.is_franchise_user) {
    // Franchise user chỉ thấy data của sub-tenant của mình
    return and(
      eq(table.tenant_id, ctx.primary_tenant_id),
      eq(table.sub_tenant_id, ctx.sub_tenant_id),
    );
  } else {
    // Staff VUA AN TOÀN thấy data toàn bộ tenant
    return eq(table.tenant_id, ctx.primary_tenant_id);
  }
}
```

---

## Royalty calculation

```typescript
async calculateRoyaltyForReport(reportId: string) {
  return this.db.transaction(async (tx) => {
    const report = await this.reportsRepo.findById(reportId, tx);
    const contract = await this.contractsRepo.findById(report.contract_id, tx);
    
    const revenue = new Decimal(report.audited_revenue ?? report.reported_revenue);
    
    let royalty: Decimal;
    
    switch (contract.royalty_type) {
      case 'percent_revenue':
        royalty = revenue.times(contract.royalty_rate);
        break;
      
      case 'fixed_monthly':
        royalty = new Decimal(contract.royalty_fixed);
        break;
      
      case 'tiered':
        // Tier table: [{ from: 0, to: 100M, rate: 0.05 }, { from: 100M, to: null, rate: 0.04 }]
        royalty = this.calculateTieredRoyalty(revenue, contract.royalty_tiers);
        break;
    }
    
    // Marketing fee
    const marketingFee = contract.marketing_fee_rate
      ? revenue.times(contract.marketing_fee_rate)
      : new Decimal(0);
    
    const totalFees = royalty.plus(marketingFee);
    
    await tx.update(franchiseRevenueReports).set({
      royalty_amount: royalty.toString(),
      marketing_fee_amount: marketingFee.toString(),
      total_fees: totalFees.toString(),
    }).where(eq(franchiseRevenueReports.id, reportId));
    
    return { royalty, marketingFee, totalFees };
  });
}
```

---

## Auto-detect violation (báo cáo dưới ngưỡng tối thiểu)

```typescript
@Cron('0 9 5 * *')  // Ngày 5 hàng tháng, 9h sáng
async checkMinimumPurchase() {
  const lastMonth = subMonths(new Date(), 1);
  const year = lastMonth.getFullYear();
  const month = lastMonth.getMonth() + 1;
  
  const contracts = await this.db.query.franchiseContracts.findMany({
    where: and(
      eq(franchiseContracts.status, 'active'),
      isNotNull(franchiseContracts.min_purchase_per_month),
    ),
  });
  
  for (const contract of contracts) {
    const totalPurchase = await this.db.execute(sql`
      SELECT COALESCE(SUM(total), 0) as total
      FROM franchise_supply_orders
      WHERE partner_id = ${contract.partner_id}
      AND EXTRACT(YEAR FROM ordered_at) = ${year}
      AND EXTRACT(MONTH FROM ordered_at) = ${month}
      AND fulfillment_status NOT IN ('cancelled')
    `);
    
    const purchase = new Decimal(totalPurchase[0].total);
    const min = new Decimal(contract.min_purchase_per_month);
    
    if (purchase.lt(min)) {
      const shortage = min.minus(purchase);
      
      await this.notifyService.sendBreachNotice({
        partner_id: contract.partner_id,
        type: 'min_purchase_shortage',
        period: `${month}/${year}`,
        actual: purchase.toString(),
        required: min.toString(),
        shortage: shortage.toString(),
      });
      
      await this.contractsService.recordBreach(contract.id, {
        type: 'min_purchase',
        period: `${month}/${year}`,
        details: { actual: purchase.toString(), required: min.toString() },
      });
    }
  }
}
```

---

## Anti-patterns

- ❌ Cho franchise user query cross-partner data
- ❌ Royalty calculation không có audit trail
- ❌ Báo cáo doanh thu không cho upload bằng chứng (POS export)
- ❌ Auto-deduct royalty từ tài khoản partner không có consent
- ❌ Contract terminate không cleanup sub-tenant data
- ❌ Supply order không kiểm tra min purchase contract
- ❌ Multi-branch share inventory ngầm → confusing

---

**END Skill: Franchise WECHA**
