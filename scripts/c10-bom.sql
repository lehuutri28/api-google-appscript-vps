-- C10 BOM Import — Wave 3
-- Generated: 2026-04-27T16:51:04.811291
-- BOMs: 84
-- BOM Items: 560
-- Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f
-- DEDUPE CHECK: enabled (skip if product_id already has BOM)
-- APPLY: psql $DATABASE_URL -f /tmp/c10-bom.sql

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'f6439673-7197-4f25-9b85-2327f3b187b6' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'f6439673-7197-4f25-9b85-2327f3b187b6';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('79df209c-0284-4ac1-8889-1d3798b7c5be', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'f6439673-7197-4f25-9b85-2327f3b187b6', 'BOM Bột Cacao Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025002 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('339fe6a0-ed0d-49c4-9353-2685210f25c8', v_bom_id, '0252fbf4-57c6-4704-a1e7-899e24b25755', 1.000000, 'kg', 'NL21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5367353f-e8f9-4b78-ac69-753d92866c91', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('14076880-88f4-405d-9b15-993061017e59', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5e6caa15-d018-4ad5-ada7-ada5011dc815', v_bom_id, '58e42c08-01d1-4015-9695-fc6402bbcf5f', 1.000000, 'Cái', 'NhanSP4', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'f92db4a0-f9b9-41bf-9eba-e74acb7d9ec0' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'f92db4a0-f9b9-41bf-9eba-e74acb7d9ec0';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('1f67ed9f-6487-4474-b292-dda0da563d93', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'f92db4a0-f9b9-41bf-9eba-e74acb7d9ec0', 'BOM Bột Cake Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025003 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('224249a9-b7d4-4822-b055-426bd18acf73', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.300000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ab8e185c-0004-4767-a62b-779b2d1db28c', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.300000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('29535090-7036-4ddf-8783-d2f5f2966656', v_bom_id, '1960ecee-982d-4d7f-95b2-e8b5a5cd1fb0', 0.040000, 'kg', 'NL23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2a56747a-716e-4e51-b3ff-d90e90a2fa55', v_bom_id, '0d9c7afb-b91f-4950-b7fa-e23dcf291550', 0.100000, 'kg', 'NL25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('114f4e73-ef6b-45ae-b343-616a6530930e', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5937d8b6-6b37-4aa3-9eba-7924b28dd45b', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5e500eb6-a493-4b34-a23b-162dc122270d', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2fc78f33-75ef-48e5-ad70-a92033741beb', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.300000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e8531095-e85c-4dc2-8f78-aaf14da2ff16', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.300000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b880fb9e-4aee-42a0-b1fd-f5e335f192bd', v_bom_id, '8a6a3900-5ddc-4107-8a34-5a4e06b4e2d8', 0.200000, 'kg', 'NL24', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6e3ac774-5292-4dcd-ad9e-e3adee2f8c66', v_bom_id, '1960ecee-982d-4d7f-95b2-e8b5a5cd1fb0', 0.040000, 'kg', 'NL23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d0c68901-a232-4685-9da6-be1032c0a742', v_bom_id, '0d9c7afb-b91f-4950-b7fa-e23dcf291550', 0.100000, 'kg', 'NL25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1da924d5-05cc-4126-936b-f579254c1d41', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c0b30c1c-3fba-4934-9d38-2aca25db77a8', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0369d719-e05b-4e79-b67a-f33f12365dca', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '514cb5fd-fccf-46d2-9058-217c75d8663a' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '514cb5fd-fccf-46d2-9058-217c75d8663a';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('64d109db-02c6-4153-bfd5-24b9b3f63f0e', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '514cb5fd-fccf-46d2-9058-217c75d8663a', 'BOM Bột Genmaicha Royal''s 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025292 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('85c8e107-96b2-44f4-8d34-d03f1842eaa9', v_bom_id, '73d00a15-7731-4681-b602-d854131f6959', 0.500000, 'kg', 'NL117', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d5e73b7a-18f0-42f3-affb-0ef39498e5d5', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ccaa16d8-c8b8-4437-a992-5f8ed7472594', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('00e81fad-ba07-4a17-ad54-4aa677060d44', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'e2c49175-c218-450f-9023-45c27fef51e3' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'e2c49175-c218-450f-9023-45c27fef51e3';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('c4031d52-389a-449b-8517-f55271678c94', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'e2c49175-c218-450f-9023-45c27fef51e3', 'BOM Bột Kem Phômai Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025006 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5bb88bb0-47f0-4dbd-8227-9b89c1a951d9', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.590000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d91fbf39-8804-49b1-a8cb-1fc0c9264510', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.070000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3d24f9be-726c-4014-90d6-d2d327f742d0', v_bom_id, '1c9f70e0-f890-412f-9c35-11cd5af2252c', 0.016000, 'kg', 'NL185', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('821dc31d-3ae1-4208-adf5-55c457437eff', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.088000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d236d3f8-d3d7-4379-8a09-f7dd3c776533', v_bom_id, 'e60b9299-f27a-4ae4-80fc-da30528de0d9', 0.014700, 'kg', 'NL186', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('abab0fef-3d1f-4a80-a646-78ab9bb3107c', v_bom_id, '1960ecee-982d-4d7f-95b2-e8b5a5cd1fb0', 0.004000, 'kg', 'NL23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c05f4222-5164-4209-884e-195416458932', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d98658db-c962-4929-b581-32645fe0ed3f', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('60b2a1f7-8ddc-4820-a7bc-3c91f86bbd1d', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '5dabff3e-0dcd-4305-9115-349650d96c7c' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '5dabff3e-0dcd-4305-9115-349650d96c7c';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('a989028b-9597-4d9e-a311-bd657133153e', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '5dabff3e-0dcd-4305-9115-349650d96c7c', 'BOM Bột Kem Sữa Chua Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025298 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('49d627d5-99a5-4505-96a0-7151d0b39749', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.470000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cb077273-c20e-4115-ae1e-e3f112aa1ae0', v_bom_id, '9a6e4fa4-0ac6-440c-8773-9173569c079c', 0.030000, 'kg', 'NL31', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6affb51c-657e-4a30-8216-db3b1ced4368', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.030000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('20b09d85-6868-4f90-b470-39cbb52f804d', v_bom_id, '0d9c7afb-b91f-4950-b7fa-e23dcf291550', 0.470000, 'kg', 'NL25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1ff639fc-2af6-4a91-8430-ea7f26fd7ab6', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2d16af4b-8c59-49e3-aaf4-02ed85c83ff3', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6abde59c-4130-4dbf-93cc-c810f67259b3', v_bom_id, '2dae5f0e-0347-408e-a38f-c855f37962a7', 1.000000, 'Cái', 'NhanSP5', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '0456dac5-b6ab-4230-a4e7-87040de8f396' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '0456dac5-b6ab-4230-a4e7-87040de8f396';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('d862e49b-5cca-466f-9198-77a03ba84dc1', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '0456dac5-b6ab-4230-a4e7-87040de8f396', 'BOM Bột Làm Bánh Hongkong Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025009 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('72c5d76b-4e94-4952-bc14-616510a0d209', v_bom_id, '0e110574-f6dd-4d4c-afc7-b3f611c6c3c1', 0.900000, 'kg', 'NL75', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f9ad88bf-fcfe-40a8-8209-eb0af1fd3fe2', v_bom_id, 'd03d3804-5d3e-46c2-9bf4-a7b548df1ae3', 0.080000, 'kg', 'NL26', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('08bfb7a2-2e65-4ed4-a83e-934d450d28e8', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.030000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('43399bc8-37a0-488e-9ae0-5e4958bf7730', v_bom_id, '1960ecee-982d-4d7f-95b2-e8b5a5cd1fb0', 0.010000, 'kg', 'NL23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5704cb65-8bdb-4bea-9859-9c679be3d285', v_bom_id, 'f0525d7c-1585-45c6-ba5c-d6e99ff68734', 15.000000, 'g', 'NL73', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a38b7496-a35d-4c6e-9851-a9d53ae2067f', v_bom_id, 'c2706d7a-f1b9-4d54-937d-05708dfe2c37', 12.500000, 'g', 'NL74', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('14ef4524-0f15-488f-a8c1-608b58925f65', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3a189a9a-1658-4b3a-a16a-5192572a2c74', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3cfeb1bf-0b0c-44d0-8e95-030151cbbb07', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '8a4902b2-cd35-441c-ac07-91c488a3220b' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '8a4902b2-cd35-441c-ac07-91c488a3220b';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('346c6b45-e624-43b9-804f-2a52405cfa52', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '8a4902b2-cd35-441c-ac07-91c488a3220b', 'BOM Bột Làm Kem Bingsu Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025010 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a8f7e69b-dbbe-4b0d-a89c-97e48cc4d88c', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 1.000000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('52f0f58e-68f1-4458-8658-71d7f9484dad', v_bom_id, '9c7fe147-5e52-4afd-ab95-93b564ddac3c', 0.012600, 'g', 'NL60', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f2a0cd63-1959-47e1-ac2f-6ca0e5089b71', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9291f774-c9f5-4e10-9144-5bda7c954b95', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5bd9d176-9a62-4b7d-ae36-86845bf0f548', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'b369cec1-1463-4997-8842-37f7b84a46ac' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'b369cec1-1463-4997-8842-37f7b84a46ac';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('a8580a0f-af36-4371-970c-5276a6238b1f', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'b369cec1-1463-4997-8842-37f7b84a46ac', 'BOM Bột Làm Kem Tươi Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025011 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('99f1dc6a-df77-412b-a043-199b5c761eca', v_bom_id, '9a6e4fa4-0ac6-440c-8773-9173569c079c', 0.080000, 'kg', 'NL31', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a9b89392-0ada-4ce6-a322-ddd15eca1d64', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.080000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9aaf276f-4e12-4447-9c4f-27cf64cdef10', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f6fb5978-6444-48c2-9af3-b15b77602556', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7be3b570-423f-400a-9e2a-a34efd954e0b', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '51c8ab43-1b83-4f15-ab5d-8357cc2a7f25' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '51c8ab43-1b83-4f15-ab5d-8357cc2a7f25';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('4f0f32d0-4dd9-42b6-8b4e-fa34a700de51', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '51c8ab43-1b83-4f15-ab5d-8357cc2a7f25', 'BOM Bột Làm Kem Viên Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025012 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8fa020c9-af07-46b4-8250-6dfe30a6bf56', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.450000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('55b899a8-9785-41dc-b1d6-36f027bf97cb', v_bom_id, '9a6e4fa4-0ac6-440c-8773-9173569c079c', 0.050000, 'kg', 'NL31', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b6ac6672-152e-4768-9033-b18ff43e0a28', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.050000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ce07dbb0-460f-4635-888b-cc0c5da78cd0', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9ae55ddc-6c52-4a7f-8870-422476025e2c', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f6e6fc1d-0fd3-4f50-8bbe-f44f835c8530', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'e8349a4f-de46-497c-bbb5-7ab160cddaca' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'e8349a4f-de46-497c-bbb5-7ab160cddaca';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('24dc6da3-9cff-443e-8a88-45b6ea2343ed', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'e8349a4f-de46-497c-bbb5-7ab160cddaca', 'BOM Bột Làm Trân Châu Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025293 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6407440a-0ec2-4a88-88ce-487247dd7da3', v_bom_id, 'd03d3804-5d3e-46c2-9bf4-a7b548df1ae3', 0.520000, 'kg', 'NL26', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1e60bcc0-fb05-4519-a941-351aa301ce7d', v_bom_id, 'b4064015-e894-40b2-88a8-0c735d898d56', 0.480000, 'kg', 'NL28', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ebbee775-bf47-4d12-bdb0-c97bf71264fc', v_bom_id, '7b5a980e-7707-4050-97b4-74902c993e53', 0.960000, 'g', 'NL35', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e669a76a-c5a0-4384-a29e-73e60a7f5ef1', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('74bc36c3-a7a5-477a-bafa-73c40092edd6', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8f090c8f-e994-439d-9e23-6aa5209545bd', v_bom_id, '53c003fa-11d6-46df-a023-cb1653bc8f05', 1.000000, 'Cái', 'NhanSP2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'e885e690-6f68-4ca7-a7e7-b81c49b4ffa4' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'e885e690-6f68-4ca7-a7e7-b81c49b4ffa4';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('59b03520-fd56-4f1b-bc21-0890f18371e0', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'e885e690-6f68-4ca7-a7e7-b81c49b4ffa4', 'BOM Bột Sữa Khoai Môn Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025460 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a9518cbc-f2a0-4c88-b648-b2d9f9f04b1c', v_bom_id, 'c9254c5c-0e69-4ed6-a919-bd30a2faac07', 0.730000, 'kg', 'NL107', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cb8ace4c-a7d8-4127-a42e-5fdf92c3b15e', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.130000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0de069d8-2650-44e3-8971-659a7696e8bb', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.110000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a080d0d7-aae2-427b-804b-90c7094a51a6', v_bom_id, 'd40a5221-7f4a-47e0-9951-c5cdb037aeef', 17.000000, 'g', 'NL111', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0a0e53ef-5245-4770-8550-d52c0cb98f43', v_bom_id, '1a180cbf-41ab-45f3-bc30-7a07a6b2e4d5', 0.050000, 'g', 'NL130', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('56053c23-f275-4ba3-9364-823e03b6125f', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2e0fe3c3-945b-4c68-a9f9-2e0ddd51514a', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a7d5c590-fa70-495d-adb3-336f9fc7d413', v_bom_id, 'f5b14e36-ae60-45c4-b46b-fb8eae306819', 1.000000, 'Cái', 'NhanSP1', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'ccb82e2b-77c2-4e81-9b2d-fd1b26d41786' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'ccb82e2b-77c2-4e81-9b2d-fd1b26d41786';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('c4a344f4-2b0d-4cda-bdc8-7bae6e510891', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'ccb82e2b-77c2-4e81-9b2d-fd1b26d41786', 'BOM Bột Sương Sáo Royal''s 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025590 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f29a80e3-9708-4b2a-8603-41568bbc4a29', v_bom_id, '16a9e90d-2c0e-424f-a11d-a86989e1b13c', 0.500000, 'kg', 'NL135', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a3fc8223-bbe2-4aae-abac-482f6c35ce7d', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6c8f0e91-55ff-431a-93c8-07ac52f9a040', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5cf2e2c8-27f3-475c-a44f-26296d606682', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '26c69aac-be29-43a6-ab9b-8ff7d40c3136' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '26c69aac-be29-43a6-ab9b-8ff7d40c3136';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('bf75ced7-6cdf-4fa3-ac76-2a6a6a2ad20c', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '26c69aac-be29-43a6-ab9b-8ff7d40c3136', 'BOM Bột Làm Kem Brulee Chocolate Royal''s 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025453 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('17c170d2-d729-4159-8255-c7ac342102ad', v_bom_id, '4a615f49-2c84-4f94-b29a-5ef25fda5427', 0.210000, 'kg', 'NL177', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8aa36838-6b3a-450b-8a40-229bc0dceadf', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.030000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bc0ff530-f949-4acf-a12d-1b1f8545fd89', v_bom_id, '0252fbf4-57c6-4704-a1e7-899e24b25755', 0.160000, 'kg', 'NL21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3031e222-b894-478e-8189-8afff372ab06', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.150000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('227a427a-362b-42d8-a986-e5b4ec70a2ac', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cac85d2a-ebe9-48cc-9a7a-7fb2c7e9bc69', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2aaf2918-0ac9-4026-b2d8-246802ffb050', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '23702d72-08f8-4f2a-9e79-99170ff85844' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '23702d72-08f8-4f2a-9e79-99170ff85844';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('4aaa6e6e-0d24-4244-9862-f5ef0ac035fb', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '23702d72-08f8-4f2a-9e79-99170ff85844', 'BOM Bột Làm Kem Brulee Matcha Royal''s 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025446 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4ee95377-5b24-4257-aa4d-cb04b5cf72ac', v_bom_id, '4a615f49-2c84-4f94-b29a-5ef25fda5427', 0.170000, 'kg', 'NL177', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a6b8c442-99b8-4260-af4f-4bb8561803ad', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.170000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3ad1a78d-31f4-4240-8b7b-d0f86c05622e', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.056000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('72c04c32-ff51-4fd7-9fc5-39286b073933', v_bom_id, 'ee5cabe6-95cc-46fd-8276-d75011e4536e', 66.670000, 'g', 'NL103', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5ecc6114-dee6-428a-890a-8ff324b27bea', v_bom_id, '8aba0ce1-c623-4f80-a8ec-731d6f6c9f30', 16.670000, 'g', 'NL112', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4565efdd-df23-4efe-99e7-6e85a2412c2a', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5b5dddca-4503-49c0-9ba4-1f014528cb5b', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('790e3ca8-44c5-4a86-a507-6bdaca19de4a', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '374578fa-105b-4eae-9aa0-f17926bbcd66' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '374578fa-105b-4eae-9aa0-f17926bbcd66';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('e145be34-af51-4bab-af8f-213a27c652bb', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '374578fa-105b-4eae-9aa0-f17926bbcd66', 'BOM Bột Làm Kem Brulee Taro Royal''s 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025454 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('48b51396-2231-4611-bfc5-092bfb68aaa8', v_bom_id, 'c9254c5c-0e69-4ed6-a919-bd30a2faac07', 0.130000, 'kg', 'NL107', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('811f39bf-349d-4e45-bf1e-3c0fe82362a3', v_bom_id, '45e485e2-8385-4cbc-bcd4-74cafdf1d684', 0.130000, 'kg', 'NL84', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('418ccdf2-b9de-47a4-a94e-1ed0771fadb9', v_bom_id, '4a615f49-2c84-4f94-b29a-5ef25fda5427', 0.100000, 'kg', 'NL177', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c0f18c0d-a392-4500-86bb-208c9deeaa57', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.130000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0b32ad28-fd2a-457d-93f5-6e3f40d0ab9d', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.020000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3badbdfb-4a99-436c-a3b8-904222f21456', v_bom_id, 'd40a5221-7f4a-47e0-9951-c5cdb037aeef', 2.685000, 'g', 'NL111', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e9729b45-b968-45e2-aea0-a311f3ee92ee', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('191e6362-067d-41b6-b0f0-a9d344d79924', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('646e683f-890c-4eef-a324-0330d4d191d4', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '4c431fce-0489-4845-982d-91adbc19e9a5' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '4c431fce-0489-4845-982d-91adbc19e9a5';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('6c74c8f5-89b2-4bb2-9440-a1cd517d6626', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '4c431fce-0489-4845-982d-91adbc19e9a5', 'BOM Cà Phê Hạt Cao Cấp Cân Bằng Cafehè 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025358 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('58cc0a1e-8cea-4b9c-bc1d-09da15c2fc3a', v_bom_id, 'f7453463-b019-428b-977f-5e13d1068833', 0.600000, 'kg', 'NL125', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cb94dc5d-0cab-4266-958a-41286c1ffdf7', v_bom_id, 'a3967f2f-32f0-4fa1-a9c3-3675558639c6', 0.400000, 'kg', 'NL119', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0f558cb6-132b-4e54-a74a-de8699082315', v_bom_id, '7ff42774-7db6-42f5-8058-2405a1a5133c', 1.000000, 'Cái', 'BBT22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('201456b3-9d70-4e63-b2c3-ff5095a00104', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '616b1efb-7158-425a-83c6-ddd4f1882e46' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '616b1efb-7158-425a-83c6-ddd4f1882e46';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('d69ba618-d7c9-43d4-9286-9ffc941f4bd8', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '616b1efb-7158-425a-83c6-ddd4f1882e46', 'BOM Cà Phê Hạt Thượng Hạng Cafehè 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025356 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e4d7ad1b-d2d3-4496-9f73-d4484a8744f5', v_bom_id, '952d43db-970b-4eba-821a-7ad432e42144', 1.000000, 'kg', 'NL56', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('daa1bd5e-b439-4171-aa69-06213fbe65b6', v_bom_id, '7ff42774-7db6-42f5-8058-2405a1a5133c', 1.000000, 'Cái', 'BBT22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9647d1b6-3e77-412d-93b1-dc8aef2452b1', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'a670df25-59d8-4296-9b9c-6e0c6000930d' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'a670df25-59d8-4296-9b9c-6e0c6000930d';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('66130ccb-1b91-4047-899d-25fbd5ce02a5', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'a670df25-59d8-4296-9b9c-6e0c6000930d', 'BOM Cà Phê Hạt Truyền Thống Loại 1 Cafehè 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025355 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4aac9595-a2a7-48fe-9acd-bef609e033be', v_bom_id, '141544cf-ae0b-4cba-a39a-c824ded89ad1', 1.000000, 'kg', 'NL59', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7d8bede8-8329-4a9d-a7e8-11d4532e66d8', v_bom_id, '7ff42774-7db6-42f5-8058-2405a1a5133c', 1.000000, 'Cái', 'BBT22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c6e9e64f-6360-419d-ad40-a56784d49a59', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'd9984d40-f02d-4c08-92fa-eabf91947fef' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'd9984d40-f02d-4c08-92fa-eabf91947fef';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('f7eb8990-4f77-4cf3-8f32-f312819397c0', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'd9984d40-f02d-4c08-92fa-eabf91947fef', 'BOM Cà Phê Pha Phin Số 9 Cafehè 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025071 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('335d76be-2b34-4eff-93d9-447abe51d4c2', v_bom_id, 'ae6f9f51-d5a7-4599-ac98-53de153afac0', 0.380000, 'kg', 'NL91', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('56664a4e-f465-48dc-994a-4953bc85d2fc', v_bom_id, 'a3967f2f-32f0-4fa1-a9c3-3675558639c6', 0.130000, 'kg', 'NL119', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a67df821-715d-4071-b41e-bdcc1ff593b4', v_bom_id, 'fe266c25-bc2f-4305-be00-5779d82f13b8', 1.000000, 'Cái', 'BBT8', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('850e241d-76a2-4cc5-8b55-dfbe54d363c7', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '185ee3e9-e87d-462f-ac45-35440f23127a' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '185ee3e9-e87d-462f-ac45-35440f23127a';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('29ee717e-752c-4c75-9451-29f70b07d5b0', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '185ee3e9-e87d-462f-ac45-35440f23127a', 'BOM Lúa Mạch Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025037 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('538f069a-d929-4a7c-9cb4-e2480d77ca68', v_bom_id, 'd93d8508-a80a-47d0-8807-a920710f5512', 1.000000, 'kg', 'NL62', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1cd00a63-d695-4351-b2aa-c6d8217b8534', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('785ed09d-2881-4db9-a2f1-6a6ab1f5f9f8', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.100000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('891d5175-7421-4ed8-820f-e6aa26982292', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e0918732-2a66-4533-bb02-157313356d4b', v_bom_id, 'd93d8508-a80a-47d0-8807-a920710f5512', 0.500000, 'kg', 'NL62', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('41b9e195-b429-4072-bebc-da8fd5e172b4', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('28e5889a-4463-4ad1-aab3-37a16309b446', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.100000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7c1ba1ce-94e6-4d16-a8fa-e2d2dc81203f', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'de813314-cbdc-43cd-affe-815bb7efbe63' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'de813314-cbdc-43cd-affe-815bb7efbe63';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('9249960a-3980-471c-9611-03b0c81cf547', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'de813314-cbdc-43cd-affe-815bb7efbe63', 'BOM Trà Quế Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025626 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e1335a6c-116f-465c-a04f-82f50a49b05b', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.000600, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('53f121c2-4b2d-4f14-a9d8-d3f86a03405e', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.200000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('39b2707d-a82c-4c1b-b6ad-57a78e0b1fad', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.000134, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a6bd6b70-5e24-4b57-8f98-7ab663a24826', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.200000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3c714f23-7e56-4294-90c2-ecee3c1bec4c', v_bom_id, '9f2a4f17-143f-486c-8591-2e5492857c3f', 0.100000, 'kg', 'NL159', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cba24d80-b28c-4d85-a4f6-3103235366c2', v_bom_id, 'a6453bac-e261-4765-a317-347a364de7af', 1.000000, 'Cái', 'BBT12', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b44a7faa-cf48-467a-83b9-955630f804c5', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'cd84361c-fcb2-4ff2-9f7b-350b8ae48218' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'cd84361c-fcb2-4ff2-9f7b-350b8ae48218';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('3d18b586-06c9-4ace-a418-05696f7dba06', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'cd84361c-fcb2-4ff2-9f7b-350b8ae48218', 'BOM Đường Nâu Mật Mía Todeli 2.5kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025063 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9717a7a3-f85a-473b-9352-5f4ff3931732', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.640000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e7f83e26-93f7-4f9d-93ac-565e6db89722', v_bom_id, '4a805904-49c0-43e9-94e7-cdc78a788750', 1.170000, 'kg', 'NL11', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('52f2887d-ed3c-45c5-af9f-b3f7b2dfa96a', v_bom_id, '5b3d3161-2c45-417f-9fe1-fb50e1053764', 0.125000, 'kg', 'NL193', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c56ba4d3-5b22-4a31-bda8-c556823f03f3', v_bom_id, 'ea5be24e-535a-4cbc-9898-420e8a3ff27c', 0.030000, 'kg', 'NL33', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ccfa8981-464f-42ab-ba1e-ca48aef9c23c', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.001000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('32ff0d2d-8ae3-4d0c-9c4f-52f0b504a713', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.000300, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fa11cdbf-5d6e-40cc-a69b-133c29aa77b6', v_bom_id, '99ea2762-c79b-47a9-88a3-7864d5fe62b0', 1.000000, 'Cái', 'BBT19', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('60f9099d-d6af-4806-b266-68910272d2ba', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.083000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e0ea4ca8-7108-4a61-90e4-8644c4b2973a', v_bom_id, 'fa84b84d-257b-439e-9c0f-81909f1d162e', 1.000000, 'Cái', 'NhanSP10', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'a3ea6e4a-66ec-4b70-a6a2-b2cd27572a03' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'a3ea6e4a-66ec-4b70-a6a2-b2cd27572a03';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('6b5b29c5-6192-4295-9685-ed45e198283e', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'a3ea6e4a-66ec-4b70-a6a2-b2cd27572a03', 'BOM Hoa Atiso Đỏ 500g Wecha 500g', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025615 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ae86e9d6-95e3-443a-95bc-c8046063cba2', v_bom_id, 'a87e7904-ac6c-4807-86e5-8586d68e6666', 0.500000, 'kg', 'NL49', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d1476529-6b15-4109-b70b-5f6ba2801071', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7ebe5383-6267-44a2-9a41-2fd1be2713c1', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f8dbb14d-c99e-4ce8-a0fa-43dd958048c6', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '24d7784a-2d6b-407c-9099-f4e935668082' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '24d7784a-2d6b-407c-9099-f4e935668082';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('1f5bd469-43ca-4701-b3b6-04563173108c', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '24d7784a-2d6b-407c-9099-f4e935668082', 'BOM Hoa Đậu Biếc Wecha 100g', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025034 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('39b4fcc5-7997-44a5-a5a2-7ce180143334', v_bom_id, 'fbde3853-754d-4ff4-b485-50211bef34e9', 0.100000, 'kg', 'NL39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1ea0d266-124a-4847-ad50-f21ba6251ced', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7053f9dd-9af1-498b-b971-54ca7042fdd8', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('36898c17-ed28-4cda-ad87-a06d4de2ca47', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '13f8ea35-b668-4600-a124-0cca379c0e7e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '13f8ea35-b668-4600-a124-0cca379c0e7e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('ae0edab7-6e83-425a-aaf2-badf38bbc0a2', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '13f8ea35-b668-4600-a124-0cca379c0e7e', 'BOM EOM Hồng Trà Anh Minh 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — HTAM — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2f715dd4-8efc-4d68-81c5-890d87ac056e', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.420000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('89cc428a-d565-4a46-aa12-deacb2c2d8e3', v_bom_id, '2b514935-b65a-4dd1-9e9a-0824e30bdc8d', 0.170000, 'kg', 'NL5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('65700a52-4ff6-4d15-8831-e4cf0f371e7c', v_bom_id, 'e4818bee-2243-488e-af72-c128f77dc5b9', 0.170000, 'kg', 'NL77', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('34682491-d3e6-4430-9aea-33a423540109', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.170000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e7e7a111-78fe-4c75-b508-1a2b3ca70327', v_bom_id, 'ae6f9f51-d5a7-4599-ac98-53de153afac0', 0.060000, 'kg', 'NL91', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fc7b4f1e-21b4-4071-822a-0b55979b4efd', v_bom_id, 'a3967f2f-32f0-4fa1-a9c3-3675558639c6', 0.020000, 'kg', 'NL119', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e1e35e75-bef2-4f68-9950-b57e0a03afbb', v_bom_id, '75f17e11-32a2-4f4c-b976-0350f0797c0c', 1.000000, 'Cái', 'BBT17', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c8eec468-8f47-4b6d-9e1c-c1c1d2615374', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '386b2b22-9965-48ca-bc79-0e2ea802ce35' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '386b2b22-9965-48ca-bc79-0e2ea802ce35';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('b944859f-e4fe-4263-a384-d2adf0582074', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '386b2b22-9965-48ca-bc79-0e2ea802ce35', 'BOM Hồng Trà Bá Tước Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025035 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8895fc5d-81ac-40ef-b0dd-f2d7b0df5f79', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.480000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9eef9fd7-84fa-4293-adbd-d7b1d047a84a', v_bom_id, 'feabe55a-86d0-4a8c-8c13-a40d1a1157a8', 0.280000, 'kg', 'NL180', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a2c9439f-e001-41e3-9553-5fd7f558a235', v_bom_id, '1695b66f-2041-416d-81af-086e0bd5e4b3', 0.240000, 'kg', 'NL63', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e35bd48f-41ab-48a7-9ce9-ead2788f3ba9', v_bom_id, '10ac9171-7bbc-4549-b5fd-5013b321387e', 0.002500, 'kg', 'NL66', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('20fcf948-3dda-4a85-9087-4599877c75c9', v_bom_id, '75f17e11-32a2-4f4c-b976-0350f0797c0c', 1.000000, 'Cái', 'BBT17', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5df86584-44ad-422c-8e1e-43df82190c36', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '71e8851d-4e70-4e83-aa9b-160acc5ca232' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '71e8851d-4e70-4e83-aa9b-160acc5ca232';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('d264fc95-6865-467b-9559-28f5e596f293', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '71e8851d-4e70-4e83-aa9b-160acc5ca232', 'BOM EOM Hồng Trà Quán Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP0016 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f7806b55-5f7a-47de-a6e4-f67abdea814f', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.560000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9f817c5b-8712-4459-ae09-0b668696b6bf', v_bom_id, '10ac9171-7bbc-4549-b5fd-5013b321387e', 0.001400, 'kg', 'NL66', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('50faaae9-c789-494e-b42a-b0cb98e4d7ca', v_bom_id, 'e4818bee-2243-488e-af72-c128f77dc5b9', 0.160000, 'kg', 'NL77', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2744ecc0-a232-41c8-9fa8-61355a518ce7', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.160000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b4f87a1f-2a96-4fa0-8821-5c182afc9480', v_bom_id, 'b4a3bc34-aff9-43f2-91c6-9f4445c4e5d0', 0.120000, 'kg', 'NL136', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('aa2c51da-f818-494b-9c86-31cb0c0df3df', v_bom_id, '75f17e11-32a2-4f4c-b976-0350f0797c0c', 1.000000, 'Cái', 'BBT17', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f4cc17c2-f50d-4fc4-9088-38e909ae3371', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('485f763a-6593-4014-b7f5-ffd77b7e81f8', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.560000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f62e344c-ced9-4146-96e1-42cbd485ec74', v_bom_id, 'e4818bee-2243-488e-af72-c128f77dc5b9', 0.160000, 'kg', 'NL77', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fc551fc9-1a3b-4d22-acc9-fe1a710e673b', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.160000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cbd8b005-3542-43a1-a2b1-56e244a59b20', v_bom_id, 'b4a3bc34-aff9-43f2-91c6-9f4445c4e5d0', 0.120000, 'kg', 'NL136', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5bbb5198-514e-450b-ac71-518540c11a0f', v_bom_id, '75f17e11-32a2-4f4c-b976-0350f0797c0c', 1.000000, 'Cái', 'BBT17', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e45a3b0b-683b-44df-9e63-835649f53dde', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '7ba7c671-7fe0-410a-bc6a-2a006a437033' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '7ba7c671-7fe0-410a-bc6a-2a006a437033';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('b8f20853-9c3e-4308-a113-c5148af87f6d', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '7ba7c671-7fe0-410a-bc6a-2a006a437033', 'BOM Trà Sả Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025624 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5dc66e42-d5f7-47bd-892f-a4e76642e5cc', v_bom_id, '4a890c4f-ad71-4b4d-ad65-9884f088cfb9', 0.001900, 'kg', 'NL151', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6b1168be-421d-40b1-bfb5-fb36e20a2d1a', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.000600, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c2de7184-1500-4229-afb7-ebc4a7a9aced', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.200000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('23fc5f71-922c-4a94-8c00-34de8b328263', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.000134, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('72f2a4f5-015b-44f2-b1cd-cb65c7694e6a', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.200000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e898dda5-17a7-4a49-ac6f-85f9d7bbabfc', v_bom_id, 'c7da8727-cb10-4bc2-9049-b9a1f326a0c4', 0.100000, 'kg', 'NL160', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('83dda921-95ca-42e2-b327-4df990aea423', v_bom_id, 'a6453bac-e261-4765-a317-347a364de7af', 1.000000, 'Cái', 'BBT12', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9e10e1be-ce47-4bee-b92a-2bb29088d020', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '85e2f49b-9452-4539-b87f-0ebdce7d79ca' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '85e2f49b-9452-4539-b87f-0ebdce7d79ca';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('158e859d-6ec1-4702-a956-93eb5624b360', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '85e2f49b-9452-4539-b87f-0ebdce7d79ca', 'BOM Lục Trà Hoa Nhài Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025038 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c42a381b-dd03-4733-adf0-1dfc695ca81c', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.001000, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3de8dd48-6270-4687-84ff-479f5bab14ee', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 1.000000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('206fb895-edaa-4d40-ba44-b4a7be56e518', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.000670, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8c645fd7-a249-49aa-997a-ab8f308e934a', v_bom_id, '59763527-522a-4aad-82c5-312a4214b3e4', 1.000000, 'Cái', 'BBT18', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f1be2886-6762-4582-ab3a-4ab4a1bdb6f8', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '5b6be7cf-73b3-4b87-9eb0-d2954bf8a8df' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '5b6be7cf-73b3-4b87-9eb0-d2954bf8a8df';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('c8140230-4cb1-45ec-a1bf-b8db07e19c8d', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '5b6be7cf-73b3-4b87-9eb0-d2954bf8a8df', 'BOM Nụ Cúc Wecha 100g', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025221 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ea994372-c655-4b26-80fd-77036e0b1743', v_bom_id, 'f8ee206d-619e-4924-9209-8d3badd1de4f', 0.100000, 'kg', 'NL58', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('25e81e61-697a-4fed-b09b-5769e78afbd7', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1436a02e-f45b-4750-adba-7f1371490e94', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a791eca5-cca2-401f-b0a5-93578f4dfefc', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '1da6f0c8-f0af-4860-8dfb-1348e6885551' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '1da6f0c8-f0af-4860-8dfb-1348e6885551';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('cdd28367-faf5-4034-9d7d-e9540d4e8d0c', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '1da6f0c8-f0af-4860-8dfb-1348e6885551', 'BOM Olong Hoa Hồng Túi Lọc Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP6970896500110 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a5c7a4a0-07fc-493d-9ae9-7f4762f72dc0', v_bom_id, 'b6bfdb8b-260c-4bc4-b6df-2408b97b1bf1', 0.000970, 'ml', 'NL72', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('58db9455-8076-4ba8-9c4d-87cbf9b137ad', v_bom_id, '0aed4803-b9d4-4764-8933-b052cc01f0b3', 0.480000, 'kg', 'NL6', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('672c6c39-c01b-43af-a18c-a2f688299a65', v_bom_id, '8dbfbc8b-75e1-422d-beb1-0d4550cd752f', 0.016130, 'g', 'NL71', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('943e8ec0-0e01-450b-ae73-1be62ff7af7c', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('06a84a70-db1a-4ab3-9ae4-7227b4e53972', v_bom_id, '11a6ff70-305b-4840-b8ab-1c59b98630b1', 60.000000, 'Cái', 'BBT23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6b0cea89-0f89-42cb-9f31-e4e4cbb1ba2e', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1ea70cda-c3fc-4218-a3a4-7e91df3ed920', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '1de30cdf-09e2-4fba-9a9a-ec0e19db930f' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '1de30cdf-09e2-4fba-9a9a-ec0e19db930f';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('1ad89e67-bb2f-45bd-affa-19b46d81fede', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '1de30cdf-09e2-4fba-9a9a-ec0e19db930f', 'BOM Olong Osmanthus Túi Lọc Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025247 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a3760204-f110-417a-acbb-68af5f7e84b6', v_bom_id, '88aa33d1-9d27-484b-88e7-871d2a441d73', 0.420000, 'kg', 'NL118', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1887387d-b18c-414f-9727-cbb45ed4b6c0', v_bom_id, '4f2edcf1-3dda-4c86-b5ac-d39d2ef00c17', 0.080000, 'kg', 'NL79', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2a0f56dc-55b0-4385-949d-0392bdfa6d48', v_bom_id, '11a6ff70-305b-4840-b8ab-1c59b98630b1', 90.000000, 'Cái', 'BBT23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ddab37bb-640e-4082-bb67-78b1ae348669', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8781bcd9-b427-4b27-b462-624f89a9fc93', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fdec4697-22b0-4b91-8742-248bc44dcafe', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'bbb5ae44-d78e-4f15-8a04-66cda12047de' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'bbb5ae44-d78e-4f15-8a04-66cda12047de';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('9417664c-94bc-457b-a252-6f29cad2566f', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'bbb5ae44-d78e-4f15-8a04-66cda12047de', 'BOM Olong Sakura Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025610 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5f652787-bcee-4202-ba53-eb73ee629034', v_bom_id, '83962930-80f4-4aa6-a49e-2216d296bdb9', 1.000000, 'Cái', 'BBT21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bc576675-2e03-4061-94d9-9aba1727d81c', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7ef0b50e-5615-4993-a922-170c94444ed1', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'a6c93718-ee5b-4175-804b-68246da43ac3' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'a6c93718-ee5b-4175-804b-68246da43ac3';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('89e7c656-9ba1-4b25-b9e7-3870a4fef259', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'a6c93718-ee5b-4175-804b-68246da43ac3', 'BOM Olong Xuân Xanh Túi Lọc Wecha 60g', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025342 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ac10b922-ce20-423a-a789-35dcd1b39edf', v_bom_id, 'dbe986fd-5175-4e7d-9354-5271f1abdd56', 0.060000, 'kg', 'NL83', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2b6a1538-2894-4a06-a5f6-94ba4e2057c9', v_bom_id, '9543a392-6875-4742-be05-270e8aa2026a', 1.000000, 'Cái', 'BBT32', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d1c97c91-0f8e-4a28-b458-cc30e5949589', v_bom_id, '11a6ff70-305b-4840-b8ab-1c59b98630b1', 12.000000, 'Cái', 'BBT23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a735e057-f979-4f83-8864-4e69227a021e', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '4296f15d-b33b-43ea-9422-31294bf7f98f' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '4296f15d-b33b-43ea-9422-31294bf7f98f';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('3bffaad8-7b6a-4e6e-b535-649e5afdd0fd', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '4296f15d-b33b-43ea-9422-31294bf7f98f', 'BOM Olong Xuân Xanh Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025064 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a1ac5a57-3381-43a2-88c8-3318bcadc3c8', v_bom_id, 'dbe986fd-5175-4e7d-9354-5271f1abdd56', 0.500000, 'kg', 'NL83', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a50b822f-fb73-4539-948e-8acd19cf339e', v_bom_id, '048f4db5-988e-4b15-9fbf-d48c1862504d', 1.000000, 'Cái', 'BBT10', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5f029ce3-3abd-4b9f-b8b5-6123fc7857f3', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '11c66238-6e48-4587-a42f-36e40683139e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '11c66238-6e48-4587-a42f-36e40683139e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('5e05a664-7daa-4748-bf97-cb0fab8a46dc', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '11c66238-6e48-4587-a42f-36e40683139e', 'BOM Trà Lá Dứa Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025662 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b2c62f41-6049-4a95-95a3-b9a56975e312', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.001200, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fc220c58-ed86-452a-ad21-afee6b54c25b', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.450000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4c41b1fd-ac72-4897-9b14-521cf0a22a4c', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.000268, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bb6cbd54-0a28-4ed8-b0f3-c9f542fcb6a5', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.450000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ad8af84e-446a-4bcf-ba84-062c46acf526', v_bom_id, 'ea82ce25-2205-4570-a866-a89ae71beef5', 0.100000, 'kg', 'NL158', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('804d43a9-962f-454d-8241-dcc10af12738', v_bom_id, '77fec5e1-2e2d-46c6-af82-b4464c8242d1', 0.003800, 'kg', 'NL150', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3e0a56af-78bd-4854-b5dd-64d017176acf', v_bom_id, 'a6453bac-e261-4765-a317-347a364de7af', 1.000000, 'Cái', 'BBT12', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b3e3366e-8f30-4c79-a345-096e15cfd969', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '2e0b5812-b3bd-452a-8f4d-edaed3393c83' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '2e0b5812-b3bd-452a-8f4d-edaed3393c83';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('6e1876bc-cc6f-461a-b908-8ddf3bd6e0ea', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '2e0b5812-b3bd-452a-8f4d-edaed3393c83', 'BOM Siro Blue Curacao Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025585 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('94f2460d-18e6-49b4-aabb-402cb71855e7', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c70068af-41f7-4ae8-858a-718c98e18a35', v_bom_id, '9cb33a5e-c1c0-4f0a-82a5-fbf04c97ba32', 0.004000, 'kg', 'NL133', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('94cda8e9-fe63-4b29-a426-91c6611a5cfe', v_bom_id, 'cb83bc85-d7a6-4694-adcc-10281cd8540f', 0.001200, 'kg', 'NL134', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bd0413b4-9706-4513-8926-037bc9b04eee', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.475000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0a94749d-4523-4953-8567-dc71076651f0', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.135600, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d0abc7cd-b7b4-4b98-80fe-994b2eadee18', v_bom_id, '15a89e8a-2be5-4845-9be4-454e20b1735d', 0.074600, 'g', 'NL129', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7eab8bf4-0313-4f05-8cd3-77471a005a70', v_bom_id, 'aea49338-6a80-46fd-975b-df16044221d9', 0.000250, 'g', 'NL140', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8a8ac423-6251-43b8-bdfb-8fd5527e74af', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e90cb45e-b0c8-45ae-acb1-7be98e1f8723', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9109bd20-b24b-4ce9-bb29-e52685873f49', v_bom_id, '09ce4661-304e-4aa3-b1cb-36d038ec1a76', 1.000000, 'Cái', 'NhanSP20', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '49182895-8527-4d86-b748-2bc673cdcce6' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '49182895-8527-4d86-b748-2bc673cdcce6';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('fee3f5ba-7c19-4a55-b8ba-3222e9863523', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '49182895-8527-4d86-b748-2bc673cdcce6', 'BOM Siro Cam Safe King 1lít', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025586 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2fd9de91-e8f2-478a-a6a9-fc31a3f64cb1', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.370000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('327485d7-bc78-4cae-b981-1704e048268a', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.012300, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('37412de7-ec9a-4598-9c21-ebba3adc682f', v_bom_id, 'cb83bc85-d7a6-4694-adcc-10281cd8540f', 0.005300, 'kg', 'NL134', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('df5f72ed-1dae-4499-8f97-2d16291c4b04', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.001370, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ce8df2b2-e0ef-4f46-8c27-72c7c7d9334d', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 5.000000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b101cfdc-9989-47b7-bd33-b87a1b3d52d9', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.150000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b7578bef-0905-4039-a5b9-f63fffc09ebf', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.220000, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('75f8fd5c-c68f-468f-bcaa-cf54a175f860', v_bom_id, '3b818af4-9aa0-4bfb-afdc-fe8d580cc005', 0.060000, 'g', 'NL93', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('808c0f6e-7274-4afd-a597-f9ce454a65ac', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2924a42c-b092-47c4-91ae-3339f9b36328', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('db939f71-f474-4219-bcb0-974206109730', v_bom_id, 'fbe3eea1-5aab-4cc7-9509-b804491ceb0b', 1.000000, 'Cái', 'NhanSP22', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '369217c3-3bb0-4487-bbfa-82844cbe53e9' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '369217c3-3bb0-4487-bbfa-82844cbe53e9';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('9b999de9-7a14-4db0-a9e3-b46ca230f953', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '369217c3-3bb0-4487-bbfa-82844cbe53e9', 'BOM Siro Dâu Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025518 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9adbda75-8057-412f-ab78-013e15f90ad8', v_bom_id, '73a7c35c-72fa-4fcb-bb4e-cf9d3966276b', 0.030000, 'lit', 'NL124', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6ef479fa-80eb-4aa3-bf03-0b858ed99760', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.250000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('557e19ee-2df4-48d8-900f-999ff61aecd7', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.020000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f0dbd41d-c440-46df-b3c3-d8431d961df0', v_bom_id, 'd0b0abd3-f6f2-480c-9207-6c704965ac37', 0.010000, 'kg', 'NL113', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9174d5e4-7a96-42a3-8a60-529c86635903', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.002000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('181e4976-64d2-40dc-bd49-fb48e5e01755', v_bom_id, '226fd597-01e4-4b18-8b6d-f9c0dbbeb35e', 0.129000, 'g', 'NL122', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6b9f7210-df5f-4977-9ab6-bcfff858ba96', v_bom_id, '3b818af4-9aa0-4bfb-afdc-fe8d580cc005', 0.041800, 'g', 'NL93', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0710885e-af00-43af-97f0-53e5a7805056', v_bom_id, 'ad1d8d82-0d49-4ca5-8262-b52898f44d88', 0.080000, 'g', 'NL123', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0c803d1a-b2d0-439d-b2eb-55259419ec8b', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.636000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('43f62cb0-0f4f-47c0-9a81-39b67780bdb9', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2e356805-dcb5-4695-9e10-9df87f30ab76', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c57d907b-6b8d-428a-81e7-9ca034f7dfe9', v_bom_id, '2396a034-8264-4d03-bf9d-138ecfc346e9', 1.000000, 'Cái', 'NhanSP13', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '32972098-4643-4549-bcbb-1e89076855bb' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '32972098-4643-4549-bcbb-1e89076855bb';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('b0f4370b-239d-43f2-932f-97cae2b7480f', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '32972098-4643-4549-bcbb-1e89076855bb', 'BOM Siro Dưa Lưới Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025587 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('24a06ff5-0f72-48cd-bf5f-fd3a9306c36d', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.330000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fac964c0-b734-437a-9383-14959ead643f', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.007600, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('13e75877-a748-4ea2-8d1f-2ebaf633df40', v_bom_id, '96266a62-d0e2-4443-8932-30420f430c18', 0.005730, 'kg', 'NL132', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b8dae51a-6e9d-4960-bd04-b9802ffe923a', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.001300, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8345af12-a249-40f5-8541-badeb782cb1d', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.480000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5e6cba1a-cae6-42ab-b969-b4f48399e23a', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.133000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a6e041d2-aaae-4a72-926a-d10004b88022', v_bom_id, 'aea49338-6a80-46fd-975b-df16044221d9', 0.070700, 'g', 'NL140', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('12f5c18d-2701-441f-82aa-84292e628d70', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.052000, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ba021e77-581d-4b3b-86b8-5be84e65d609', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d1b07f51-f1d0-4a18-a555-21b15c8478e0', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d94f14ef-d6ee-4abe-b32f-4525e7b367ae', v_bom_id, '2b314470-eb1c-4fc9-9c7a-f8479887296e', 1.000000, 'Cái', 'NhanSP19', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '2b331251-d2e3-4f65-a616-9a22f1cbd03a' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '2b331251-d2e3-4f65-a616-9a22f1cbd03a';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('5195ce89-3708-49b0-bdb0-ccda59289bee', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '2b331251-d2e3-4f65-a616-9a22f1cbd03a', 'BOM Siro Đào Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025432 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bad96dfd-5d5d-4a1a-a59b-ca2bae57d1e7', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.290000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6a8e0698-1611-41b6-82e9-d10320da981d', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.020000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('836648b0-31fb-496b-9130-b5645a9ec702', v_bom_id, 'd7d44477-2707-4057-adf6-4d358bd7e124', 0.006100, 'kg', 'NL42', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e2a16c51-c130-4545-97f8-a57ce22e9def', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.002000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('40713106-86df-4bb7-94c9-be5d4cb54792', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.463000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('edd9b9c4-e541-4a30-b362-cec494ddb5ad', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.126000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('05a9171d-6e06-47f7-9a61-65bb4db42ce9', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.210000, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a0f603cd-bc35-4518-8274-ce46cf0f2c2a', v_bom_id, '3b818af4-9aa0-4bfb-afdc-fe8d580cc005', 0.024000, 'g', 'NL93', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d270e1ec-5247-4eae-acb9-210776432d51', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('73790877-b425-49b3-bd3c-9f4f6b6d58b8', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fd927825-c96b-4e7a-bb66-b44a46b18833', v_bom_id, '82d4f11a-d8c7-43f2-9a1a-efbee0bd03b4', 1.000000, 'Cái', 'NhanSP12', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '6211ebf8-cc5d-4ec7-85db-39bd4855adc8' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '6211ebf8-cc5d-4ec7-85db-39bd4855adc8';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('628ffa4a-4c11-4474-b389-4f4e6b37ed54', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '6211ebf8-cc5d-4ec7-85db-39bd4855adc8', 'BOM Siro Mãng Cầu Safe King 1lít', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025618 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4671e849-1b82-4209-891e-a6a4bbc49c4f', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.210000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ffc6a964-3d18-4ffc-8121-b4259d0b89ff', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.020000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c8828ec7-6a5d-4e94-be01-38254dbad979', v_bom_id, 'bd45239b-dc43-4425-85af-dfbe50c3563c', 0.010000, 'kg', 'NL145', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0537da25-8fe6-4df6-a2f9-10270a0cb267', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.002000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('955d536e-19e8-43ee-92aa-8b421d3d1e6b', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.500000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f958b2f5-55e8-4e57-b537-b25bec069d5c', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.100000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f8c1d380-d88f-409d-b32a-08bf82bf8a9d', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1d9fe185-90c4-4675-93cc-88bf867a5a6b', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d35c3c0f-b9fc-483d-93de-4db4a3821a91', v_bom_id, 'd6b166e7-8617-42d4-9e40-b8e8d0cc15a2', 1.000000, 'Cái', 'NhanSP24', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '085ab772-1545-4ce3-a177-2d734a1ec9ee' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '085ab772-1545-4ce3-a177-2d734a1ec9ee';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('3b066e8a-f2fb-4bd4-90c2-2b55d88ebba1', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '085ab772-1545-4ce3-a177-2d734a1ec9ee', 'BOM Siro Măng Cụt Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025622 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('356ae66b-866a-4068-83b2-a5f718ca4263', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b3937231-36b0-4db5-8b0d-2a5af4359b80', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.010000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('dbc9de8a-62a9-46dd-838b-baa543e8bdb6', v_bom_id, '37ca96b5-c964-4a90-b3be-d70c7c334292', 0.010000, 'kg', 'NL148', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('df89dc52-1cab-4af7-98a0-28db1bbf1dcf', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.002000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('10203d0c-6335-45b4-8d08-4511bf836741', v_bom_id, 'bd45239b-dc43-4425-85af-dfbe50c3563c', 0.002000, 'kg', 'NL145', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('813f7276-7d0a-4c92-90f2-210d55104afa', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.636000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ea20ad8e-2394-43cd-a557-a05ccf1dbdd6', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('994828c6-a2dd-46a0-94f8-43e62a31cf55', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c2675461-ac66-4881-8495-6daa44aa7089', v_bom_id, '9e76d42a-6998-4f5a-b41c-0e45224cb818', 1.000000, 'Cái', 'NhanSP25', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '303b49cd-56f0-40ff-9e55-18272a911eb1' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '303b49cd-56f0-40ff-9e55-18272a911eb1';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('aed6e3bd-3a3f-4814-abad-b17490508fa7', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '303b49cd-56f0-40ff-9e55-18272a911eb1', 'BOM Siro Ổi Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025584 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('150b6ab4-86f3-4a77-a92d-bea7f7048c8e', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.330000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1d34c7dd-b971-493d-b16b-ce86a23efcf8', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.012000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d4ef8451-2fe4-4353-99d2-a61001ed1109', v_bom_id, 'ebe7ceaf-89c4-4bcf-a628-e0840cf0fb23', 0.006700, 'kg', 'NL131', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8efa3546-68e1-410c-82d4-f38f0e2adee2', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.001330, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('49a3ecb8-319e-44d3-be3a-71935e5a788e', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.480000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8931659e-eae4-4e72-89b9-d437b65411a4', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.133000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1488d39a-f4f4-4dc0-9240-8dcfa6d20ec6', v_bom_id, 'ad1d8d82-0d49-4ca5-8262-b52898f44d88', 0.025700, 'g', 'NL123', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7fe3869e-554f-4f16-a817-96efe33da654', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4f72f2a4-18e8-48cb-b3c5-ef3d2bab0c64', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2686b10b-12ce-4b1b-85bf-75a5b623af3b', v_bom_id, '711162de-ed88-4cc0-bba6-af80feae88d8', 1.000000, 'Cái', 'NhanSP21', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '5b40bc3b-081c-437c-9524-c5fe45d45e44' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '5b40bc3b-081c-437c-9524-c5fe45d45e44';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('cc7ae5cb-a4fa-4c27-a0ff-615534525205', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '5b40bc3b-081c-437c-9524-c5fe45d45e44', 'BOM Siro Thơm Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025602 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2a0b1e1e-746a-442a-b3f6-9f5706c08a97', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4dbd73c3-6009-4694-9b24-3303c111f66f', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.010000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d6ab83f9-962c-4958-8529-2d751d6e60f7', v_bom_id, 'f582cb87-34a1-454e-8053-533f155f5a96', 0.010000, 'kg', 'NL143', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d2346225-b70a-498c-a8e7-8c210db3a9ec', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.002000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0e85be22-09f2-427d-aded-e8c63f84db1c', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.500000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c3ec5b7a-22e5-4fbd-a65b-2d5139d1b152', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.100000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a6281e06-c75c-4687-847c-3d40d591186d', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.400000, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('69907ce9-3d21-45d5-812c-39b4b3202775', v_bom_id, '3b818af4-9aa0-4bfb-afdc-fe8d580cc005', 0.010000, 'g', 'NL93', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('498d7ac4-bd35-45e8-a9ff-4db2e0c8aad5', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('139c28e1-ad82-4c4d-94a9-bd6b304b32f3', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('92677b63-ef23-4093-8554-c06dd6dbb6fc', v_bom_id, '7b5b333f-9205-47a8-abfd-9e77063419b3', 1.000000, 'Cái', 'NhanSP23', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '87a26a81-742c-4507-b71c-2fcb412af786' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '87a26a81-742c-4507-b71c-2fcb412af786';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('ea0ac7b8-f633-4cad-8ca6-1e82a7f04f60', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '87a26a81-742c-4507-b71c-2fcb412af786', 'BOM Siro Vải Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025522 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1a69035b-a662-453e-bb0d-f488e3f63532', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.250000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b2efa8de-2562-4618-b07b-4e351f9f0f02', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.010000, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('20d7e81a-4896-4da2-bd4c-4919a6523b35', v_bom_id, 'e8e49c8b-ed31-49a0-bbf1-489dd201e9d5', 0.010000, 'kg', 'NL196', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3d189d50-687d-4a34-a3e9-1486c19484d6', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.007000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e9d8269f-8966-4065-a373-d7a62ebdc888', v_bom_id, '94b6d184-a234-4f72-801f-9e60970bbdaf', 0.006700, 'kg', 'NL116', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e35fcc5b-f839-43b2-a8f0-fbe560f46127', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.440000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f2fd36be-bff9-4af5-8e41-e93644cdd76a', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.120000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('30907449-3079-4344-adf7-def8587b621b', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d8e92148-e6de-4ff7-a9d7-1f1a98398063', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b0de3503-23d4-4384-9907-3f59778e7309', v_bom_id, '2b4319df-5dc1-4bc8-84ba-c9d21d465db3', 1.000000, 'Cái', 'NhanSP11', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '53c2e3bc-5875-4c82-9ccf-ae08be554c95' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '53c2e3bc-5875-4c82-9ccf-ae08be554c95';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('d8833035-862e-44f8-943b-16431d386285', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '53c2e3bc-5875-4c82-9ccf-ae08be554c95', 'BOM Sốt Caramel Todeli 2lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025069 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('99bef9a9-a1ee-4778-938c-a600dbaf0fc8', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 2.580000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f20f4b9d-6e39-4a90-9a21-14218f35ba69', v_bom_id, '4a615f49-2c84-4f94-b29a-5ef25fda5427', 0.041000, 'kg', 'NL177', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9c29f672-aa09-463c-8c83-142ecd226edc', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.051700, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d40552d7-125a-4b2a-89ae-6b2f8f16bed7', v_bom_id, '6baf64b7-bbdb-4e88-b46c-9944a7789266', 0.031000, 'kg', 'NL13', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0f025540-8ac9-4d39-b9ba-2366e22eea97', v_bom_id, 'ad306470-65bb-47f3-ae27-856a03343f1f', 0.027600, 'kg', 'NL44', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('aa12b0e7-71e8-420c-8ff0-2c6342685f34', v_bom_id, '5b3d3161-2c45-417f-9fe1-fb50e1053764', 0.001375, 'kg', 'NL193', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f745ae06-4945-48f0-9a59-c04f5b5a056e', v_bom_id, '223b2f77-8f97-4ae9-b82a-5e6e32649c89', 2.000000, 'g', 'NL153', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e010a393-2dfc-44f0-a058-727fa0dce675', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 1.200000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9256aa72-f130-4cca-927e-f37d20a81181', v_bom_id, 'f15a57b0-62c7-4242-82c1-4e8ec399420c', 0.003450, 'Kg', 'NL46', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4a1830e5-73b8-4450-8503-d053bd0d1d5b', v_bom_id, '99ea2762-c79b-47a9-88a3-7864d5fe62b0', 1.000000, 'Cái', 'BBT19', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e584c1df-f456-4cff-8f0b-2fdc30593e92', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.083000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('351eb501-daa6-4593-aa9f-853c4829fb35', v_bom_id, '2450b7d0-1f3f-4270-a0c2-37092bbb99a0', 1.000000, 'Cái', 'NhanSP8', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'aba20de8-ff09-4d47-ab6c-c7c29871f49d' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'aba20de8-ff09-4d47-ab6c-c7c29871f49d';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('f546f8b1-b302-4421-8a2a-fef8b7374756', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'aba20de8-ff09-4d47-ab6c-c7c29871f49d', 'BOM Trà Bá Tước Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025019 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fe63a7b7-97c5-4db3-be7b-ab39e1b91fbb', v_bom_id, '10ac9171-7bbc-4549-b5fd-5013b321387e', 0.001500, 'kg', 'NL66', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1135f8ea-8fd4-4686-891a-d0a61abd6a72', v_bom_id, 'e1845c97-548f-47ba-80f2-56b667efe2aa', 0.500000, 'kg', 'NL89', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3bbf3153-502f-4494-95ff-1df623b21b5e', v_bom_id, '98291289-2ac9-43b0-9921-a92a56f581c2', 1.000000, 'Cái', 'BBT11', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6a401d03-1726-4b40-b148-023c59e93a66', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.083000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'db685403-c2af-4ae5-b527-5ca3e9f882dc' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'db685403-c2af-4ae5-b527-5ca3e9f882dc';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('5c11d507-2eb3-4b07-a66c-ab80fc78a2af', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'db685403-c2af-4ae5-b527-5ca3e9f882dc', 'BOM Trà Đen Ceylon Espresso Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025425 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1b9cc29c-1c22-45bd-8e7a-6f58898fd1a2', v_bom_id, '2b514935-b65a-4dd1-9e9a-0824e30bdc8d', 0.250000, 'kg', 'NL5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3d4cc3cd-a721-4b65-a2bf-fbcf081071d5', v_bom_id, '9eed4234-0557-4db3-b304-039cb9e61e4f', 0.250000, 'kg', 'NL190', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a236eed7-f195-4c68-ac8c-aff08ee23050', v_bom_id, 'db29f662-594d-43f9-bafd-a9911d963bb2', 1.000000, 'Cái', 'BBT20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f66b4baf-4505-43be-8181-c7f8ce97fac0', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.050000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c44d8dca-991b-48f8-8360-65e324065fde', v_bom_id, '86fdd4e1-bb43-4af0-8e03-5ee8aa4d9e49', 1.000000, 'Cái', 'NhanSP28', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d50f29c2-9993-4d15-a064-19fcee76011f', v_bom_id, '2b514935-b65a-4dd1-9e9a-0824e30bdc8d', 0.500000, 'kg', 'NL5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('32a88308-e101-4693-90c7-663df4318c35', v_bom_id, 'db29f662-594d-43f9-bafd-a9911d963bb2', 1.000000, 'Cái', 'BBT20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b312e40a-dac3-4d62-8a3a-28ba3d084ba0', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.050000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('88e9630d-a0a1-4c13-bf53-b0714871eee3', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'b02197e6-3630-4ba6-a06c-7d85cba7f6f9' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'b02197e6-3630-4ba6-a06c-7d85cba7f6f9';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('48edc080-96ff-443a-955d-7e5edb954317', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'b02197e6-3630-4ba6-a06c-7d85cba7f6f9', 'BOM Trà Đào Túi Lọc Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025275 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3b29496d-19b0-4bde-a81b-17a8ecaa72b7', v_bom_id, '9eed4234-0557-4db3-b304-039cb9e61e4f', 0.400000, 'kg', 'NL190', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6f5b8083-f99e-4f0c-ad28-27b9f6e95e68', v_bom_id, '8c8eca90-f985-4fa7-a5d5-3fb40959ea8d', 0.080000, 'kg', 'NL41', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('03da2388-e1c7-4832-b45b-feb54ed63ae5', v_bom_id, 'ddd4d8f2-bd57-4569-b04f-411c8767647d', 125.000000, 'Cái', 'BBT28', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f3a5dd43-62b0-4e7f-8aff-a24597f570b0', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('62235562-da25-4c1b-939b-f0e9a50392f2', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('84916396-a665-4af9-9207-990221ad5eb4', v_bom_id, 'dbf73f92-5644-445d-b9d1-506132aa34e5', 1.000000, 'Cái', 'NhanSP6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'd32699e6-fceb-4d68-80f9-87babd0dce51' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'd32699e6-fceb-4d68-80f9-87babd0dce51';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('0597a507-efbe-4ba7-b690-b438a37cc949', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'd32699e6-fceb-4d68-80f9-87babd0dce51', 'BOM EOM Trà Đen Chị Nhi NT 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TDCNNT — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4ab53354-a1bc-463e-a423-af57629019c2', v_bom_id, '3712b04f-18aa-49e4-931f-f1218ee367d3', 0.250000, 'kg', 'NL90', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f0bd336c-d5ae-4cec-be5d-86448da22eb9', v_bom_id, 'b4a3bc34-aff9-43f2-91c6-9f4445c4e5d0', 0.500000, 'kg', 'NL136', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ddddb156-201f-4e99-aff9-8da2718055a2', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.167000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cc3578f4-c2ce-4fd7-b77e-4b08f322b91e', v_bom_id, 'a3967f2f-32f0-4fa1-a9c3-3675558639c6', 0.083000, 'kg', 'NL119', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4a387fde-932a-455a-ac60-92610645441d', v_bom_id, '9a0cafe4-8a19-4bdd-a41c-fe6ee6cbdc5e', 1.000000, 'Cái', 'BBT14', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4ee38835-53f5-4a35-99f4-afe070f89d12', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '48f51acb-3cb6-4682-bc14-1f83b99bb7a7' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '48f51acb-3cb6-4682-bc14-1f83b99bb7a7';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('170081b7-5c09-46c2-b3ae-b8997054db98', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '48f51acb-3cb6-4682-bc14-1f83b99bb7a7', 'BOM Trà Đen Assam Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025050 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6a063843-dc44-4c98-93ec-a5cc91033404', v_bom_id, '41be7dbb-9908-451b-8ced-b5bb009eaca2', 0.005000, 'ml', 'NL70', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c6f1b19d-529a-4571-ad35-e0d4ff2149e7', v_bom_id, '10ac9171-7bbc-4549-b5fd-5013b321387e', 0.001420, 'kg', 'NL66', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('82ccfd45-e801-42c8-9476-fe6120406532', v_bom_id, '3712b04f-18aa-49e4-931f-f1218ee367d3', 0.660000, 'kg', 'NL90', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('889a2505-87eb-470a-b712-e115f0441e30', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.380000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c0e8f54b-5d4f-4e8d-ae27-8b04fa087555', v_bom_id, '9a0cafe4-8a19-4bdd-a41c-fe6ee6cbdc5e', 1.000000, 'Cái', 'BBT14', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8aac832d-780f-470c-b96c-36a3a0271c47', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('06dd0aac-a10c-4955-ac8d-fca4fbb32214', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanDT', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '8c12c92c-6aa3-42f4-93ad-7610f0bf8995' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '8c12c92c-6aa3-42f4-93ad-7610f0bf8995';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('f8c8a306-10dd-414f-ab16-7498f669b461', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '8c12c92c-6aa3-42f4-93ad-7610f0bf8995', 'BOM Trà Đen Assam Cao Cấp Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025569 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('61957d79-e102-446b-952b-409e7aa4dc38', v_bom_id, '3712b04f-18aa-49e4-931f-f1218ee367d3', 0.500000, 'kg', 'NL90', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bb594b4c-2c3f-4093-b231-921a17925e96', v_bom_id, 'db29f662-594d-43f9-bafd-a9911d963bb2', 1.000000, 'Cái', 'BBT20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('14795e84-3d52-47a6-a55d-414bcfddb091', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3fa03191-986e-4433-a094-0dcc030adb50', v_bom_id, '27b09bea-8f8a-4519-9efd-174fd63ac096', 1.000000, 'Cái', 'NhanSP31', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'a59ebf7d-9178-4c9c-8fb0-eb1ae1ef4cad' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'a59ebf7d-9178-4c9c-8fb0-eb1ae1ef4cad';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('0cc1635b-5279-4562-9b64-abbfa1c041ac', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'a59ebf7d-9178-4c9c-8fb0-eb1ae1ef4cad', 'BOM Trà Đen Assam Espresso Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025568 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('acc762ff-90e1-464c-adc9-94db47666a9c', v_bom_id, 'e4818bee-2243-488e-af72-c128f77dc5b9', 0.500000, 'kg', 'NL77', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2111264e-4427-430f-b2d0-fe36cf715dc7', v_bom_id, 'db29f662-594d-43f9-bafd-a9911d963bb2', 1.000000, 'Cái', 'BBT20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8726d340-3a06-4fb2-8b93-e08639c322d6', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.050000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ef84aec9-b814-4ef3-a3e6-b2fbc952ce30', v_bom_id, '309b993c-2598-493f-b2e6-ba110b03114a', 1.000000, 'Cái', 'NhanSP29', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '4a4e89fa-4803-4b61-948f-c6317bb40f61' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '4a4e89fa-4803-4b61-948f-c6317bb40f61';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('a63a931d-05f1-42a0-9a10-5cd0ba617b81', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '4a4e89fa-4803-4b61-948f-c6317bb40f61', 'BOM Trà Đen Ceylon Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025057 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8e360044-d889-4729-b608-4d5915311a3e', v_bom_id, '6c67bab2-54eb-42dd-9afd-53ef0b23a8fa', 0.500000, 'kg', 'NL98', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fd955853-e7ff-4e48-baff-7d21e9d41dbe', v_bom_id, 'd5e1a1a1-16a1-4eb6-b7e0-38af387b9b29', 1.000000, 'Cái', 'BBT16', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bf44f75e-a258-4cf0-a763-2daf8b96ea64', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.083000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('10cc05e1-124e-4648-9e75-c7f014813d86', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '789bfc70-8dc7-4497-895b-8515a03aeab8' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '789bfc70-8dc7-4497-895b-8515a03aeab8';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('383cdfc2-9abe-4764-a08a-a46d35fcf8c4', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '789bfc70-8dc7-4497-895b-8515a03aeab8', 'BOM Trà Gạo Sencha Túi Lọc Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TPVT00008 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fd3882e4-c5b6-4c49-bb88-4d858b33b3f6', v_bom_id, '85aed9be-c31b-44f9-bb43-604d2b9ca23b', 0.400000, 'kg', 'NL20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('147f2e00-b3c7-493b-bb32-b1c1b9618f50', v_bom_id, '5522d3bd-447c-4b64-b30c-211a549e2e6e', 0.100000, 'kg', 'NL69', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4e401ac3-33d5-4411-bc03-0d16875646da', v_bom_id, '11a6ff70-305b-4840-b8ab-1c59b98630b1', 45.000000, 'Cái', 'BBT23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8894f5e4-fcd3-48f9-8c72-f6c9f4812660', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('772a8da1-2846-46c4-9433-92bf899bd0d2', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cd70b645-1573-4c8c-b6ba-722f716e3daf', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'd7fb31f1-5b36-4f40-980d-a226795ef47e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'd7fb31f1-5b36-4f40-980d-a226795ef47e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('d328595c-0f64-4b65-8b13-8893db3ae4d5', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'd7fb31f1-5b36-4f40-980d-a226795ef47e', 'BOM Trà Gừng Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025625 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9af26f9c-075f-443e-92d1-7d58d08e3af1', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.000600, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bd2d09c9-7c69-43ed-8cfa-59a8f2b6c281', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.200000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3a0edd78-37b9-4d90-a7c8-87b412f8b4a8', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.000134, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2e7ab8a9-ced2-4820-8f25-2e3bc95d2818', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.200000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4d4f36e3-ca24-4e2b-bdec-9eff650add64', v_bom_id, '03df0f49-3e3b-4acd-b804-402bc3b95c1b', 0.100000, 'kg', 'NL157', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('108ec35c-815a-4fab-95ed-ba0f1a016364', v_bom_id, 'a6453bac-e261-4765-a317-347a364de7af', 1.000000, 'Cái', 'BBT12', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0b843583-f8f1-434e-ba89-e47f934211c8', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '3b0de810-ebed-48b3-8e54-bb95a18d1430' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '3b0de810-ebed-48b3-8e54-bb95a18d1430';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('48ba7382-c5ab-4c19-8004-d56d8e689283', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '3b0de810-ebed-48b3-8e54-bb95a18d1430', 'BOM Trà Olong Gạo Loại 1 Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025042 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f6ad1ca4-7349-48f0-9de9-5e17eaf87e39', v_bom_id, '3b832f6f-f3d7-4278-baac-8d9ff01dd5cc', 0.002400, 'kg', 'NL94', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1d0694cd-b7a5-4c77-a3bb-144b094354f7', v_bom_id, '85aed9be-c31b-44f9-bb43-604d2b9ca23b', 0.500000, 'kg', 'NL20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b3367a4f-a406-468e-8f42-b02a85db12f6', v_bom_id, '0aed4803-b9d4-4764-8933-b052cc01f0b3', 0.500000, 'kg', 'NL6', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b4880b15-65ca-4b19-b0f5-5a34e851bc91', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e552163b-fce3-409e-8e13-8f0dc075fd55', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ed0553b8-333b-4cd6-a79a-41544d2d09fc', v_bom_id, '1b699882-a18f-43d3-9db3-b29a8a7711af', 1.000000, 'Cái', 'NhanSP26', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'f501527f-c346-463a-9ae7-06a5df5515bb' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'f501527f-c346-463a-9ae7-06a5df5515bb';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('5116c0ed-f7ac-46b8-b7d9-1471006053f1', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'f501527f-c346-463a-9ae7-06a5df5515bb', 'BOM Trà Olong Lài Sữa Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025553 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8d748d85-0642-4dce-bc61-e3738499ddd7', v_bom_id, '90b3b953-cfa8-45e6-94ce-f77365c50916', 0.001250, 'Kg', 'NL67', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e21479dc-8fe7-465a-b3a1-5f8c80d7b20c', v_bom_id, '768eada3-8216-44d5-ac44-14d4705b61e6', 0.630000, 'kg', 'NL121', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('82f4aa4f-5164-4f86-81c9-122053a6250b', v_bom_id, '1998768a-e24c-47f5-bb30-30fc916a0327', 0.000630, 'kg', 'NL68', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f49da6b0-521e-4f6c-9b0a-99273e4c529c', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.380000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('40c6e812-f1cc-4afa-9797-07db229d0d92', v_bom_id, '83962930-80f4-4aa6-a49e-2216d296bdb9', 1.000000, 'Cái', 'BBT21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('57dfe866-9056-4fe9-9128-089436b27613', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.033000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9c377feb-c22f-44c0-a5d6-7fc9620f8b52', v_bom_id, 'cbbd7913-9dbe-4000-9c7a-e4abbfc3fa3f', 1.000000, 'Cái', 'NhanSP30', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'a909b7b9-0c0c-4d99-a9a1-4a1b2c500e85' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'a909b7b9-0c0c-4d99-a9a1-4a1b2c500e85';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('0ea52a88-5208-49be-9f14-30e5f8cc217d', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'a909b7b9-0c0c-4d99-a9a1-4a1b2c500e85', 'BOM Trà Olong Phú Quý Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025033 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b11689af-1123-4721-8795-14e7d1babf86', v_bom_id, '3269f93f-46b3-4e7b-8016-4f5657e5734c', 0.500000, 'kg', 'NL7', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c1a2cf0c-e253-48b9-8fa7-28e345a17262', v_bom_id, '7b3a6f93-248c-4b4a-906c-c5f95e3d91e4', 1.000000, 'Cái', 'BBT7', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b31515be-8e43-4d36-a2ee-468cf7070c3d', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '9092acf2-cabb-417f-b5e4-9c8276108546' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '9092acf2-cabb-417f-b5e4-9c8276108546';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('cec7fbdc-3adc-48e0-aeab-26af03cfe3a6', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '9092acf2-cabb-417f-b5e4-9c8276108546', 'BOM Trà Olong Rang Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025252 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0d4cd4d9-6ff4-430e-942a-f9c494b223f3', v_bom_id, 'fa1514a5-512f-422d-95fe-4a2ad37f19ff', 1.000000, 'kg', 'NL10', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f6c3e146-7e06-48ce-b6e7-69bf2b9425d5', v_bom_id, '83962930-80f4-4aa6-a49e-2216d296bdb9', 1.000000, 'Cái', 'BBT21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8bfbcb61-c0ee-429c-9c46-8da3eabdd2c3', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.033000, 'Cái', 'BBN5', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '09c3251b-b74d-4ea5-b1ae-ba88ff89049e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '09c3251b-b74d-4ea5-b1ae-ba88ff89049e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('86a4346f-5100-4b35-8e63-e4da8f3e8312', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '09c3251b-b74d-4ea5-b1ae-ba88ff89049e', 'BOM Trà Olong Sữa (Gc1) Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP0015 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fcb48089-0307-40b0-a20a-bb0b021b9d34', v_bom_id, '768eada3-8216-44d5-ac44-14d4705b61e6', 1.000000, 'kg', 'NL121', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0ffa8c06-f132-423e-bff6-a94550c77366', v_bom_id, '253aa021-5d15-493d-8bba-bd9fd2f87cd5', 0.002670, 'kg', 'NL152', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2f3ca0eb-24f1-4a20-9f40-3bcf5dc45d02', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.033000, 'Cái', 'BBN5', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'fc428387-300a-4385-ab49-27b3182bb92e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'fc428387-300a-4385-ab49-27b3182bb92e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('17ace18d-9ebe-404c-ae2c-2b5d5d841251', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'fc428387-300a-4385-ab49-27b3182bb92e', 'BOM Trà Sencha Kiều Mạch Túi Lọc Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025048 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a73e9bc2-d8ca-4d7f-b51e-eb162feaedc5', v_bom_id, '4ad08337-519d-4f93-8688-567dbc4270cd', 0.400000, 'kg', 'NL100', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a9393104-a5fe-4460-a50c-f58dd404088e', v_bom_id, '5522d3bd-447c-4b64-b30c-211a549e2e6e', 0.100000, 'kg', 'NL69', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c2b38dd4-a733-48b8-b496-66167d9951a0', v_bom_id, '11a6ff70-305b-4840-b8ab-1c59b98630b1', 45.000000, 'Cái', 'BBT23', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4a35c7f6-549c-4a03-8798-c796dbc6286e', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1cb92e6a-996e-46fd-901a-a0d7f038d2d9', v_bom_id, 'b109ad2b-0020-45a3-b6ac-3ab6b8b7ea14', 0.050000, 'Cái', 'BBN5', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3b891517-59b8-4884-bbe4-dfa0edceb1ff', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 0.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'da3df13b-2c0b-4621-8e1e-6156e8e34793' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'da3df13b-2c0b-4621-8e1e-6156e8e34793';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('e3f99511-a833-4a9e-88a5-45217a9a7d2e', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'da3df13b-2c0b-4621-8e1e-6156e8e34793', 'BOM Trà Shan Tuyết Cổ Thụ Wecha 250g', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025287 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2265d9c5-399f-48c5-8f35-a4b2e5d4854f', v_bom_id, '14acb6f0-7735-47f3-8419-b4ae36152f9b', 1.000000, 'Cái', 'BBT13', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6b833ddb-8029-46b7-bfe1-db038a9c5b12', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '3255ec64-d133-4299-a474-fc81f1892a37' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '3255ec64-d133-4299-a474-fc81f1892a37';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('100f1b5a-f534-47b3-9fca-e961150984b5', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '3255ec64-d133-4299-a474-fc81f1892a37', 'BOM Trà Shan Tuyết Nướng Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TPTSTN — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('191b22c9-1f9d-4b4f-8d47-33b29a6cdf99', v_bom_id, '14acb6f0-7735-47f3-8419-b4ae36152f9b', 1.000000, 'Cái', 'BBT13', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7fbb7df2-1b1c-47ed-9a01-3bebbd194b7c', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '64b5f85f-5283-4630-acf6-bdc15b8c4ae3' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '64b5f85f-5283-4630-acf6-bdc15b8c4ae3';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('7faf4695-fc5e-4814-8e26-6a422af1b93b', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '64b5f85f-5283-4630-acf6-bdc15b8c4ae3', 'BOM Trà Xanh Hoa Nhài Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025040 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('515b6c3b-054d-470e-acc8-7a90adc84fb9', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.500000, 'kg', 'NL9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9b292fb2-33ab-44a1-85de-b8108989407c', v_bom_id, 'a6453bac-e261-4765-a317-347a364de7af', 1.000000, 'Cái', 'BBT12', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('aa0f579b-c681-421d-958d-98cb61af4cf5', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '3c2e4b9c-5348-48ca-8cc9-ad845ee6aee1' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '3c2e4b9c-5348-48ca-8cc9-ad845ee6aee1';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('58ace2de-c30d-446e-999c-1f2749094cac', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '3c2e4b9c-5348-48ca-8cc9-ad845ee6aee1', 'BOM Trà Xanh Không Nhài Loại 2 Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025561 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bafebcc2-9408-4854-be95-841c501f3c91', v_bom_id, '49860d2e-e0be-49c2-ab3b-6f2c2bc3cf3d', 0.360000, 'kg', 'NL155', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e643d55d-6004-4e72-9217-84bd38fe2f3e', v_bom_id, '4a79a417-7ef9-4536-9b1d-663a2366494a', 0.140000, 'kg', 'NL9', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '8fa89cb6-015f-409a-b29b-7015d6f6b005' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '8fa89cb6-015f-409a-b29b-7015d6f6b005';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('408bd11f-8b8d-459a-8ab6-aeea89ec79e5', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '8fa89cb6-015f-409a-b29b-7015d6f6b005', 'BOM Hồng Trà Túi Bạc Wecha 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TPHTTB — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('04faad90-fab5-449f-a5d2-081437eb12be', v_bom_id, '0fa1db85-b958-4fe5-869a-50c662a7c81d', 0.750000, 'kg', 'NL4', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7c68f1b9-9df0-4985-b587-8d4823f268fa', v_bom_id, 'feabe55a-86d0-4a8c-8c13-a40d1a1157a8', 0.500000, 'kg', 'NL180', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('59a0dc4e-b855-4850-9a10-8d1075d30276', v_bom_id, '10ac9171-7bbc-4549-b5fd-5013b321387e', 0.002500, 'kg', 'NL66', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a99ef799-9cf2-4473-957d-fab1fb833494', v_bom_id, '9a0cafe4-8a19-4bdd-a41c-fe6ee6cbdc5e', 1.000000, 'Cái', 'BBT14', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6daec42d-a557-4b6a-b9cc-42dd05cfae77', v_bom_id, '0c9caa7f-2368-4fee-944d-883f9fc210f7', 0.033000, 'Cái', 'BBN6', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '2d2f5418-2ae9-4611-8e10-ea7c7eb91154' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '2d2f5418-2ae9-4611-8e10-ea7c7eb91154';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('beb03bb5-3091-4ac6-8aac-85d1f324a80f', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '2d2f5418-2ae9-4611-8e10-ea7c7eb91154', 'BOM Bột Khoai Lang Tím Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025007 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('75a48df7-2ac9-401a-97b0-f32155514196', v_bom_id, '45e485e2-8385-4cbc-bcd4-74cafdf1d684', 1.000000, 'kg', 'NL84', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7b25d3c2-923b-4f02-b2fa-b42a2a681153', v_bom_id, 'a1a15420-7ba5-443e-ba44-753a862b0a1e', 1.000000, 'Cái', 'BBT9', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ddd4a59b-d879-407c-a1df-82d864e694c4', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.067000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d8c97c76-9584-4226-9dfe-7ed568712221', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '0ca86d72-19e2-4928-8021-afb1d7db4b6a' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '0ca86d72-19e2-4928-8021-afb1d7db4b6a';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('4b0e24a8-c927-4d69-be0a-60c20e3c94c3', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '0ca86d72-19e2-4928-8021-afb1d7db4b6a', 'BOM Cà Phê Pha Phin Thượng Hạng Cafehè 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — CFPPTH — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9502fcba-4006-4839-bbee-6c2c3f8d2a99', v_bom_id, 'a3967f2f-32f0-4fa1-a9c3-3675558639c6', 0.900000, 'kg', 'NL119', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6df930e2-f479-4133-ad6c-2c26c7632a5d', v_bom_id, '7ff42774-7db6-42f5-8058-2405a1a5133c', 1.000000, 'Cái', 'BBT22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a5e7fda5-5623-4a60-aaf3-5e8fb5a756ac', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '3211f99e-f104-4e1c-bf23-0400b1dfec56' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '3211f99e-f104-4e1c-bf23-0400b1dfec56';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('de9ac5e8-c802-4054-bbe0-584e25224d78', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '3211f99e-f104-4e1c-bf23-0400b1dfec56', 'BOM Siro Chôm Chôm Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025442 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9ddce5b4-9390-4829-9a15-acab2e8275e2', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6a29df1a-60f2-4694-8d2b-8c845c00b546', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.008800, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('84a99b7e-1ed3-4215-9bf6-554824646d01', v_bom_id, '21eb1cdd-5a96-4451-a869-f123d4450cdd', 0.008800, 'kg', 'NL167', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0846ca6c-89c8-4887-b2e8-d7640fb46ae3', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.003500, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c49ef37e-9e19-42cc-8714-0fade85d052a', v_bom_id, '3b1c0843-423f-4404-9c47-fc81f06870ef', 0.001230, 'kg', 'NL156', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2ad8b53d-db12-478b-ae45-c122c480c687', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.456000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2ad2ac10-3db0-424d-8ff3-41114043038d', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.088000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5d8443b5-2af8-486d-8000-c14f405f5a9d', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b33212a4-1eb7-4419-bda9-4df7f51315be', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('46d89d95-9641-4d55-84cd-61129fec87e7', v_bom_id, '5749073f-4e6a-4e1b-859b-e7507443110a', 1.000000, 'Cái', 'NhanSP33', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '931968b4-02d1-4a39-99ca-ba69bab6a835' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '931968b4-02d1-4a39-99ca-ba69bab6a835';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('c4dcb571-2347-43ed-a0ed-f7ca2f3a4865', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '931968b4-02d1-4a39-99ca-ba69bab6a835', 'BOM Siro Nhãn Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025620 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('67766c3a-b6fb-49ab-beed-65ec334a18e0', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('863cc356-a4d3-4e42-b435-415eee97e2f0', v_bom_id, '969df6ed-babd-4453-9a12-8397e23f40d3', 0.001230, 'kg', 'NL34', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('76d6cfb7-d6b7-4c2b-9c1f-62efbb24033a', v_bom_id, '454a1a8e-fb96-40f3-8fef-5d1de0752ded', 0.014000, 'kg', 'NL166', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d7e6e944-ea33-47b3-9bc6-fa066f519c98', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.005230, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4f46f18e-2ccf-4cbd-ba75-915f3f6c26b4', v_bom_id, '632fcdc8-69fc-4844-9708-3a7c9bb055f0', 0.002630, 'kg', 'NL115', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cdf6edd5-dcbe-4206-89a0-2f1dacf76e66', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.456000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('14f620f2-800d-4684-9930-ba2a2db84f98', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.088000, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('457944ac-a5ae-4956-a6a8-530f2ccb51e0', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('1454d6ad-588e-4cc2-b2e0-482252b23717', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d29d75c5-a08e-42a7-bafb-e30d71e44cf4', v_bom_id, '95cd4a59-cd27-4418-8e2f-528c399b3264', 1.000000, 'Cái', 'NhanSP34', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'b5e43c95-07f4-4ba2-b77e-66ee5e19781a' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'b5e43c95-07f4-4ba2-b77e-66ee5e19781a';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('f3f2ae36-3a74-45a1-af1a-cb4b9b54d05e', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'b5e43c95-07f4-4ba2-b77e-66ee5e19781a', 'BOM Siro Bạc Hà Safe King 1lit', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025621 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('203b42a6-3fa1-4d58-990f-8a3940858c9d', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('00b5caf0-5baa-47be-b8ed-33b8b7b86073', v_bom_id, 'ad306470-65bb-47f3-ae27-856a03343f1f', 0.005170, 'kg', 'NL44', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5278edb2-e8b8-4f0c-9032-a9bc27f9222b', v_bom_id, 'aea49338-6a80-46fd-975b-df16044221d9', 0.183300, 'g', 'NL140', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('282f2b65-8d78-45db-b19c-9087b1b04fd5', v_bom_id, '5b3d3161-2c45-417f-9fe1-fb50e1053764', 0.001075, 'kg', 'NL193', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2b61127d-2e3f-49bb-9adc-0cf3d2806d4f', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.022700, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('fe7e73c8-cfcd-4561-bf81-22e236a0925d', v_bom_id, 'c624333f-a5e7-4484-aa5c-f9f3ac7d6cc2', 0.004330, 'kg', 'NL144', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('d7207efe-de18-4f56-a4e6-a0758d17463c', v_bom_id, 'deeac8cd-6a0f-4bfb-bf7e-2c7abe1ea7aa', 0.383000, 'g', 'NL170', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('acfe9de7-05c5-414d-9d93-e8801cc4001b', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.520000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cdde35e5-c397-4a9e-9375-ab7984791d32', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9672747c-7ae6-4d4b-89fe-b22ff74c0ec7', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0efdb09d-c02a-47d6-9dee-8387acd92557', v_bom_id, '6cf96417-1a21-4114-938a-9f4142e1defb', 1.000000, 'cái', 'NhanSP35', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'bf456b3a-885a-4090-89d9-bd4b48a04c0c' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'bf456b3a-885a-4090-89d9-bd4b48a04c0c';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('3d3b3995-8e3a-4cd6-b9c4-753f13ce84fc', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'bf456b3a-885a-4090-89d9-bd4b48a04c0c', 'BOM Bột Sữa Yến Mạch Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP00024 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ebd9d4dd-94cd-44b8-ae63-220e232abbeb', v_bom_id, 'c9254c5c-0e69-4ed6-a919-bd30a2faac07', 0.700000, 'kg', 'NL107', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3c1cd39c-185a-4dd1-99da-ed24a27b6fe2', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.067000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2a9e63e1-c3fe-41bb-967d-9e97117f434b', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.200000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8458ab85-ab1a-4c05-abc8-b42b00e92b1c', v_bom_id, 'c806fb12-4788-40ca-b599-d7e39f461e9d', 0.014000, 'kg', 'NL182', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('c4cd0413-50d1-4e4c-9ef5-def7de0222a0', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.030000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a12b0b65-beca-4c05-8913-c370730c0143', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanDT', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a3c69023-b1d5-426c-9604-0a9511dc3cee', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '486e2b72-6f0e-4e38-873e-fa757971684e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '486e2b72-6f0e-4e38-873e-fa757971684e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('647cdff3-2966-44be-a8a4-e349b85df595', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '486e2b72-6f0e-4e38-873e-fa757971684e', 'BOM Bột Sữa Hạt Phỉ Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP00026 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('945b29e1-1370-4bf9-bb94-197182a0b494', v_bom_id, 'c9254c5c-0e69-4ed6-a919-bd30a2faac07', 0.767000, 'kg', 'NL107', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5a11a935-29d2-4cf0-87ab-8f3a8782791c', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.086000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('eac298ac-cde4-48fa-8ced-cb45c9c8df61', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.106700, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0e017aec-0431-4d62-956e-df445d04aabb', v_bom_id, 'e60b9299-f27a-4ae4-80fc-da30528de0d9', 0.008000, 'kg', 'NL186', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('3e0a9934-0965-4082-81bb-6beb386b4da9', v_bom_id, 'dcbca049-4f4c-404d-a0e0-bc8621a2e750', 0.017300, 'kg', 'NL183', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7b04334b-70bc-41a7-aedd-2bd58d69d24f', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.023000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('52cfb39c-db14-4580-8ecc-998f617e9690', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanDT', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8c3eb248-a116-47e1-94c8-a24c329589b3', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'fa726182-34a1-42ba-831b-5feaea475848' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'fa726182-34a1-42ba-831b-5feaea475848';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('2d371021-8cc6-4fe8-be36-b77163582a35', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'fa726182-34a1-42ba-831b-5feaea475848', 'BOM Siro Tiramisu Safe King 1lít', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938545182099 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('50a30c1f-d3b6-40ec-b652-4cf0a32dc464', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.310000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('11b9fe00-7aa8-4cf2-8425-ae9d59265b10', v_bom_id, '5b3d3161-2c45-417f-9fe1-fb50e1053764', 0.012500, 'kg', 'NL193', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f1cac9cb-65e5-4dfc-8357-26f8f3f57834', v_bom_id, '646b330c-aea8-4b7b-b7b5-6e8a4fc89284', 0.010000, 'kg', 'NL187', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('67bc1513-97f0-41ae-825d-41c1fc5cbaa4', v_bom_id, '39d2394e-094c-4c26-9b63-54080846c4b5', 0.006000, 'kg', 'NL181', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a926fc7a-e29d-44d0-b032-718057154288', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.001750, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e6f1ec3f-b55a-46f1-bc6d-0393b14e5218', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.456000, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4de77448-6b23-4b9d-81ff-d0eaf009119d', v_bom_id, 'e6fc75d9-0f74-4c16-b66a-8a8bf7f5afe1', 0.087700, 'g', 'NL161', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('04375fab-f826-4210-9123-03d4664e2f1a', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('bf0b9210-1db6-4088-a7bb-00f9c5514b77', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('315793cf-6d73-4e27-a909-fa416051a8c2', v_bom_id, 'b7146339-659d-42e5-be26-73bb9758f6ce', 1.000000, 'cái', 'NhanSP36', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'fb7eba6b-4957-4320-92e1-683f2a77302b' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'fb7eba6b-4957-4320-92e1-683f2a77302b';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('60961e4e-12b5-446d-ab4c-7af85bb5e715', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'fb7eba6b-4957-4320-92e1-683f2a77302b', 'BOM Siro Cốm Non Safe King 1lít', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938545182100 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8e71c31a-6b8b-44d2-ad29-e03a18e00243', v_bom_id, '6cdaac58-d166-4f43-a72d-24a3b46350f8', 1.320000, 'kg', 'NL2', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6372a848-4295-40ec-b891-884115b2b7fc', v_bom_id, 'aea49338-6a80-46fd-975b-df16044221d9', 0.026300, 'g', 'NL140', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('36029382-b279-4dd6-9e5c-a2f99fd94f63', v_bom_id, '7b197f10-367e-4d95-afda-46e7a2153b25', 0.035000, 'g', 'NL64', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('342e9937-0d1a-47af-a50e-77b5487cb0e0', v_bom_id, '3b832f6f-f3d7-4278-baac-8d9ff01dd5cc', 0.006140, 'kg', 'NL94', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('30fde325-a8a5-4de9-9866-69ce8f898d70', v_bom_id, '77fec5e1-2e2d-46c6-af82-b4464c8242d1', 0.004000, 'kg', 'NL150', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('918d2be6-a9a5-4263-921e-edc52f77b34d', v_bom_id, 'f15a57b0-62c7-4242-82c1-4e8ec399420c', 0.001490, 'kg', 'NL46', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ac6e0dcb-1ea8-4caf-b374-f09ddd0d7e90', v_bom_id, '582a1189-b83d-4e26-a203-b15416c00379', 0.007000, 'kg', 'NL27', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('183bec11-bd4e-4343-9787-07304a25ea35', v_bom_id, 'bfdb1e76-35ea-4fd6-b1f5-a5f3544d518d', 0.543700, 'g', 'NL36', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9b182b58-82c4-460e-b29e-f5fc73a4be74', v_bom_id, '9e87e43d-8920-48e8-914c-da7c836684e5', 1.000000, 'Cái', 'BBT25', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7486e882-b275-4cea-9f18-6225b1c98e39', v_bom_id, '0ee1f52e-0ede-4b84-aadb-e9ed29fe80b7', 0.083000, 'Cái', 'BBN1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4b5025aa-e245-48eb-b08d-88ee102a5314', v_bom_id, 'a60b83e5-73a6-477b-9816-096162c6c6ee', 1.000000, 'cái', 'NhanSP37', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '1bd0bb54-5047-4f50-a6b1-7a6e178d7a0e' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '1bd0bb54-5047-4f50-a6b1-7a6e178d7a0e';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('f0209076-fb52-43b4-809e-dcdd8dec31aa', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '1bd0bb54-5047-4f50-a6b1-7a6e178d7a0e', 'BOM Bột Sữa Dừa Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP00028 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('90b4d24d-4284-45a4-845b-2b697e6698b3', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.520000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('03c6a15c-e1b3-4c4c-a9fc-924411bd8dd8', v_bom_id, 'a45a19da-dedd-41e5-b3de-ecedfd3326d9', 0.260000, 'kg', 'NL191', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('dad0fe53-8a0a-4b19-974f-5d1c96bbe9d4', v_bom_id, '1101dce3-2905-4b3e-930d-667db9fa9e43', 0.025000, 'kg', 'NL192', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('870e5e19-fa1f-4ec9-981b-8053e47c8c0a', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.106250, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9e5c7800-83c3-4897-b073-109d261962d7', v_bom_id, '7d3b5743-e6d8-471d-88e2-0c63cdb2e012', 0.025000, 'kg', 'NL65', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('774677eb-58a9-4ca9-b19b-e251be20bbe0', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.062500, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2c567514-498c-4052-ab2c-88820fd3944f', v_bom_id, '6ee77252-06a3-4794-bc66-d8d9368839de', 1.000000, 'cái', 'NhanSP38', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e26d1d22-3cb9-4bd2-94cc-f56a4891106d', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '81aabd4b-47df-4064-89c8-41a0c1cdd5e9' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '81aabd4b-47df-4064-89c8-41a0c1cdd5e9';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('ed11bcd8-3ebe-4b2c-9f2e-fafb909f5b11', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '81aabd4b-47df-4064-89c8-41a0c1cdd5e9', 'BOM Trà Đen AQ Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025597 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5bb08427-6b41-4ce1-8f57-004f9058ad96', v_bom_id, '9eed4234-0557-4db3-b304-039cb9e61e4f', 0.300000, 'kg', 'NL190', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('f7045d0e-9018-4d7f-b915-f9ee1560de93', v_bom_id, 'b4a3bc34-aff9-43f2-91c6-9f4445c4e5d0', 0.200000, 'kg', 'NL136', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('75fd38e8-2904-4286-b414-113b2374a755', v_bom_id, 'db29f662-594d-43f9-bafd-a9911d963bb2', 1.000000, 'Cái', 'BBT20', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b306e602-1565-4c6e-b696-d11abfab9421', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '358f205f-e134-4565-929e-bde7ef591543' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '358f205f-e134-4565-929e-bde7ef591543';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('729de6fe-8bd2-4c25-a91d-37a2f85f936f', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '358f205f-e134-4565-929e-bde7ef591543', 'BOM Set Trà Sữa Phúc Long Royal''s 1kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025424 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e3f212dd-3c34-4c8e-9268-a3d5b4d47c73', v_bom_id, 'e1845c97-548f-47ba-80f2-56b667efe2aa', 0.150000, 'kg', 'NL89', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('90169fba-f40e-4565-854d-fbbbd2029398', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.400000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('450617f8-9856-4517-be5e-4462a3946871', v_bom_id, '621977da-553e-486b-9770-85240b95fbc9', 2.000000, 'túi', 'NL120', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b397f31b-ddc1-430d-9a15-a7a2489f3ff5', v_bom_id, 'b3880b15-ddce-4082-8bfc-53ccd883998b', 1.000000, 'cái', 'BBT39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('043aac03-ab24-4faa-8c89-32e027286fd8', v_bom_id, '92f8ac6f-f225-43c8-86c9-a89e6db91f69', 1.000000, 'cái', 'NhanSP39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('9aca3122-158a-49d2-9ccd-f9cabded0d94', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '125df4e1-c6e7-4eca-87d7-01a2adbac4f8' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '125df4e1-c6e7-4eca-87d7-01a2adbac4f8';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('ed6d3724-0252-4fdd-a43a-c7a3125d2f77', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '125df4e1-c6e7-4eca-87d7-01a2adbac4f8', 'BOM Set Trà Sữa Khoai Môn Royal''s 1.16kg', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — STSKM — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('4c89e8d0-6475-4051-a4d3-29a836648b6c', v_bom_id, '6437093f-5d7e-4f31-b767-8d097b6b64ec', 0.060000, 'kg', 'NL15', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b0218613-ebf5-4b38-9d7d-8e79dc532ba9', v_bom_id, 'c9254c5c-0e69-4ed6-a919-bd30a2faac07', 0.370000, 'kg', 'NL107', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cb9095be-a770-432f-96b5-2e8bd220e844', v_bom_id, 'b8f83828-5d28-4328-8f0b-ca87a710a06c', 0.067000, 'kg', 'NL48', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('6c440eee-c6f4-41ca-91b8-7643d8cf8956', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.056700, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('11aa4898-0d78-4334-81e8-d7cbfeeab17f', v_bom_id, 'd40a5221-7f4a-47e0-9951-c5cdb037aeef', 8.330000, 'g', 'NL111', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('8d1e17db-47fb-438f-ac21-997729068822', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.100000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('7a914a46-5762-4086-b41c-3b217be7b4f1', v_bom_id, '621977da-553e-486b-9770-85240b95fbc9', 2.000000, 'túi', 'NL120', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cfeb55f3-1cb2-4def-b06a-0dfbd5631b91', v_bom_id, 'b3880b15-ddce-4082-8bfc-53ccd883998b', 1.000000, 'cái', 'BBT39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('926c49c4-8a02-40ef-a12b-8f497e82bfa9', v_bom_id, 'bacf8230-5aff-45e5-950a-c406289224ea', 1.000000, 'cái', 'NhanSP41', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('2c319ed5-da8a-4b79-9d21-f3269b83d4bc', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = 'bc6b423f-958a-4fd0-af94-dcd9bf25db47' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', 'bc6b423f-958a-4fd0-af94-dcd9bf25db47';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('19c09b63-2309-4a7f-97a9-f8fb64a8f8e3', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', 'bc6b423f-958a-4fd0-af94-dcd9bf25db47', 'BOM Set Trà Sữa Socola Royal''s 960gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — STSSCL — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('872bab11-71ef-424e-91c3-8116ceb23563', v_bom_id, '3712b04f-18aa-49e4-931f-f1218ee367d3', 0.080000, 'kg', 'NL90', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('66ff81e8-3dba-41ac-b8f1-915c713f6dab', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.350000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('47183c80-4b00-4400-8165-d541daa907dc', v_bom_id, '0252fbf4-57c6-4704-a1e7-899e24b25755', 0.030000, 'kg', 'NL21', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('654705c4-d457-413c-a4ab-1d3827fc1428', v_bom_id, '621977da-553e-486b-9770-85240b95fbc9', 2.000000, 'túi', 'NL120', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('ce66e0da-a018-4113-b0b2-c525cd822399', v_bom_id, 'b3880b15-ddce-4082-8bfc-53ccd883998b', 1.000000, 'cái', 'BBT39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a3a8658e-dff7-40d5-9911-c3fa88298b6c', v_bom_id, '7f3150d2-a1c7-4d87-a1f3-85a32d644d3c', 1.000000, 'cái', 'NhanSP40', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('e1b7ab53-41f0-4786-94c8-c20bdd6e3e80', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '3dd4171a-7309-4197-b5be-22c3a32155b2' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '3dd4171a-7309-4197-b5be-22c3a32155b2';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('55164215-83cf-4beb-a53c-681c43e6d3f5', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '3dd4171a-7309-4197-b5be-22c3a32155b2', 'BOM Set Trà Sữa Matcha Royal''s 920gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — STSMC — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('94a6b4fd-f4ee-4613-9df6-f23b89c73a54', v_bom_id, 'ee5cabe6-95cc-46fd-8276-d75011e4536e', 40.000000, 'g', 'NL103', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('994bce42-c1d6-4d50-a2fc-64429241b882', v_bom_id, '1159b746-30f6-4894-9daa-64d4c712c9fb', 0.030000, 'kg', 'NL22', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('5014a90b-918f-4d4a-bb87-61511bd34162', v_bom_id, '01c7dc80-ab06-41ea-9602-c3600c3b5c6e', 0.350000, 'kg', 'NL1', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('61c0ceaf-c8cc-4b97-8a03-e71986eb20a7', v_bom_id, '621977da-553e-486b-9770-85240b95fbc9', 2.000000, 'túi', 'NL120', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('a837c5a5-d638-43d7-8901-d120e419e11f', v_bom_id, 'b3880b15-ddce-4082-8bfc-53ccd883998b', 1.000000, 'cái', 'BBT39', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('cf82f7fa-e47d-4efb-a096-84488e0d9f7e', v_bom_id, '7f3150d2-a1c7-4d87-a1f3-85a32d644d3c', 1.000000, 'cái', 'NhanSP40', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('65fce9bf-0d64-42cb-a2ca-be6657b18b63', v_bom_id, 'cced40c1-d566-481c-83f0-9465a3cc33d1', 0.067000, 'Cái', 'BBN2', 'ingredient');
END $$;

DO $$ DECLARE v_bom_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM boms WHERE product_id = '2ffc78c9-27f0-4ba4-bf95-26a30378a40b' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f') THEN
        RAISE NOTICE 'SKIP: BOM already exists for product %', '2ffc78c9-27f0-4ba4-bf95-26a30378a40b';
        RETURN;
    END IF;
    INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, bom_type, is_active, created_at, notes)
    VALUES ('60282416-8ffa-45b3-b2f4-8c242db6ad3d', '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f', '2ffc78c9-27f0-4ba4-bf95-26a30378a40b', 'BOM Trà Thiết Quan Âm Wecha 500gr', '1.0', 1.0, 'raw_to_final', true, NOW(), 'Import Wave 3 — TP8938511025240 — 2026-04-27')
    RETURNING id INTO v_bom_id;
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('b32e59fe-9357-4cdc-863a-e6496d4c8ea0', v_bom_id, 'f8f3701d-bb91-41c0-8c92-9584b34ac695', 0.500000, 'kg', 'NL142', 'ingredient');
    INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, notes, item_role)
    VALUES ('0a773a18-cf41-4dbc-ba8c-ff958ea2b7be', v_bom_id, '8edb3d1e-3aef-4d0b-be6b-3b7a7050b8d2', 1.000000, 'Cái', 'NhanTD', 'ingredient');
END $$;
