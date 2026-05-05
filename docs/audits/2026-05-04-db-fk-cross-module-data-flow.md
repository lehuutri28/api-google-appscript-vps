# Audit: Database FK + Cross-module Data Flow
**Date:** 2026-05-04
**Auditor:** Worker Sonnet 4.6
**Scope:** ERP Vua An Toàn — 85 schema files, 105 migrations (latest 0105_supplier_branches)
**Task ID:** AUDIT-DB-FK-CROSS-MODULE-20260504

---

## Section 1: Tổng quan

| Metric | Giá trị |
|---|---|
| Schema files | 85 |
| Tables (pgTable) | ~170 |
| FK declarations (`references()`) | 593 |
| Migrations | 105 (0000 → 0105) |
| Bounded context | 11 |
| FK thiếu (missing) | 22 trường hợp rõ ràng |
| FK có onDelete explicit | ~55 |
| FK không có onDelete (default NO ACTION) | ~538 |

**Pattern chủ đạo:**
- Gần như 100% table có `tenant_id → tenants.id` (multi-tenant foundation tốt)
- Thiếu onDelete policy trên phần lớn FK (default NO ACTION = safe nhưng không tường minh)
- Nhiều cột `_id` dùng "soft reference" (ghi comment `// FK → X (soft)`) thay vì khai báo FK thật

---

## Section 2: ERD Text-based — 11 Bounded Context

```
═══════════════════════════════════════════════════════════════════════════════
  TIER 0 — TENANT CORE (gốc của toàn bộ system)
═══════════════════════════════════════════════════════════════════════════════

┌────────────────┐
│  tenants       │ (ROOT — mọi table đều FK về đây)
│  id PK         │
│  slug UNIQUE   │
└───────┬────────┘
        │ 1:N (gần như mọi table)
        ├─────────────────────────────────────────────────────────────────────
        │
═══════════════════════════════════════════════════════════════════════════════
  TIER 1 — _CORE (auth / org structure)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ companies    │     │ databases    │     │ branches     │
│ tenant_id FK │     │ tenant_id FK │     │ tenant_id FK │
│              │←────│ company_id FK│     │ company_id   │ (soft, no FK!)
└──────────────┘     └──────┬───────┘     └──────┬───────┘
                            │                    │
                    ┌───────▼──────┐      ┌──────▼───────┐
                    │ warehouses   │      │ branch_      │
                    │ tenant_id FK │      │ databases    │
                    │ database_id  │      │ (M2M)        │
                    │ branch_id FK │      └──────────────┘
                    └──────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ users        │     │ roles        │     │ user_roles   │
│ tenant_id FK │     │ tenant_id FK │     │ user_id FK   │
│ defaultBranch│(soft)│             │     │ role_id FK   │
└──────┬───────┘     └──────────────┘     │ branch_id FK │
       │                                  └──────────────┘
       │  ┌───────────────┐
       └─▶│ user_branches │ (ACL M2M)
          │ user_id FK    │
          │ branch_id FK  │
          └───────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 2 — CATALOG (products / categories / suppliers)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ categories   │     │ products     │     │ suppliers    │
│ tenant_id FK │←────│ tenant_id FK │     │ tenant_id FK │
│ parentId     │(soft)│ category_id │     └──────────────┘
└──────────────┘     └──────┬───────┘
                            │
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ product_     │  │ product_     │  │ price_list_  │
│ allowed_     │  │ allowed_     │  │ items        │
│ suppliers    │  │ warehouses   │  │ product_id FK│
│ (cascade del)│  │ (cascade del)│  └──────────────┘
└──────────────┘  └──────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 3 — COMMERCE (orders / payments / invoices)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐
│ customers    │
│ tenant_id FK │
│ groupId      │ (soft — no FK → customer_groups!)
└──────┬───────┘
       │
       │  ┌─────────────────────────────────────────┐
       └─▶│ orders                                  │
          │ tenant_id FK, branch_id FK              │
          │ customer_id FK (nullable)               │
          │ salesRepId FK → users                   │
          │ createdBy FK → users                    │
          │ databaseId  (soft — no FK!)             │
          │ warehouseId (soft — no FK!)             │
          │ salesChannelId (soft — no FK!)          │
          └──────┬──────────────────────────────────┘
                 │
    ┌────────────┼─────────────────────────────────┐
    ▼            ▼                                 ▼
┌──────────┐ ┌──────────────┐           ┌──────────────┐
│ order_   │ │ payment_     │           │ einvoices    │
│ items    │ │ transactions │           │ tenant_id FK │
│ order_id │ │ tenant_id FK │           │ branch_id FK │
│ product_ │ │ order_id FK  │           │ order_id FK  │
│ id FK    │ │ gateway_id FK│           │ customer_id  │
└──────────┘ └──────────────┘           │ createdBy FK │
                                        └──────────────┘
    ▼
┌──────────────┐   ┌──────────────┐
│ returns      │   │ cashbook_    │
│ order_id FK  │   │ entries      │
│ customer_id  │   │ referenceId  │ (soft, polymorphic)
└──────────────┘   └──────────────┘

    ▼
┌──────────────┐   ┌──────────────┐
│ journal_     │   │ tax_         │
│ entries      │   │ declarations │
│ sourceId     │   │ (aggregate)  │
│ (soft,poly)  │   └──────────────┘
└──────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 4 — INVENTORY (stock / warehouse / purchase)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ inventory_   │     │ stock_       │     │ purchase_    │
│ stock        │     │ documents    │     │ orders       │
│ branch_id FK │     │ warehouse_id │     │ supplier_id  │
│ product_id FK│     │ FK(warehouses│     │ branch_id FK │
│ warehouseId  │(soft)│ order_id FK │     └──────┬───────┘
└──────────────┘     └──────────────┘            │
                                                 ▼
                     ┌──────────────┐   ┌──────────────┐
                     │ supplier_    │   │ purchase_    │
                     │ debt_        │   │ order_items  │
                     │ transactions │   │ product_id FK│
                     │ poId (soft!) │   └──────────────┘
                     └──────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 5 — MANUFACTURING (BOM / MO / batches)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐
│ boms         │
│ product_id FK│ (thành phẩm)
│ lessonId     │ (soft → lms_lessons)
│ parentBomId  │ (soft self-ref)
│ rndParentBomId│(soft)
└──────┬───────┘
       │
       ├──▶ bom_items (bom_id FK, materialId FK → products)
       │
┌──────▼───────┐
│ manufacturing│
│ _orders      │
│ bom_id FK    │
│ product_id FK│
│ branch_id FK │
└──────┬───────┘
       │
  ┌────┼────────────────────┐
  ▼    ▼                    ▼
┌─────────┐ ┌───────────┐  ┌────────────────┐
│mo_      │ │manufactur-│  │production_     │
│material │ │ing_batches│  │batches         │
│_usage   │ │moId FK    │  │productionOrderId│
│moId FK  │ └───────────┘  │ FK             │
└─────────┘                └────────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 6 — HR (employees / payroll / KPI / attendance)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐
│ users (auth) │←─── hr_employee_profiles (userId FK UNIQUE)
└──────────────┘         │ department_id FK
                         │ position_id FK
                         │ branch_id FK
                         │
              ┌──────────┼──────────────────┐
              ▼          ▼                  ▼
        ┌──────────┐ ┌──────────┐  ┌────────────────┐
        │ hr_      │ │ hr_      │  │ hr_payslips    │
        │ attend-  │ │ shift_   │  │ payroll_run_id │
        │ ance_    │ │ assign-  │  │ employee_      │
        │ records  │ │ ments    │  │ profile_id FK  │
        └──────────┘ └──────────┘  └────────────────┘

═══════════════════════════════════════════════════════════════════════════════
  TIER 7 — LMS (courses / classes / students)
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐     ┌──────────────┐
│ courses      │     │ lms_subjects │
│ tenant_id FK │←────│ course_id FK │
└──────┬───────┘     └──────────────┘
       │
       ├──▶ course_schedules (course_id FK, branch_id FK)
       │         │
       │         └──▶ enrollments (courseScheduleId FK, customer_id FK)
       │
       └──▶ lms_classes (course_id FK, semester_id FK, branch_id FK)
                │
                ├──▶ lms_class_students (class_id FK, customer_id FK)
                ├──▶ lms_schedules (class_id FK, subject_id FK, teacher_id FK)
                ├──▶ lms_attendance (schedule_id FK, class_id FK, customer_id FK)
                ├──▶ lms_grades (customer_id FK, class_id FK)
                ├──▶ lms_tuition (customer_id FK, class_id FK, cashbook_entry_id FK)
                └──▶ lms_certificates (customer_id FK, course_id FK, class_id FK)

═══════════════════════════════════════════════════════════════════════════════
  TIER 8 — MARKETING / CRM / ECOMMERCE
═══════════════════════════════════════════════════════════════════════════════

customers ──▶ customer_tags (customer_id FK)
          ──▶ customer_interactions (customer_id FK)
          ──▶ loyalty_history (customer_id FK, order_id FK)
          ──▶ customer_debts (customer_id FK, order_id FK)
          ──▶ customer_timeline (customer_id FK CASCADE)
          ──▶ customer_branches (M2M, CASCADE)

sales_channels ──▶ online_orders (channel_id FK)
                        ──▶ online_order_items (onlineOrderId FK)
                        ──▶ shipments (onlineOrderId FK)

promotions (standalone, no FK to orders/products — soft ref via applyIds jsonb)

═══════════════════════════════════════════════════════════════════════════════
  TIER 9 — AI / KNOWLEDGE
═══════════════════════════════════════════════════════════════════════════════

knowledge_nodes (author_id FK → users)
    ──▶ knowledge_links (fromNodeId FK CASCADE, toNodeId FK CASCADE)

knowledge_categories (tenant_id FK, parentId SET NULL self-ref)

chatbot_sessions (tenant_id FK, customer_id FK)
    ──▶ chatbot_messages (session_id FK)

conversation_contacts ──▶ conversation_pipelines
    ──▶ zalo_personal_messages

═══════════════════════════════════════════════════════════════════════════════
  TIER 10 — OPS / PLATFORM
═══════════════════════════════════════════════════════════════════════════════

approval_flows ──▶ approval_steps (flow_id FK CASCADE)
approval_flows ──▶ approval_instances (flow_id FK)
                       ──▶ approval_audit_log (instance_id FK CASCADE)

warehouse_access_log (userId FK, warehouseId FK, branchId FK)
```

---

## Section 3: Bảng FK đầy đủ (trích các FK quan trọng cross-module)

> Ghi chú: 593 FK tổng. Bảng dưới liệt kê FK quan trọng nhất + mọi FK có onDelete explicit.

### 3.1 Core → Core

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| users | tenant_id | tenants | id | NO ACTION | OK |
| branches | tenant_id | tenants | id | NO ACTION | OK |
| branches | company_id | (missing FK) | — | — | MISSING FK |
| branches | database_id | (missing FK) | — | — | MISSING FK (legacy) |
| companies | tenant_id | tenants | id | CASCADE | OK |
| databases | tenant_id | tenants | id | NO ACTION | OK |
| databases | company_id | companies | id | SET NULL | OK |
| warehouses | tenant_id | tenants | id | NO ACTION | OK |
| warehouses | database_id | databases | id | NO ACTION | OK |
| warehouses | branch_id | branches | id | NO ACTION | OK |
| warehouses | parent_warehouse_id | (missing FK) | — | — | MISSING FK (self-ref) |
| warehouses | managed_by | (missing FK) | — | — | MISSING FK → users |
| roles | tenant_id | tenants | id | NO ACTION | OK |
| user_roles | user_id | users | id | NO ACTION | OK |
| user_roles | role_id | roles | id | NO ACTION | OK |
| user_roles | branch_id | branches | id | NO ACTION | OK |
| user_branches | user_id | users | id | CASCADE | OK |
| user_branches | branch_id | branches | id | CASCADE | OK |
| branch_databases | branch_id | branches | id | CASCADE | OK |
| branch_databases | database_id | databases | id | CASCADE | OK |
| branch_categories | branch_id | branches | id | CASCADE | OK |
| branch_categories | category_id | categories | id | CASCADE | OK |

### 3.2 Core → Commerce

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| orders | tenant_id | tenants | id | NO ACTION | OK |
| orders | branch_id | branches | id | NO ACTION | OK |
| orders | customer_id | customers | id | NO ACTION (nullable) | OK |
| orders | sales_rep_id | users | id | NO ACTION | OK |
| orders | created_by | users | id | NO ACTION | OK |
| orders | database_id | (missing FK) | — | — | MISSING FK |
| orders | warehouse_id | (missing FK) | — | — | MISSING FK |
| orders | sales_channel_id | (missing FK) | — | — | MISSING FK → sales_channels |
| order_items | order_id | orders | id | NO ACTION | OK |
| order_items | product_id | products | id | NO ACTION | OK |
| order_items | warehouse_id | (missing FK) | — | — | MISSING FK → warehouses |
| customers | tenant_id | tenants | id | NO ACTION | OK |
| customers | group_id | (missing FK) | — | — | MISSING FK → customer_groups |

### 3.3 Commerce → Finance

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| payment_transactions | tenant_id | tenants | id | NO ACTION | OK |
| payment_transactions | order_id | orders | id | NO ACTION (nullable) | OK |
| payment_transactions | gateway_id | payment_gateways | id | NO ACTION | OK |
| einvoices | tenant_id | tenants | id | NO ACTION | OK |
| einvoices | branch_id | branches | id | NO ACTION | OK |
| einvoices | provider_id | einvoice_providers | id | NO ACTION | OK |
| einvoices | order_id | orders | id | NO ACTION (nullable) | OK |
| einvoices | customer_id | customers | id | NO ACTION | OK |
| einvoices | created_by | users | id | NO ACTION | OK |
| einvoices | ref_invoice_id | (missing FK) | — | — | MISSING FK self-ref |
| einvoice_items | einvoice_id | einvoices | id | NO ACTION | OK |
| journal_entries | tenant_id | tenants | id | NO ACTION | OK |
| journal_entries | branch_id | branches | id | NO ACTION | OK |
| journal_entries | created_by | users | id | NO ACTION | OK |
| journal_entries | source_id | (polymorphic soft) | — | — | Intentional |
| cashbook_entries | tenant_id | tenants | id | NO ACTION | OK |
| cashbook_entries | branch_id | branches | id | NO ACTION | OK |
| cashbook_entries | created_by | users | id | NO ACTION | OK |
| cashbook_entries | reference_id | (polymorphic soft) | — | — | Intentional |

### 3.4 Inventory & Stock

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| inventory_stock | tenant_id | tenants | id | NO ACTION | OK |
| inventory_stock | branch_id | branches | id | NO ACTION | OK |
| inventory_stock | product_id | products | id | NO ACTION | OK |
| inventory_stock | warehouse_id | (missing FK) | — | — | MISSING FK → warehouses |
| inventory_stock | database_id | (missing FK) | — | — | MISSING FK |
| inventory_transactions | product_id | products | id | NO ACTION | OK |
| inventory_transactions | reference_id | (polymorphic soft) | — | — | Intentional |
| stock_documents | warehouse_id | warehouses | id | NO ACTION | OK |
| stock_documents | target_warehouse_id | warehouses | id | NO ACTION | OK |
| stock_documents | supplier_id | suppliers | id | NO ACTION | OK |
| stock_documents | customer_id | customers | id | NO ACTION | OK |
| stock_documents | order_id | orders | id | NO ACTION | OK |
| stock_document_items | document_id | stock_documents | id | NO ACTION | OK |
| stock_document_items | product_id | products | id | NO ACTION | OK |
| stock_document_items | warehouse_id | warehouses | id | NO ACTION | OK |
| stock_document_items | mo_id | (missing FK) | — | — | MISSING FK → manufacturing_orders |
| purchase_orders | supplier_id | suppliers | id | NO ACTION | OK |
| purchase_orders | branch_id | branches | id | NO ACTION | OK |
| purchase_order_items | po_id | purchase_orders | id | NO ACTION | OK |
| purchase_order_items | product_id | products | id | NO ACTION | OK |
| supplier_debt_transactions | supplier_id | suppliers | id | NO ACTION | OK |
| supplier_debt_transactions | po_id | (missing FK) | — | — | MISSING FK → purchase_orders |
| stock_transfers | from_branch_id | branches | id | NO ACTION | OK |
| stock_transfers | to_branch_id | branches | id | NO ACTION | OK |
| product_allowed_suppliers | product_id | products | id | CASCADE | OK |
| product_allowed_suppliers | supplier_id | suppliers | id | CASCADE | OK |
| product_allowed_warehouses | product_id | products | id | CASCADE | OK |
| product_allowed_warehouses | warehouse_id | warehouses | id | CASCADE | OK |

### 3.5 Manufacturing

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| boms | tenant_id | tenants | id | NO ACTION | OK |
| boms | product_id | products | id | NO ACTION | OK |
| boms | lesson_id | (soft → lms_lessons) | — | — | Soft intentional |
| boms | parent_bom_id | (missing FK self-ref) | — | — | MISSING FK |
| boms | rnd_parent_bom_id | (missing FK self-ref) | — | — | MISSING FK |
| bom_items | bom_id | boms | id | NO ACTION | OK |
| bom_items | material_id | products | id | NO ACTION | OK |
| manufacturing_orders | bom_id | boms | id | NO ACTION | OK |
| manufacturing_orders | product_id | products | id | NO ACTION | OK |
| manufacturing_orders | branch_id | branches | id | NO ACTION | OK |
| manufacturing_orders | created_by | users | id | NO ACTION | OK |
| mo_material_usage | mo_id | manufacturing_orders | id | NO ACTION | OK |
| mo_material_usage | material_id | products | id | NO ACTION | OK |
| manufacturing_batches | mo_id | manufacturing_orders | id | NO ACTION (nullable) | OK |
| manufacturing_batches | product_id | products | id | NO ACTION | OK |
| manufacturing_batches | branch_id | branches | id | NO ACTION | OK |
| production_batches | tenant_id | tenants | id | NO ACTION | OK |
| production_batches | production_order_id | manufacturing_orders | id | NO ACTION (nullable) | OK |
| production_batches | product_id | products | id | NO ACTION | OK |
| bom_daily_records | product_id | products | id | NO ACTION | OK |
| bom_daily_records | material_id | products | id | NO ACTION | OK |
| bom_daily_records | mo_id | (soft) | — | — | Soft intentional |

### 3.6 HR

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| hr_departments | manager_id | users | id | NO ACTION | OK |
| hr_positions | department_id | hr_departments | id | NO ACTION | OK |
| hr_employee_profiles | user_id | users | id | NO ACTION (UNIQUE) | OK |
| hr_employee_profiles | department_id | hr_departments | id | NO ACTION | OK |
| hr_employee_profiles | position_id | hr_positions | id | NO ACTION | OK |
| hr_employee_profiles | branch_id | branches | id | NO ACTION | OK |
| hr_employee_profiles | created_by | users | id | NO ACTION | OK |
| hr_payslips | payroll_run_id | hr_payroll_runs | id | NO ACTION | OK |
| hr_payslips | employee_profile_id | hr_employee_profiles | id | NO ACTION | OK |
| hr_attendance_records | employee_profile_id | hr_employee_profiles | id | NO ACTION | OK |
| hr_attendance_records | branch_id | branches | id | NO ACTION | OK |
| hr_attendance_records | shift_id | hr_work_shifts | id | NO ACTION | OK |
| hr_okr_objectives | parent_objective_id | (missing FK self-ref) | — | — | MISSING FK |

### 3.7 LMS — Commerce Bridge

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| lms_classes | course_id | courses | id | NO ACTION | OK |
| lms_classes | semester_id | lms_semesters | id | NO ACTION (nullable) | OK |
| lms_classes | branch_id | branches | id | NO ACTION | OK |
| lms_classes | primary_teacher_id | users | id | NO ACTION | OK |
| lms_class_students | class_id | lms_classes | id | NO ACTION | OK |
| lms_class_students | customer_id | customers | id | NO ACTION | OK |
| lms_tuition | customer_id | customers | id | NO ACTION | OK |
| lms_tuition | class_id | lms_classes | id | NO ACTION | OK |
| lms_tuition | cashbook_entry_id | cashbook_entries | id | NO ACTION | OK |
| lms_certificates | customer_id | customers | id | NO ACTION | OK |
| lms_certificates | course_id | courses | id | NO ACTION | OK |
| course_deposits | customer_id | customers | id | RESTRICT | OK |
| course_deposits | course_id | courses | id | RESTRICT | OK |
| refund_requests | course_deposit_id | course_deposits | id | RESTRICT | OK |
| lms_lessons | recipe_id | (missing FK → products/boms) | — | — | MISSING FK |

### 3.8 Workflow / Approval

| Source table | Source col | Target table | Target col | ON DELETE | Issue |
|---|---|---|---|---|---|
| approval_flows | tenant_id | tenants | id | NO ACTION | OK |
| approval_steps | flow_id | approval_flows | id | CASCADE | OK |
| approval_steps | approver_id | users | id | NO ACTION | OK |
| approval_instances | flow_id | approval_flows | id | NO ACTION | OK |
| approval_instances | submitted_by | users | id | NO ACTION | OK |
| approval_instances | entity_id | (polymorphic soft) | — | — | Intentional |
| approval_audit_log | instance_id | approval_instances | id | CASCADE | OK |
| approval_audit_log | actor_id | users | id | NO ACTION | OK |
| payment_requests | tenant_id | tenants | id | NO ACTION | OK |
| payment_requests | branch_id | branches | id | NO ACTION (nullable) | OK |
| payment_requests | supplier_id | suppliers | id | NO ACTION (nullable) | OK |
| payment_requests | requested_by | users | id | NO ACTION | OK |
| payment_requests | attachment_ids | (uuid[] array, no FK) | — | — | NOTED |

---

## Section 4: Cross-module Data Flow

### 4.1 Flow: Đơn hàng POS/Online → Tài chính → MISA

```
[commerce] Order Created
    │
    ├─▶ [inventory] inventory_transactions (referenceType='sale', referenceId=order.id)
    │       └── inventory_stock.quantity -= order_item.quantity
    │
    ├─▶ [commerce] payment_transactions (orderId FK)
    │       └── gateway: VNPay / MoMo / cash
    │
    ├─▶ [commerce] cashbook_entries (referenceType='order', referenceId=order.id)
    │       └── voucherNumber, debitAccount, creditAccount
    │
    ├─▶ [finance] einvoices (orderId FK) — khi vatExported=true
    │       └── einvoice_items (einvoiceId FK)
    │       └── taxAuthorityStatus: pending → submitted
    │
    ├─▶ [finance] journal_entries (sourceTable='orders', sourceId=order.id)
    │       └── MISA double-entry: DR 131 / CR 511
    │
    ├─▶ [crm] loyalty_history (orderId FK) — tích điểm
    │       └── customers.loyalty_points += earned
    │
    ├─▶ [crm] customer_timeline (referenceType='order', referenceId=order.id)
    │       └── interactionType='order'
    │
    └─▶ [crm] customer_debts (orderId FK) — nếu debtAmount > 0
```

### 4.2 Flow: Lệnh Sản Xuất → Nhà máy → Kho

```
[manufacturing] boms (product_id, bom_items)
    │
    └─▶ [manufacturing] manufacturing_orders (bom_id, branch_id=NMVAT)
            │
            ├─▶ [manufacturing] mo_material_usage (moId FK)
            │       └── kéo NL từ kho SX
            │
            ├─▶ [inventory] inventory_transactions
            │       referenceType='manufacturing_order'
            │       type='export' (NL xuất kho SX)
            │
            ├─▶ [manufacturing] manufacturing_batches (moId FK)
            │       └── batch tracking lô
            │
            ├─▶ [manufacturing] production_batches (productionOrderId FK)
            │       └── QC: pending → passed → failed
            │
            ├─▶ [inventory] inventory_transactions
            │       type='import' (TP nhập kho SALES)
            │
            └─▶ [inventory] stock_documents (documentType='production')
                    └── moId (soft ref, không có FK)
```

### 4.3 Flow: Mua hàng NCC → Nhập kho → Công nợ

```
[inventory] purchase_orders (supplierId FK, branchId FK)
    │
    ├─▶ [inventory] purchase_order_items (poId FK, productId FK)
    │
    ├─▶ [inventory] inventory_transactions (referenceType='purchase_order')
    │
    ├─▶ [inventory] stock_documents (documentType='inward', supplierId FK)
    │
    ├─▶ [finance] supplier_debt_transactions
    │       └── poId (SOFT — không có FK!)
    │
    └─▶ [finance] cashbook_entries (referenceType='purchase_order')
```

### 4.4 Flow: Học viên LMS → Thanh toán → Kế toán

```
[lms] customers (enrollmentStatus='prospecting')
    │
    ├─▶ [lms] course_deposits (RESTRICT on customer + course)
    │       └── courseScheduleId → courseSchedules
    │
    ├─▶ [lms] enrollments (courseScheduleId FK, customerId FK)
    │
    ├─▶ [lms] lms_class_students (classId FK, customerId FK)
    │       ├─▶ lms_schedules, lms_attendance, lms_grades
    │       └─▶ lms_tuition (cashbook_entry_id FK → cashbook_entries!)
    │               └── BRIDGE: LMS ↔ Finance qua cashbook
    │
    ├─▶ [lms] lms_certificates (customerId, courseId, classId)
    │
    └─▶ [lms] refund_requests (courseDepositId RESTRICT)
```

### 4.5 Flow: HR Nhân viên → Chấm công → Lương → Kế toán

```
[hr] hr_employee_profiles (userId FK UNIQUE)
    │
    ├─▶ [hr] hr_shift_assignments (employeeProfileId FK)
    ├─▶ [hr] hr_attendance_records (employeeProfileId FK)
    ├─▶ [hr] hr_overtime_requests (employeeProfileId FK)
    │
    └─▶ [hr] hr_payroll_runs (month/year, branchId FK)
            └─▶ hr_payslips (payrollRunId FK, employeeProfileId FK)
                    └── [finance] NOT linked to cashbook!
                        (gap: lương chưa có FK về cashbook_entries)
```

### 4.6 Flow: Ecommerce → Commerce Bridge

```
[ecommerce] sales_channels (Shopee/Lazada/TikTok)
    │
    └─▶ online_orders (channelId FK, branchId FK)
            ├─▶ online_order_items (productId SOFT — no FK!)
            └─▶ shipments (onlineOrderId FK)

NOTE: online_orders chưa link về orders table chính.
Không có FK từ online_orders → orders.
Sync cần xử lý manually hoặc qua referenceId logic.
```

### 4.7 Flow: AI / Chatbot → CRM

```
[ai] chatbot_sessions (customerId FK nullable)
    └─▶ chatbot_messages (sessionId FK)
    └─▶ chatbot_analytics

[crm] conversation_contacts
    └─▶ conversation_pipelines (orderId FK nullable)
    └─▶ zalo_personal_messages (contactId FK)

[ai] knowledge_nodes (authorId FK → users)
    └─▶ knowledge_links (CASCADE on delete node)
    └─▶ knowledge_categories (parentId self-ref SET NULL)
```

---

## Section 5: Issue Findings

### CRITICAL

**C1: `orders.warehouse_id` — Không có FK**
- Column: `orders.warehouse_id` uuid
- Thiếu: `.references(() => warehouses.id)`
- Risk: Có thể reference warehouse đã bị soft-delete hoặc sai tenant. Mọi đơn hàng gán kho đều không enforce referential integrity.
- Bảng liên quan: `inventory_stock`, `stock_documents` cũng có `warehouse_id` soft.

**C2: `inventory_stock.warehouse_id` — Không có FK**
- Column: `inventory_stock.warehouse_id` uuid  
- Thiếu: `.references(() => warehouses.id)`
- Risk: Tồn kho gán cho kho không tồn tại = query kho bị orphan. Core metric bị sai.
- Note: `branchId` có FK nhưng `warehouseId` không có — inconsistent trong cùng table.

**C3: `orders.sales_channel_id` — Không có FK**
- Column: `orders.sales_channel_id` uuid
- Thiếu: `.references(() => salesChannels.id)`
- Risk: Báo cáo doanh thu theo kênh bán hàng không enforce, có thể sai kênh.

**C4: `online_order_items.product_id` — Không có FK**
- Column: `online_order_items.product_id` uuid (nullable, không có references)
- Risk: Sản phẩm bị xoá mềm/hard delete → line item không thể join catalog. Báo cáo ecommerce sai.
- So sánh: `order_items.product_id` CÓ FK, `online_order_items.product_id` KHÔNG có.

**C5: `supplier_debt_transactions.po_id` — Không có FK**
- Column: `supplier_debt_transactions.po_id` uuid (no references)
- Risk: Công nợ NCC không link được về PO cụ thể → audit trail không đủ, đối soát MISA bị hỏng.

### HIGH

**H1: `customers.group_id` — Không có FK → `customer_groups.id`**
- Risk: KH có thể thuộc nhóm không tồn tại → rule giảm giá không apply đúng.
- Fix: `.references(() => customerGroups.id)`

**H2: `branches.company_id` — Comment "circular import", nhưng không có FK**
- File branches.ts comment: `// companyId FK defined in databases.ts to avoid circular import`
- Thực tế databases.ts cũng không khai báo FK này.
- Risk: CN có thể thuộc company sai tenant. Company layer hierarchy không enforce.

**H3: `warehouses.parent_warehouse_id` — Không có FK self-ref**
- Column: `warehouses.parent_warehouse_id` uuid (no references)
- Risk: Hierarchy tổng kho → kho con không enforce. Orphan warehouse.

**H4: `warehouses.managed_by` — Không có FK → users**
- Column: `warehouses.managed_by` uuid (no references)
- Risk: Warehouse manager đã nghỉ việc → field stale, không có cascade/set null.

**H5: `boms.parent_bom_id` — Không có FK self-ref**
- Column: `boms.parent_bom_id` uuid (no references, soft)
- Risk: 2-level BOM không enforce. parent BOM bị xoá → child BOM orphan.

**H6: `stock_document_items.mo_id` — Không có FK → manufacturing_orders**
- Risk: Phiếu kho liên quan LSX mà không enforce. Audit SX/KHO không reliable.

**H7: `orders.database_id` — Không có FK**
- Risk: Đơn hàng gán CSDL/năm sai hoặc không tồn tại. Báo cáo phân CSDL bị sai.

**H8: `einvoices.ref_invoice_id` — Không có FK self-ref**
- Column: `einvoices.ref_invoice_id` uuid (no references)
- Risk: HĐĐT điều chỉnh/thay thế không enforce link về HĐĐT gốc → audit MISA bị hỏng.

**H9: `hr_objectives.parent_objective_id` — Không có FK self-ref**
- Risk: OKR cascading không enforce. Parent objective bị xoá → child orphan.

### MEDIUM

**M1: Phần lớn FK `created_by`, `approved_by` thiếu onDelete policy**
- Tình trạng: ~350 FK loại audit (created_by, approved_by, performed_by...) không khai báo onDelete.
- Default: NO ACTION = sẽ block xoá user nếu có row liên quan.
- Vấn đề: Muốn xoá/deactivate user cũ sẽ bị block hoặc phải null set thủ công.
- Khuyến nghị: Set `onDelete: 'set null'` cho mọi audit FK nullable.

**M2: `order_items.warehouse_id` — Không có FK**
- Risk: Line item gán kho sai.

**M3: `lms_lessons.recipe_id` — Không có FK**
- Comment trong code: "link mon pha che" nhưng không biết target table là gì (products? boms?)
- Risk: Buổi học link món không tồn tại.

**M4: `dms.visit_routes.order_id` — Không có FK**
- Risk: DMS route gán đơn hàng không enforce.

**M5: `users.default_branch_id`, `users.default_database_id` — Không có FK**
- Risk: User có default branch/database bị xoá → stale preference. UX bị lỗi.

**M6: `crm_advanced.campaigns.promotion_id` — Không có FK → promotions**
- Risk: Campaign link KM không tồn tại.

**M7: `hr_tasks.parent_task_id` — Không có FK self-ref**
- Risk: Sub-task orphan khi parent task bị xoá.

**M8: `sops.video_media_id`, `sop_steps.image_media_id`, `sop_attachments.media_id` — Không có FK → media_assets**
- Risk: SOP/media không enforce. Media bị xoá → SOP link hỏng.

**M9: `manufacturing.boms.rnd_parent_bom_id` — Không có FK**
- Risk: R&D BOM clone không trace được về BOM gốc.

**M10: Toàn bộ FK về `tenants` đều thiếu onDelete**
- Default NO ACTION: Xoá tenant sẽ bị block nếu có child.
- Chỉ `companies → tenants` có CASCADE. Cần chiến lược nhất quán.

**M11: `payment_requests.attachment_ids` là `uuid[]` array — không phải FK**
- Không có FK vì PostgreSQL không support FK trên array.
- Risk: Attachment bị xoá không notify payment_requests. Orphan file.

### LOW

**L1: Thiếu index trên nhiều FK column**
- Drizzle không tự tạo index cho FK (khác MySQL). Cần kiểm tra migration SQL.
- FK không có index → JOIN chậm khi data lớn.
- Bảng nguy cơ: `order_items.order_id`, `inventory_transactions.product_id`, `lms_attendance.customer_id`.

**L2: `categories.parent_id` — Không có FK self-ref**
- Risk: Category tree có orphan node.

**L3: `dms.territories.parent_id` — Không có FK self-ref**
- Risk: Territory hierarchy không enforce.

**L4: Polymorphic `reference_id` columns (cashbook, inventory_transactions, journal_entries, customer_timeline)**
- Không thể có FK vì polymorphic. Intentional nhưng nên document rõ enum referenceType.
- Risk: referenceType enum không enforce → có thể ghi giá trị lạ.

**L5: `monitoring.n8n_flow_runs` và `media_productions` không có tenant_id FK**
- Risk: Ops table không scoped theo tenant.

**L6: `customers.is_active` dùng `varchar` thay `boolean`**
- `isActive: varchar('is_active', { length: 10 }).default('true')` — type inconsistency với chuẩn boolean.

---

## Section 6: Top 10 Recommend Fix

Ưu tiên theo impact × effort:

### Fix 1 (CRITICAL — 30 phút): Thêm FK `orders.warehouse_id → warehouses.id`

```sql
-- Migration: ALTER TABLE orders ADD CONSTRAINT fk_orders_warehouse
-- FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL;
```
Schema fix:
```typescript
// orders.ts
warehouseId: uuid('warehouse_id').references(() => warehouses.id),
```

### Fix 2 (CRITICAL — 30 phút): Thêm FK `inventory_stock.warehouse_id → warehouses.id`

```typescript
// inventory.ts
warehouseId: uuid('warehouse_id').references(() => warehouses.id),
```

### Fix 3 (CRITICAL — 30 phút): Thêm FK `orders.sales_channel_id → sales_channels.id`

```typescript
// orders.ts
salesChannelId: uuid('sales_channel_id').references(() => salesChannels.id),
```

### Fix 4 (HIGH — 1 giờ): Thêm FK `supplier_debt_transactions.po_id → purchase_orders.id`

```typescript
// supplier-debt-transactions.ts
poId: uuid('po_id').references(() => purchaseOrders.id),
```

### Fix 5 (HIGH — 1 giờ): Thêm FK `customers.group_id → customer_groups.id`

```typescript
// customers.ts
groupId: uuid('group_id').references(() => customerGroups.id),
```

### Fix 6 (HIGH — 2 giờ): Fix `branches.company_id` — thêm FK thật

```typescript
// branches.ts — import companies, thêm FK với onDelete: 'set null'
companyId: uuid('company_id').references(() => companies.id, { onDelete: 'set null' }),
```
Lưu ý: Cần migration backfill thực, không chỉ ALTER.

### Fix 7 (HIGH — 1 giờ): Thêm FK `warehouses.parent_warehouse_id` self-ref

```typescript
// databases.ts (warehouses table)
parentWarehouseId: uuid('parent_warehouse_id').references((): AnyPgColumn => warehouses.id, { onDelete: 'set null' }),
```

### Fix 8 (HIGH — 1 giờ): Thêm FK `boms.parent_bom_id` self-ref

```typescript
// manufacturing.ts
parentBomId: uuid('parent_bom_id').references((): AnyPgColumn => boms.id, { onDelete: 'set null' }),
```

### Fix 9 (MEDIUM — 2 giờ): Set `onDelete: 'set null'` cho mọi audit FK nullable

Áp dụng cho: `created_by`, `approved_by`, `performed_by`, `assigned_to`, `reviewed_by` trên toàn bộ schema.

```typescript
// Pattern thống nhất:
createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
```

### Fix 10 (LOW — 3 giờ): Thêm index cho FK column chính

```sql
-- Ưu tiên cao nhất:
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_tx_product_id ON inventory_transactions(product_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_tx_branch_id ON inventory_transactions(branch_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_lms_attendance_customer ON lms_attendance(customer_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_timeline_customer ON customer_timeline(customer_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_payment_tx_order_id ON payment_transactions(order_id);
```

---

## Appendix: Danh sách cột soft-reference intentional (không cần fix FK)

Các cột dùng polymorphic pattern hoặc đã có comment giải thích — intentional không phải bug:

| Table.column | Lý do soft |
|---|---|
| cashbook_entries.reference_id | Polymorphic: order/purchase/payroll/... |
| inventory_transactions.reference_id | Polymorphic: order/mo/transfer/... |
| journal_entries.source_id | Polymorphic: order/invoice/payroll/... |
| customer_timeline.reference_id | Polymorphic: order/complaint/... |
| approval_instances.entity_id | Polymorphic: leave_request/payment_request/... |
| bom_daily_records.mo_id | Comment: "FK → manufacturing_orders (soft)" |
| boms.lesson_id | Cross-module soft ref LMS↔MFG (circular) |
| hr_tasks.related_id | Polymorphic HR |
| hr_rewards.related_id | Polymorphic |
| media_assets.related_id | Polymorphic |
| sops.video_media_id | Nên nâng thành hard FK nhưng cần media_assets migration |

---

*[WORKER-SONNET] [DONE] [ID: AUDIT-DB-FK-CROSS-MODULE-20260504]*
