# Skill: Manufacturing F&B + Máy móc CMMS

> Khi nào load: Build module nguyên liệu, BOM, sản xuất, bán + bảo trì máy móc pha chế

---

## Domain context

CÔNG TY TNHH VUA AN TOÀN — đa nghiệp vụ:

1. **SX nguyên liệu F&B**: bột trà, syrup, bột topping, hương liệu (bán cho quán + WECHA)
2. **Bán máy pha chế**: máy ép, máy xay, máy đánh kem, blender (bán B2B)
3. **Bảo trì máy** (CMMS): contract định kỳ + on-demand

---

## Schema 7 lớp F&B

```
Lớp 1: raw_materials (nguyên liệu thô — bột, đường, hương)
   ↓ (BOM)
Lớp 2: semi_finished_products (bán thành phẩm — syrup, mix bột)
   ↓ (BOM)
Lớp 3: recipes (công thức pha chế chi tiết)
   ↓
Lớp 4: products (sản phẩm bán cho khách — có size variants)
   ↓
Lớp 5: menus (menu theo cửa hàng/franchise)
   ↓
Lớp 6: course_kits (kit nguyên liệu cho LMS)
   ↓
Lớp 7: sales_orders (đơn hàng — snapshot price)
```

```typescript
// Lớp 1: Nguyên liệu thô
export const rawMaterials = pgTable('raw_materials', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  category: text('category'),                   // 'powder', 'syrup', 'topping', 'flavor'
  
  unit: text('unit').notNull(),                 // 'kg', 'g', 'l', 'ml', 'pcs'
  unit_cost: decimal('unit_cost', { precision: 15, scale: 4 }).notNull(),
  
  // Quản lý lô + hạn dùng
  batch_tracking: boolean('batch_tracking').notNull().default(true),
  shelf_life_days: integer('shelf_life_days'),  // Hạn sử dụng
  storage_condition: text('storage_condition'), // 'room_temp', 'refrigerated', 'frozen'
  
  min_stock: decimal('min_stock', { precision: 15, scale: 4 }),
  reorder_point: decimal('reorder_point', { precision: 15, scale: 4 }),
  
  supplier_id: text('supplier_id').references(() => suppliers.id),
  
  ...auditFields,
}, (t) => ({
  uniqSku: uniqueIndex('rm_tenant_sku_unique').on(t.tenant_id, t.sku),
}));

// Lớp 2: Bán thành phẩm (có BOM từ raw materials)
export const semiFinishedProducts = pgTable('semi_finished_products', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  
  // Production
  yield_quantity: decimal('yield_quantity', { precision: 15, scale: 4 }).notNull(),  // Lượng sản xuất 1 lần
  yield_unit: text('yield_unit').notNull(),
  prep_time_minutes: integer('prep_time_minutes'),
  
  shelf_life_hours: integer('shelf_life_hours'),  // Bán thành phẩm thường ngắn hạn
  
  ...auditFields,
});

// BOM cho bán thành phẩm
export const sfpBom = pgTable('sfp_bom', {
  id: text('id').primaryKey(),
  sfp_id: text('sfp_id').notNull().references(() => semiFinishedProducts.id),
  raw_material_id: text('raw_material_id').notNull().references(() => rawMaterials.id),
  quantity: decimal('quantity', { precision: 15, scale: 4 }).notNull(),
  unit: text('unit').notNull(),
  notes: text('notes'),
}, (t) => ({
  uniqBom: uniqueIndex('sfp_bom_unique').on(t.sfp_id, t.raw_material_id),
}));

// Lớp 3: Công thức pha chế
export const recipes = pgTable('recipes', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  code: text('code').notNull(),                 // RCP-001
  name: text('name').notNull(),                 // 'Trà sữa truyền thống'
  category: text('category'),                   // 'milk_tea', 'coffee', 'fruit_tea'
  
  serving_size: text('serving_size'),           // 'M', 'L', 'XL'
  prep_time_seconds: integer('prep_time_seconds'),
  difficulty: text('difficulty'),               // 'easy', 'medium', 'hard'
  
  instructions: text('instructions'),           // Hướng dẫn pha chế
  video_url: text('video_url'),
  
  is_active: boolean('is_active').notNull().default(true),
  
  ...auditFields,
});

export const recipeIngredients = pgTable('recipe_ingredients', {
  id: text('id').primaryKey(),
  recipe_id: text('recipe_id').notNull().references(() => recipes.id),
  
  ingredient_type: text('ingredient_type').notNull(),  // 'raw_material' | 'semi_finished'
  ingredient_id: text('ingredient_id').notNull(),
  
  quantity: decimal('quantity', { precision: 15, scale: 4 }).notNull(),
  unit: text('unit').notNull(),
  
  is_optional: boolean('is_optional').notNull().default(false),
  notes: text('notes'),
});

// Lớp 4: Sản phẩm bán
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  category_id: text('category_id'),
  
  type: text('type').notNull(),                 // 'beverage', 'food', 'machine', 'material', 'service'
  
  recipe_id: text('recipe_id').references(() => recipes.id),  // Nếu là beverage có recipe
  
  vat_rate: decimal('vat_rate', { precision: 4, scale: 2 }).notNull().default('8'),  // 8% cho F&B
  
  is_active: boolean('is_active').notNull().default(true),
  
  ...auditFields,
});

// Variants (size, topping)
export const productVariants = pgTable('product_variants', {
  id: text('id').primaryKey(),
  product_id: text('product_id').notNull().references(() => products.id),
  
  variant_name: text('variant_name').notNull(),  // 'Size M', 'Size L'
  sku: text('sku').notNull(),
  
  price: decimal('price', { precision: 15, scale: 2 }).notNull(),
  cost_price: decimal('cost_price', { precision: 15, scale: 2 }),
  
  multiplier: decimal('multiplier', { precision: 4, scale: 2 }).default('1'),  // Size L = 1.3x recipe
  
  is_default: boolean('is_default').notNull().default(false),
});
```

---

## FIFO/FEFO inventory

```typescript
// Lô hàng — track từng batch riêng
export const inventoryBatches = pgTable('inventory_batches', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  raw_material_id: text('raw_material_id').notNull().references(() => rawMaterials.id),
  warehouse_id: text('warehouse_id').notNull(),
  
  batch_number: text('batch_number').notNull(),
  manufactured_date: date('manufactured_date'),
  expiry_date: date('expiry_date'),
  
  quantity_received: decimal('quantity_received', { precision: 15, scale: 4 }).notNull(),
  quantity_remaining: decimal('quantity_remaining', { precision: 15, scale: 4 }).notNull(),
  
  unit_cost: decimal('unit_cost', { precision: 15, scale: 4 }).notNull(),
  
  supplier_id: text('supplier_id'),
  goods_receipt_id: text('goods_receipt_id'),
  
  ...auditFields,
}, (t) => ({
  // FEFO query: ORDER BY expiry_date ASC
  fefoIdx: index('batches_fefo_idx').on(t.raw_material_id, t.warehouse_id, t.expiry_date),
}));

// Service: xuất kho theo FEFO (First Expiry First Out)
async issueByFEFO(rawMaterialId: string, warehouseId: string, quantity: Decimal) {
  const batches = await this.db.query.inventoryBatches.findMany({
    where: and(
      eq(inventoryBatches.raw_material_id, rawMaterialId),
      eq(inventoryBatches.warehouse_id, warehouseId),
      gt(inventoryBatches.quantity_remaining, '0'),
      gte(inventoryBatches.expiry_date, new Date()),  // Chưa hết hạn
    ),
    orderBy: asc(inventoryBatches.expiry_date),
  });
  
  let remaining = quantity;
  const issued = [];
  
  for (const batch of batches) {
    if (remaining.lte(0)) break;
    
    const issueQty = Decimal.min(remaining, new Decimal(batch.quantity_remaining));
    
    await this.db.update(inventoryBatches)
      .set({ quantity_remaining: new Decimal(batch.quantity_remaining).minus(issueQty).toString() })
      .where(eq(inventoryBatches.id, batch.id));
    
    issued.push({
      batchId: batch.id,
      batchNumber: batch.batch_number,
      quantity: issueQty.toString(),
      unitCost: batch.unit_cost,
      expiryDate: batch.expiry_date,
    });
    
    remaining = remaining.minus(issueQty);
  }
  
  if (remaining.gt(0)) {
    throw new InsufficientStockError(rawMaterialId, quantity.toNumber(), quantity.minus(remaining).toNumber());
  }
  
  return issued;
}
```

---

## Máy pha chế — sale + CMMS

```typescript
// Máy bán cho khách
export const machines = pgTable('machines', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  serial_number: text('serial_number').notNull(),
  model: text('model').notNull(),
  manufacturer: text('manufacturer'),
  
  product_id: text('product_id').references(() => products.id),  // Tham chiếu catalogue
  
  // Sale info
  sold_to_customer_id: text('sold_to_customer_id'),
  sold_at: timestamp('sold_at', { withTimezone: true }),
  sold_price: decimal('sold_price', { precision: 15, scale: 2 }),
  warranty_months: integer('warranty_months'),
  warranty_end_date: date('warranty_end_date'),
  
  // Maintenance
  installation_address: text('installation_address'),
  installation_date: date('installation_date'),
  next_maintenance_date: date('next_maintenance_date'),
  
  status: text('status').notNull().default('in_stock'),  // 'in_stock', 'sold', 'returned', 'decommissioned'
  
  ...auditFields,
}, (t) => ({
  uniqSerial: uniqueIndex('machines_serial_unique').on(t.serial_number),
}));

// Hợp đồng bảo trì
export const maintenanceContracts = pgTable('maintenance_contracts', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  contract_number: text('contract_number').notNull(),
  customer_id: text('customer_id').notNull(),
  
  start_date: date('start_date').notNull(),
  end_date: date('end_date').notNull(),
  
  service_level: text('service_level').notNull(),  // 'basic', 'standard', 'premium'
  visits_per_year: integer('visits_per_year').notNull(),
  response_time_hours: integer('response_time_hours'),  // SLA
  
  total_value: decimal('total_value', { precision: 15, scale: 2 }).notNull(),
  payment_terms: text('payment_terms'),
  
  status: text('status').notNull().default('active'),
  
  ...auditFields,
});

export const maintenanceContractMachines = pgTable('maintenance_contract_machines', {
  id: text('id').primaryKey(),
  contract_id: text('contract_id').notNull().references(() => maintenanceContracts.id),
  machine_id: text('machine_id').notNull().references(() => machines.id),
});

// Yêu cầu bảo trì (work order)
export const workOrders = pgTable('work_orders', {
  id: text('id').primaryKey(),
  tenant_id: text('tenant_id').notNull(),
  
  wo_number: text('wo_number').notNull(),
  machine_id: text('machine_id').notNull().references(() => machines.id),
  contract_id: text('contract_id').references(() => maintenanceContracts.id),
  
  type: text('type').notNull(),  // 'preventive', 'corrective', 'emergency', 'warranty'
  priority: text('priority').notNull(),  // 'low', 'medium', 'high', 'urgent'
  
  reported_by: text('reported_by'),
  reported_at: timestamp('reported_at', { withTimezone: true }).notNull().defaultNow(),
  description: text('description').notNull(),
  symptoms: text('symptoms'),
  
  assigned_technician_id: text('assigned_technician_id'),
  scheduled_at: timestamp('scheduled_at', { withTimezone: true }),
  
  arrived_at: timestamp('arrived_at', { withTimezone: true }),
  completed_at: timestamp('completed_at', { withTimezone: true }),
  
  diagnosis: text('diagnosis'),
  work_performed: text('work_performed'),
  parts_used: jsonb('parts_used'),       // [{ part_id, qty, cost }]
  
  labor_hours: decimal('labor_hours', { precision: 6, scale: 2 }),
  labor_cost: decimal('labor_cost', { precision: 15, scale: 2 }),
  parts_cost: decimal('parts_cost', { precision: 15, scale: 2 }),
  total_cost: decimal('total_cost', { precision: 15, scale: 2 }),
  
  customer_signature: text('customer_signature'),  // Base64 image hoặc URL
  customer_rating: integer('customer_rating'),     // 1-5 sao
  
  status: text('status').notNull().default('open'),
  // 'open', 'assigned', 'in_progress', 'completed', 'cancelled'
  
  ...auditFields,
}, (t) => ({
  uniqWo: uniqueIndex('wo_tenant_number_unique').on(t.tenant_id, t.wo_number),
  machineIdx: index('wo_machine_idx').on(t.machine_id, t.reported_at),
}));
```

---

## Auto-trigger preventive maintenance

```typescript
// Cron daily: tạo WO bảo trì định kỳ
@Cron('0 7 * * *')
async createPreventiveMaintenanceWOs() {
  const machinesDue = await this.db.query.machines.findMany({
    where: and(
      eq(machines.status, 'sold'),
      lte(machines.next_maintenance_date, addDays(new Date(), 7)),  // 1 tuần nữa
    ),
  });
  
  for (const machine of machinesDue) {
    const contract = await this.findActiveMaintenanceContract(machine.id);
    if (!contract) continue;
    
    await this.workOrdersService.create({
      machine_id: machine.id,
      contract_id: contract.id,
      type: 'preventive',
      priority: 'medium',
      reported_by: 'system',
      description: `Bảo trì định kỳ máy ${machine.model} - ${machine.serial_number}`,
      scheduled_at: machine.next_maintenance_date,
    });
    
    // Notify customer + assigned technician
    await this.notifyService.sendMaintenanceReminder(machine);
  }
}
```

---

## Anti-patterns

- ❌ Giá bán hard-code, không snapshot vào order_items
- ❌ Inventory không track theo batch (mất control hạn dùng)
- ❌ Không có FEFO → bán hàng cận hạn cuối cùng
- ❌ Recipe không versioning → đổi recipe ảnh hưởng đơn cũ
- ❌ Work order không có SLA tracking
- ❌ Bảo trì không link với contract → không tính hết visits
- ❌ Parts cost không track per WO → không biết margin

---

**END Skill: Manufacturing F&B + CMMS**
