/**
 * PosUI.gs — Wrapper gọi /v1/pos/* endpoints
 *
 * Mỗi function là 1 handler được gọi từ HTML qua google.script.run
 * Logic tính tiền, tính thuế, tồn kho đều ở backend.
 * Client chỉ gửi input → nhận kết quả → render.
 */

// === MENU ===

/**
 * Lấy danh sách món — đọc TRỰC TIẾP từ Sheet "Menu" + "DanhMuc" của khách.
 *
 * Letri 9/5/2026 chốt kiến trúc:
 *   Sheet khách = SOURCE OF TRUTH cho menu/đơn/kho
 *   Backend Wecha CHỈ giữ license + tracking (KHÔNG store menu khách)
 *
 * Schema (KhoiTao.js):
 *   Menu: [id, name, category_id, price, cost, unit, image_url, is_active, description, created_at]
 *   DanhMuc: [id, name, icon, sort_order, is_active]
 *
 * @param {Object} params - { category_id, search, branch_id (ignored — đọc all chi nhánh) }
 * @returns {Object} { items: [], categories: [], total }
 */
function _openSheetForReading_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (ss) return { ss: ss };
  var sid = getSheetId();
  if (!sid) {
    return { error: 'Chưa có SHEET_ID. Vào Sheet → menu Wecha POS → 🔧 Sync Web App (chạy 1 lần cho user cũ).' };
  }
  try {
    return { ss: SpreadsheetApp.openById(sid) };
  } catch (e) {
    return { error: 'Không mở được Sheet ' + sid.slice(0, 12) + '... — kiểm tra quyền truy cập. ' + e.message };
  }
}

/**
 * Build map: header text → column index. Resilient với schema khác (KhoiTao.js
 * vs Sheet thật của khách có thể khác số cột/thứ tự).
 */
function _buildColMap_(headerRow) {
  var map = {};
  for (var i = 0; i < headerRow.length; i++) {
    var h = String(headerRow[i] || '').trim();
    if (h) map[h] = i;
  }
  return map;
}

/**
 * Lấy index cột theo NHIỀU tên có thể (alias). Trả về fallback nếu không tìm thấy.
 */
function _col_(map, names, fallback) {
  for (var i = 0; i < names.length; i++) {
    if (map[names[i]] !== undefined) return map[names[i]];
  }
  return fallback;
}

function _isFalsy_(v) {
  return v === false || v === 0 || v === '0' || v === 'FALSE' || v === 'false' || v === 'KHÔNG' || v === 'No';
}

/**
 * Lấy danh sách chi nhánh — đọc TRỰC TIẾP Sheet "ChiNhanh" theo header text.
 * Schema khách (verified Anh Tuấn): Mã | Tên chi nhánh | Địa chỉ | Số điện thoại | Hoạt động | Ngày tạo
 */
function pos_getBranches() {
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet "ChiNhanh" chưa khởi tạo. Vào menu Wecha POS → "Khởi tạo lại 29 sheet (idempotent)".' };

    var data = sh.getDataRange().getValues();
    if (data.length === 0) return [];
    var col = _buildColMap_(data[0]);
    var iId   = _col_(col, ['Mã', 'ID', 'id'], 0);
    var iTen  = _col_(col, ['Tên chi nhánh', 'Tên', 'Name'], 1);
    var iAddr = _col_(col, ['Địa chỉ', 'Address'], 2);
    var iSdt  = _col_(col, ['Số điện thoại', 'SĐT', 'Phone'], 3);
    var iAct  = _col_(col, ['Hoạt động', 'Active'], 4);
    var iCre  = _col_(col, ['Ngày tạo', 'Created at'], 5);

    var branches = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      if (_isFalsy_(row[iAct])) continue;
      branches.push({
        id:         String(row[iId]),
        ten:        String(row[iTen] || ''),
        name:       String(row[iTen] || ''),
        dia_chi:    String(row[iAddr] || ''),
        sdt:        String(row[iSdt] || ''),
        is_active:  true,
        created_at: row[iCre] || ''
      });
    }
    return branches;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy danh sách món — đọc TRỰC TIẾP Sheet "Menu" + "DanhMuc" theo header text.
 *
 * Schema khách Anh Tuấn (12 cột):
 *   SKU | Tên món | Nhóm | Giá bán (đ) | Đơn vị | Hoạt động | Mô tả | Mã | Mã danh mục | Giá vốn (đ) | Ảnh | Ngày tạo
 *
 * Frontend expect (02-POS.html):
 *   item: { id, ten, gia_ban, gia_von, nhom, ma_danh_muc, dvt, anh_url, mo_ta, emoji }
 *   cat:  { id, name, icon, sort_order }
 */
function pos_getMenu(params) {
  params = params || {};
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var ss = r.ss;

    var menuSheet = ss.getSheetByName('Menu');
    if (!menuSheet) return { error: 'Sheet "Menu" chưa khởi tạo. Vào menu Wecha POS → "Khởi tạo lại 29 sheet".' };

    var search = (params.search || '').toString().toLowerCase().trim();
    var categoryId = params.category_id || null;
    var branchId = params.branch_id || params.branchId || '';

    var menuData = menuSheet.getDataRange().getValues();
    if (menuData.length === 0) return { items: [], categories: [], total: 0, sheet_id: ss.getId(), source: 'sheet' };

    // M-17.13: Build map giá vốn từ CongThucMon (cho cảnh báo chi phí)
    var costMap = {}; // {menu_id: tong_gia_von}
    var shCT2 = ss.getSheetByName('CongThucMon');
    var shNL2 = ss.getSheetByName('KhoNguyenLieu');
    if (shCT2 && shNL2) {
      var dNLAll = shNL2.getDataRange().getValues();
      var cNL2 = _buildColMap_(dNLAll[0] || []);
      var iNid2 = _col_(cNL2, ['Mã', 'id'], 0);
      var iNGia2 = _col_(cNL2, ['Giá nhập TB (đ)', 'Giá nhập', 'gia_nhap_tb'], 4);
      var nlPriceMap = {};
      for (var n = 1; n < dNLAll.length; n++) {
        if (dNLAll[n][iNid2]) nlPriceMap[String(dNLAll[n][iNid2])] = Number(dNLAll[n][iNGia2]) || 0;
      }
      var dCTAll = shCT2.getDataRange().getValues();
      if (dCTAll.length > 1) {
        var cCT2 = _buildColMap_(dCTAll[0]);
        var iCidM = _col_(cCT2, ['Mã món', 'menu_id'], 1);
        var iCNl  = _col_(cCT2, ['Mã nguyên liệu', 'ingredient_id'], 3);
        var iCSL  = _col_(cCT2, ['Số lượng', 'so_luong'], 4);
        for (var c2 = 1; c2 < dCTAll.length; c2++) {
          var mid = String(dCTAll[c2][iCidM] || '');
          if (!mid) continue;
          var sl = Number(dCTAll[c2][iCSL]) || 0;
          var gnl = nlPriceMap[String(dCTAll[c2][iCNl] || '')] || 0;
          costMap[mid] = (costMap[mid] || 0) + sl * gnl;
        }
      }
    }

    // M-17.9: Build map giá CN override từ sheet GiaBanCN
    var priceOverride = {}; // { menu_id: gia_ban_cn }
    if (branchId) {
      var gbcnSheet = ss.getSheetByName('GiaBanCN');
      if (gbcnSheet) {
        var gbcnData = gbcnSheet.getDataRange().getValues();
        if (gbcnData.length > 1) {
          var gbcnCol = _buildColMap_(gbcnData[0]);
          var iGMid    = _col_(gbcnCol, ['Mã món', 'menu_id'], 1);
          var iGBranch = _col_(gbcnCol, ['Mã chi nhánh', 'branch_id'], 2);
          var iGGia    = _col_(gbcnCol, ['Giá bán (đ)', 'Giá bán', 'price'], 3);
          var iGAct    = _col_(gbcnCol, ['Hoạt động', 'Active'], 4);
          for (var g = 1; g < gbcnData.length; g++) {
            var gr = gbcnData[g];
            if (_isFalsy_(gr[iGAct])) continue;
            if (String(gr[iGBranch]) !== String(branchId)) continue;
            var gid = String(gr[iGMid] || '');
            if (!gid) continue;
            priceOverride[gid] = Number(gr[iGGia]) || 0;
          }
        }
      }
    }

    var col = _buildColMap_(menuData[0]);
    var iId    = _col_(col, ['SKU', 'Mã', 'ID', 'id'], 0);
    var iTen   = _col_(col, ['Tên món', 'Tên', 'Name'], 1);
    var iNhom  = _col_(col, ['Nhóm', 'Category', 'Tên danh mục'], 2);
    var iGia   = _col_(col, ['Giá bán (đ)', 'Giá bán', 'Price'], 3);
    var iDvt   = _col_(col, ['Đơn vị', 'ĐVT', 'Unit'], 4);
    var iAct   = _col_(col, ['Hoạt động', 'Active'], 5);
    var iMota  = _col_(col, ['Mô tả', 'Description'], 6);
    var iMaDm  = _col_(col, ['Mã danh mục', 'category_id'], 8);
    var iCost  = _col_(col, ['Giá vốn (đ)', 'Giá vốn', 'Cost'], 9);
    var iAnh   = _col_(col, ['Ảnh', 'Image', 'image_url'], 10);
    var iCre   = _col_(col, ['Ngày tạo', 'Created at'], 11);

    var items = [];
    for (var i = 1; i < menuData.length; i++) {
      var row = menuData[i];
      if (!row[iId]) continue;
      if (_isFalsy_(row[iAct])) continue;

      var nhomText = String(row[iNhom] || '');
      // Nếu khách chưa điền "Mã danh mục" → dùng "Nhóm" làm category_id để filter UI vẫn work
      var maDm = row[iMaDm] ? String(row[iMaDm]) : nhomText;

      var menuId = String(row[iId]);
      var giaMaster = Number(row[iGia]) || 0;
      // M-17.9: nếu có override theo CN → dùng giá CN; không → giá master
      var giaFinal = priceOverride[menuId] != null ? priceOverride[menuId] : giaMaster;
      // M-17.13: ưu tiên giá vốn compute từ CongThucMon, fallback cột Menu.Giá vốn
      var giaVonMenu = Number(row[iCost]) || 0;
      var giaVonFinal = costMap[menuId] != null && costMap[menuId] > 0 ? costMap[menuId] : giaVonMenu;
      var item = {
        id:           menuId,
        ten:          String(row[iTen] || ''),
        name:         String(row[iTen] || ''),
        nhom:         nhomText,
        ma_danh_muc:  maDm,
        category_id:  maDm,
        gia_ban:      giaFinal,
        price:        giaFinal,
        gia_ban_master: giaMaster,
        gia_theo_cn:  priceOverride[menuId] != null,
        gia_von:      giaVonFinal,
        cost:         giaVonFinal,
        gia_von_master: giaVonMenu,
        gia_von_tu_ct:  costMap[menuId] != null && costMap[menuId] > 0,
        dvt:          String(row[iDvt] || ''),
        unit:         String(row[iDvt] || ''),
        anh_url:      String(row[iAnh] || ''),
        image_url:    String(row[iAnh] || ''),
        mo_ta:        String(row[iMota] || ''),
        description:  String(row[iMota] || ''),
        emoji:        '',
        is_active:    true,
        created_at:   row[iCre] || ''
      };

      if (categoryId && item.ma_danh_muc !== categoryId && item.nhom !== categoryId) continue;
      if (search && item.ten.toLowerCase().indexOf(search) === -1) continue;

      items.push(item);
    }

    var categories = [];
    var dmSheet = ss.getSheetByName('DanhMuc');
    if (dmSheet) {
      var dmData = dmSheet.getDataRange().getValues();
      if (dmData.length > 0) {
        var dmCol = _buildColMap_(dmData[0]);
        var dmId   = _col_(dmCol, ['Mã', 'ID', 'id'], 0);
        var dmName = _col_(dmCol, ['Tên danh mục', 'Tên', 'Name'], 1);
        var dmIcon = _col_(dmCol, ['Biểu tượng', 'Icon'], 2);
        var dmSort = _col_(dmCol, ['Thứ tự', 'Sort'], 3);
        var dmAct  = _col_(dmCol, ['Hoạt động', 'Active'], 4);
        for (var j = 1; j < dmData.length; j++) {
          var d = dmData[j];
          if (!d[dmId]) continue;
          if (_isFalsy_(d[dmAct])) continue;
          categories.push({
            id:         String(d[dmId]),
            name:       String(d[dmName] || ''),
            ten:        String(d[dmName] || ''),
            icon:       String(d[dmIcon] || ''),
            sort_order: Number(d[dmSort]) || 0,
            is_active:  true
          });
        }
        categories.sort(function (a, b) { return a.sort_order - b.sort_order; });
      }
    }

    // Fallback: nếu DanhMuc trống → tự build categories từ cột "Nhóm" trong Menu
    if (categories.length === 0 && items.length > 0) {
      var seen = {};
      items.forEach(function (it) {
        var key = it.nhom || 'Khác';
        if (!seen[key]) {
          seen[key] = true;
          categories.push({ id: key, name: key, ten: key, icon: '', sort_order: categories.length, is_active: true });
        }
      });
    }

    return {
      items: items,
      categories: categories,
      total: items.length,
      sheet_id: ss.getId(),
      source: 'sheet'
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy công thức + giá vốn 1 món (gọi backend cost engine — logic ẨN VPS).
 * @param {string} menuItemId
 * @returns {Object} { menu_name, gia_ban, ingredients: [{ten, so_luong, don_vi, thanh_tien}], tong_gia_von }
 */
function pos_getRecipeCost(menuItemId) {
  if (!menuItemId) return { error: 'Thiếu menuItemId' };
  // M-17.13: Ưu tiên đọc Sheet (CongThucMon + KhoNguyenLieu) — Sheet=SoT
  // Backend NestJS chỉ là cache; nếu fail vẫn có data từ Sheet.
  try {
    var fromSheet = sheet_getRecipeCost(menuItemId);
    if (fromSheet && !fromSheet.error && fromSheet.ingredients && fromSheet.ingredients.length > 0) {
      return fromSheet;
    }
    // Fallback backend
    try {
      return apiGet('/v1/pos/cost/recipe/' + menuItemId);
    } catch (e) {
      if (e.code === 404) {
        // Trả luôn data Sheet (kể cả ingredients rỗng) để UI biết "Chưa có công thức"
        return fromSheet || { error: 'Chưa có công thức cho món này' };
      }
      return fromSheet || { error: e.message };
    }
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * M-17.13: Compute giá vốn từ sheet CongThucMon + KhoNguyenLieu.
 * @param {string} menuId
 * @returns {Object} { menu_name, gia_ban, ingredients:[{ten, so_luong, don_vi, gia_nl, thanh_tien}], tong_gia_von, source:'sheet' }
 */
function sheet_getRecipeCost(menuId) {
  try {
    var ss = SpreadsheetApp.getActive();
    // 1. Lấy thông tin món từ Menu
    var shM = ss.getSheetByName('Menu');
    if (!shM) return { error: 'Sheet Menu chưa khởi tạo' };
    var dM = shM.getDataRange().getValues();
    var cM = _buildColMap_(dM[0] || []);
    var iMid  = _col_(cM, ['SKU', 'Mã', 'id'], 0);
    var iMten = _col_(cM, ['Tên món', 'name'], 1);
    var iMgia = _col_(cM, ['Giá bán (đ)', 'price'], 3);
    var menuName = '', giaBan = 0, found = false;
    for (var i = 1; i < dM.length; i++) {
      if (String(dM[i][iMid]) === String(menuId)) {
        menuName = String(dM[i][iMten] || '');
        giaBan = Number(dM[i][iMgia]) || 0;
        found = true;
        break;
      }
    }
    if (!found) return { error: 'Món ' + menuId + ' không tồn tại trong Menu' };

    // 2. Đọc CongThucMon lọc theo Mã món
    var shCT = ss.getSheetByName('CongThucMon');
    if (!shCT) return { menu_name: menuName, gia_ban: giaBan, ingredients: [], tong_gia_von: 0, source: 'sheet' };
    var dCT = shCT.getDataRange().getValues();
    if (dCT.length < 2) return { menu_name: menuName, gia_ban: giaBan, ingredients: [], tong_gia_von: 0, source: 'sheet' };
    var cCT = _buildColMap_(dCT[0]);
    var iCid   = _col_(cCT, ['Mã món', 'menu_id'], 1);
    var iLoai  = _col_(cCT, ['Loại', 'loai'], 2);
    var iNlid  = _col_(cCT, ['Mã nguyên liệu', 'ingredient_id'], 3);
    var iSL    = _col_(cCT, ['Số lượng', 'so_luong'], 4);
    var iDV    = _col_(cCT, ['Đơn vị', 'don_vi'], 5);

    var lines = [];
    for (var j = 1; j < dCT.length; j++) {
      var row = dCT[j];
      if (String(row[iCid]) !== String(menuId)) continue;
      lines.push({
        loai: String(row[iLoai] || 'NL').toLowerCase(),
        nl_id: String(row[iNlid] || ''),
        so_luong: Number(row[iSL]) || 0,
        don_vi: String(row[iDV] || '')
      });
    }
    if (!lines.length) return { menu_name: menuName, gia_ban: giaBan, ingredients: [], tong_gia_von: 0, source: 'sheet' };

    // 3. Build map giá NL từ KhoNguyenLieu
    var shNL = ss.getSheetByName('KhoNguyenLieu');
    var nlMap = {}; // {nl_id: {ten, gia_tb, don_vi}}
    if (shNL) {
      var dNL = shNL.getDataRange().getValues();
      var cNL = _buildColMap_(dNL[0] || []);
      var iNid = _col_(cNL, ['Mã', 'id'], 0);
      var iNTen= _col_(cNL, ['Tên', 'name'], 1);
      var iNDV = _col_(cNL, ['Đơn vị', 'don_vi'], 2);
      var iNGia= _col_(cNL, ['Giá nhập TB (đ)', 'Giá nhập', 'gia_nhap_tb', 'gia_tb'], 4);
      for (var k = 1; k < dNL.length; k++) {
        var rNL = dNL[k];
        if (!rNL[iNid]) continue;
        nlMap[String(rNL[iNid])] = {
          ten: String(rNL[iNTen] || ''),
          gia: Number(rNL[iNGia]) || 0,
          don_vi: String(rNL[iNDV] || '')
        };
      }
    }

    // 4. Compute thanh_tien mỗi line + tổng giá vốn
    var ingredients = lines.map(function(l) {
      var nl = nlMap[l.nl_id] || { ten: l.nl_id, gia: 0, don_vi: l.don_vi };
      var thanhTien = l.so_luong * nl.gia;
      return {
        ten: nl.ten || l.nl_id,
        so_luong: l.so_luong,
        don_vi: l.don_vi || nl.don_vi,
        gia_nl: nl.gia,
        thanh_tien: thanhTien,
        loai: l.loai
      };
    });
    var tongGiaVon = ingredients.reduce(function(s, it) { return s + it.thanh_tien; }, 0);

    return {
      menu_name: menuName,
      gia_ban: giaBan,
      ingredients: ingredients,
      tong_gia_von: tongGiaVon,
      source: 'sheet'
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy options của 1 món (đường, đá, topping, size...)
 * @param {string} menuItemId
 * @returns {Array} [{ group_code, group_name, group_type, required, choices }]
 */
function pos_getMenuOptions(menuItemId) {
  try {
    return apiGet('/v1/pos/menu/' + menuItemId + '/options');
  } catch (e) {
    return { error: e.message };
  }
}

// === MENU CRUD ===

/**
 * Tạo món mới + ghi vào sheet Menu
 * @param {Object} data - { ten, gia_ban, mo_ta, category_id, ... }
 * @returns {Object} menu item từ backend
 */
function pos_createMenuItem(data) {
  try {
    var result = apiPost('/v1/pos/menu', {
      ten:        data.ten || data.name,
      giaBan:     data.gia_ban || data.giaBan || data.price,
      mota:       data.mo_ta || data.mota || data.description,
      categoryId: data.category_id || data.categoryId,
      sortOrder:  data.sort_order || 0,
      isActive:   true,
      isAvailable: true
    });
    // Sync vào sheet Menu
    if (result && result.id) {
      sheetSync_appendRow('Menu', {
        id:          result.id,
        name:        result.ten,
        category_id: result.categoryId || result.category_id || '',
        price:       result.giaBan || result.gia_ban || 0,
        cost:        result.giaVon || result.gia_von || 0,
        unit:        result.unit || 'Ly',
        image_url:   result.image_url || '',
        is_active:   true,
        description: result.mo_ta || '',
        created_at:  new Date().toISOString()
      });
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Cập nhật món + sync sheet Menu
 * @param {string} menuItemId
 * @param {Object} data - partial update fields
 * @returns {Object} menu item đã cập nhật
 */
function pos_updateMenuItem(menuItemId, data) {
  try {
    if (!menuItemId) return { error: 'menuItemId bat buoc' };
    var payload = {};
    if (data.ten    !== undefined) payload.ten    = data.ten;
    if (data.name   !== undefined) payload.name   = data.name;
    if (data.gia_ban !== undefined) payload.giaBan = data.gia_ban;
    if (data.giaBan !== undefined) payload.giaBan  = data.giaBan;
    if (data.price  !== undefined) payload.price   = data.price;
    if (data.mo_ta  !== undefined) payload.mota    = data.mo_ta;
    if (data.mota   !== undefined) payload.mota    = data.mota;
    if (data.category_id !== undefined) payload.categoryId = data.category_id;
    if (data.isActive    !== undefined) payload.isActive    = data.isActive;
    if (data.isAvailable !== undefined) payload.isAvailable = data.isAvailable;

    var result = apiPatch('/v1/pos/menu/' + menuItemId, payload);

    // Sync vào sheet Menu (partial update)
    if (result && result.id) {
      var syncData = {};
      if (result.ten)    syncData.name   = result.ten;
      if (result.giaBan) syncData.price  = result.giaBan;
      if (result.giaVon) syncData.cost   = result.giaVon;
      if (result.mo_ta)  syncData.description = result.mo_ta;
      if (result.categoryId) syncData.category_id = result.categoryId;
      syncData.is_active = result.isActive !== undefined ? result.isActive : true;
      sheetSync_updateRow('Menu', result.id, syncData);
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Soft delete món + sync sheet Menu (is_deleted=true)
 * @param {string} menuItemId
 * @returns {Object} { id, deleted }
 */
function pos_deleteMenuItem(menuItemId) {
  try {
    if (!menuItemId) return { error: 'menuItemId bat buoc' };
    var result = apiDelete('/v1/pos/menu/' + menuItemId);
    // Soft delete trong sheet Menu — đánh dấu is_active=false + is_deleted=true
    sheetSync_updateRow('Menu', menuItemId, { is_active: false });
    sheetSync_deleteRow('Menu', menuItemId);
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// === ORDERS ===

/**
 * Tạo đơn hàng mới
 * @param {Object} orderData - { branch_id, items, promotion_codes, note, phuong_thuc_thanh_toan, wallet_id }
 *   items: [{ menu_item_id, qty, options: [{ choice_id, value_text }] }]
 * @returns {Object} { order_id, total, discount, final_total, items, gifts }
 */
function pos_createOrder(orderData) {
  try {
    if (!orderData.items || orderData.items.length === 0) {
      return { error: 'Giỏ hàng trống. Thêm món trước khi thanh toán.' };
    }
    orderData.branch_id = orderData.branch_id || getActiveBranch();
    return apiPost('/v1/pos/orders', orderData);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Kiểm tra & áp dụng mã khuyến mãi
 * @param {string} orderId
 * @param {string} promoCode
 * @returns {Object} { discount, final_total, promo_name, gifts }
 */
function pos_applyPromo(orderId, promoCode) {
  try {
    return apiPost('/v1/pos/orders/' + orderId + '/apply-promo', {
      promo_code: promoCode
    });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Thanh toán đơn hàng (chuyển trạng thái → hoan_thanh)
 * @param {string} orderId
 * @param {Object} paymentData - { wallet_id, so_tien_nhan, ghi_chu }
 * @returns {Object} { success, tien_thua, invoice_url }
 */
function pos_checkout(orderId, paymentData) {
  try {
    var snap = paymentData && paymentData._cart_snapshot ? paymentData._cart_snapshot : null;
    var sendPayload = {};
    Object.keys(paymentData || {}).forEach(function(k) { if (k !== '_cart_snapshot') sendPayload[k] = paymentData[k]; });

    var res = null, backendErr = null;
    try {
      res = apiPost('/v1/pos/orders/' + orderId + '/checkout', sendPayload);
    } catch (e) {
      backendErr = e.message;
    }

    // M-17.8: Ghi Sheet (DonHang + ChiTietDon + ThanhToan + LogDiem)
    // Sheet = source of truth → luôn ghi kể cả khi backend fail (offline-friendly)
    if (snap) {
      try {
        _writeCheckoutToSheets_(orderId, snap, paymentData, res || {});
      } catch (sheetErr) {
        Logger.log('pos_checkout sheet write err: ' + sheetErr.message);
      }
    }

    if (backendErr && !snap) return { error: backendErr };
    if (backendErr && snap) {
      // Backend fail nhưng đã ghi sheet → trả tien_thua tính từ snapshot
      var thua = Math.max(0, (paymentData.so_tien_nhan || 0) - (snap.total || 0));
      return { success: true, tien_thua: thua, tong_tien: snap.total, ma_don: orderId, _offline: true };
    }
    return res;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Ghi snapshot checkout vào 4 sheets: DonHang, ChiTietDon, ThanhToan, LogDiem
 * Idempotent: nếu Mã đơn đã có → skip để không trùng.
 */
function _writeCheckoutToSheets_(orderId, snap, payment, result) {
  var ss = SpreadsheetApp.getActive();
  var now = new Date();
  var nowIso = now.toISOString();
  var branchId = snap.branch_id || '';
  var customerId = snap.customer_id || '';
  var subtotal = snap.subtotal || 0;
  var discount = snap.discount || 0;
  var tax = snap.tax || 0;
  var total = snap.total || (subtotal - discount + tax);
  var tienNhan = payment.so_tien_nhan || total;
  var hinhThuc = payment.wallet_id || 'tien_mat';

  // 1) DonHang — check duplicate
  var sh = ss.getSheetByName('DonHang');
  if (sh) {
    var data = sh.getDataRange().getValues();
    var col = _buildColMap_(data[0] || []);
    var iId = _col_(col, ['Mã đơn', 'order_id', 'Mã'], 0);
    var dup = false;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]) === String(orderId)) { dup = true; break; }
    }
    if (!dup) {
      var headers = data[0] || [];
      var rowMap = {
        'Mã đơn': orderId, 'order_id': orderId, 'Mã': orderId,
        'Ngày giờ': now, 'created_at': nowIso, 'Ngày tạo': now,
        'Khách': snap.customer_name || '', 'customer_name': snap.customer_name || '',
        'Bàn/Phòng': snap.ban || '',
        'Tổng tiền (đ)': total, 'Tổng tiền': total, 'total': total,
        'Giảm': discount, 'Giảm giá (đ)': discount, 'Giảm giá': discount, 'discount': discount,
        'Thanh toán': hinhThuc, 'Hình thức TT': hinhThuc, 'phuong_thuc_tt': hinhThuc,
        'Trạng thái': 'hoan_thanh', 'status': 'hoan_thanh',
        'Nhân viên': snap.nv_name || '', 'employee_name': snap.nv_name || '',
        'Mã chi nhánh': branchId, 'branch_id': branchId,
        'Mã khách': customerId, 'customer_id': customerId,
        'Mã người dùng': snap.nv_id || '', 'user_id': snap.nv_id || '',
        'Tạm tính (đ)': subtotal, 'Tạm tính': subtotal, 'subtotal': subtotal,
        'Thuế (đ)': tax, 'Thuế': tax, 'tax': tax,
        'Mã khuyến mãi': snap.promo_code || '', 'promo_code': snap.promo_code || '',
        'Điểm dùng': snap.diem_su_dung || 0, 'diem_su_dung': snap.diem_su_dung || 0,
        'Ghi chú': payment.ghi_chu || '', 'note': payment.ghi_chu || '',
        'Kênh bán': 'POS', 'channel': 'POS'
      };
      var row = headers.map(function(h) { return rowMap[String(h).trim()] != null ? rowMap[String(h).trim()] : ''; });
      sh.appendRow(row);
    }
  }

  // 2) ChiTietDon
  var sh2 = ss.getSheetByName('ChiTietDon');
  if (sh2 && snap.items && snap.items.length) {
    var d2 = sh2.getDataRange().getValues();
    var h2 = d2[0] || [];
    (snap.items || []).forEach(function(it, idx) {
      var detailId = orderId + '-' + (idx + 1);
      var rm = {
        'Mã': detailId, 'id': detailId,
        'Mã đơn': orderId, 'order_id': orderId,
        'Mã chi nhánh': branchId, 'branch_id': branchId,
        'Mã món': it.menu_id || it.id || '', 'menu_id': it.menu_id || it.id || '',
        'Tên món': it.name || it.ten || '', 'menu_name': it.name || it.ten || '',
        'Giá bán (đ)': it.price || it.gia_ban || 0, 'price': it.price || it.gia_ban || 0,
        'Giá vốn (đ)': it.cost || 0, 'cost': it.cost || 0,
        'Số lượng': it.qty || 1, 'quantity': it.qty || 1,
        'Tạm tính (đ)': it.total || ((it.price || 0) * (it.qty || 1)), 'subtotal': it.total || 0,
        'Trạng thái': 'hoan_thanh', 'status': 'hoan_thanh',
        'Ghi chú': it.note || '',
        'Ngày tạo': now, 'created_at': nowIso
      };
      var rr = h2.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
      sh2.appendRow(rr);
    });
  }

  // 3) ThanhToan
  var sh3 = ss.getSheetByName('ThanhToan');
  if (sh3) {
    var d3 = sh3.getDataRange().getValues();
    var h3 = d3[0] || [];
    var payId = orderId + '-PAY';
    var rm3 = {
      'Mã': payId, 'id': payId,
      'Mã đơn': orderId, 'order_id': orderId,
      'Hình thức': hinhThuc, 'method': hinhThuc,
      'Số tiền (đ)': total, 'amount': total,
      'Ngày': now, 'created_at': nowIso,
      'Ghi chú': payment.ghi_chu || '',
      'Mã chi nhánh': branchId, 'branch_id': branchId
    };
    var rr3 = h3.map(function(h) { return rm3[String(h).trim()] != null ? rm3[String(h).trim()] : ''; });
    sh3.appendRow(rr3);
  }

  // 4) ThuChi — ghi 1 dòng "Thu" cho mỗi đơn POS
  var shTC = ss.getSheetByName('ThuChi');
  if (shTC) {
    var dTC = shTC.getDataRange().getValues();
    var hTC = dTC[0] || [];
    var tcId = 'TC-' + orderId;
    var pmMap = { tien_mat:'Tiền mặt', chuyen_khoan:'Chuyển khoản', momo:'Momo', vnpay:'VNPay' };
    var rmTC = {
      'Mã': tcId, 'id': tcId,
      'Ngày': now.toISOString().slice(0, 10), 'ngay': now.toISOString().slice(0, 10),
      'Loại': 'Thu', 'loai': 'Thu',
      'Danh mục': 'Bán hàng POS', 'Hạng mục': 'Bán hàng POS', 'danh_muc': 'Bán hàng POS',
      'Số tiền (đ)': total, 'so_tien': total,
      'Hình thức': pmMap[hinhThuc] || hinhThuc, 'Phương thức': pmMap[hinhThuc] || hinhThuc, 'phuong_thuc': pmMap[hinhThuc] || hinhThuc,
      'Mô tả': 'Đơn POS ' + orderId + (snap.customer_name ? ' — ' + snap.customer_name : ''),
      'Ghi chú': 'Đơn POS ' + orderId,
      'Mã chi nhánh': branchId, 'branch_id': branchId,
      'Người tạo': snap.nv_name || snap.nv_id || 'POS', 'Người thực hiện': snap.nv_name || snap.nv_id || 'POS', 'created_by': snap.nv_id || '',
      'Ngày tạo': now, 'created_at': nowIso,
      'Chứng từ': orderId
    };
    var rrTC = hTC.map(function(h) { return rmTC[String(h).trim()] != null ? rmTC[String(h).trim()] : ''; });
    // Idempotent: skip nếu đã có Mã = tcId
    var dupTC = false;
    var iTcId = _col_(_buildColMap_(hTC), ['Mã', 'id'], 0);
    for (var t = 1; t < dTC.length; t++) {
      if (String(dTC[t][iTcId]) === tcId) { dupTC = true; break; }
    }
    if (!dupTC) shTC.appendRow(rrTC);
  }

  // 5) LogDiem — chỉ khi có khách + có điểm tích/dùng
  if (customerId) {
    var sh4 = ss.getSheetByName('LogDiem');
    if (sh4) {
      var d4 = sh4.getDataRange().getValues();
      var h4 = d4[0] || [];
      // Tích điểm: 1% tổng đơn (sau giảm) — quy ước mặc định
      var diemTich = Math.floor(total / 100);
      var diemDung = snap.diem_su_dung || 0;
      if (diemTich > 0) {
        var logId1 = orderId + '-DT';
        var rm4 = {
          'Mã': logId1, 'id': logId1,
          'Mã khách': customerId, 'customer_id': customerId,
          'Mã đơn': orderId, 'order_id': orderId,
          'Loại': 'tich', 'type': 'tich',
          'Điểm': diemTich, 'points': diemTich,
          'Mô tả': 'Tích điểm đơn ' + orderId,
          'Ngày': now, 'created_at': nowIso
        };
        sh4.appendRow(h4.map(function(h){ return rm4[String(h).trim()] != null ? rm4[String(h).trim()] : ''; }));
      }
      if (diemDung > 0) {
        var logId2 = orderId + '-DD';
        var rm5 = {
          'Mã': logId2, 'id': logId2,
          'Mã khách': customerId, 'customer_id': customerId,
          'Mã đơn': orderId, 'order_id': orderId,
          'Loại': 'dung', 'type': 'dung',
          'Điểm': -diemDung, 'points': -diemDung,
          'Mô tả': 'Dùng điểm đơn ' + orderId,
          'Ngày': now, 'created_at': nowIso
        };
        sh4.appendRow(h4.map(function(h){ return rm5[String(h).trim()] != null ? rm5[String(h).trim()] : ''; }));
      }
    }
  }
}

// Helpers _buildColMap_ + _col_ đã định nghĩa ở đầu file (line 44/56).

/**
 * Huỷ đơn hàng
 * @param {string} orderId
 * @param {string} lyDo
 * @returns {Object} { success }
 */
function pos_cancelOrder(orderId, lyDo) {
  try {
    return apiPatch('/v1/pos/orders/' + orderId + '/cancel', { ly_do: lyDo });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy lịch sử đơn hàng hôm nay
 * @param {Object} params - { branch_id, from, to, status, page }
 * @returns {Object} { orders: [], total, tong_tien }
 */
function pos_getOrders(params) {
  // Đọc Sheet DonHang trực tiếp (Sheet = source of truth)
  params = params || {};
  if (!params.from) {
    var today = new Date();
    params.from = today.toISOString().slice(0, 10);
  }
  return sheet_getOrders(params);
}

// === KHÁCH HÀNG VIP ===

/**
 * Tìm khách VIP theo SĐT (khi nhập SĐT lúc thanh toán)
 * @param {string} sdt
 * @returns {Object|null} { id, ten, hang_vip, diem, uu_dai_hien_tai }
 */
function pos_findCustomer(sdt) {
  try {
    return apiGet('/v1/pos/customers/lookup', { sdt: sdt });
  } catch (e) {
    if (e.code === 404) return null;
    return { error: e.message };
  }
}

/**
 * Tra cứu hoặc tạo khách hàng theo SĐT (upsert).
 * - Nếu đã có trong sheet KhachHang → trả thẳng từ sheet (nhanh hơn)
 * - Nếu chưa có → gọi backend POST /v1/pos/customers → ghi sheet
 *
 * @param {string} phone - SĐT khách
 * @param {string} [name] - Tên khách (dùng khi tạo mới)
 * @returns {Object} customer data hoặc { error }
 */
function pos_lookupCustomer(phone, name) {
  try {
    if (!phone) return { error: 'SĐT bat buoc' };

    // Thử tìm trong sheet trước (offline-friendly)
    var fromSheet = sheetSync_findByKey('KhachHang', 'phone', phone);
    if (fromSheet && fromSheet.id) {
      return {
        id:     fromSheet.id,
        ten:    fromSheet.name,
        phone:  fromSheet.phone,
        points: fromSheet.points || 0,
        hang:   fromSheet.hang || 'Thuong',
        _source: 'sheet'
      };
    }

    // Gọi backend lookup theo SĐT
    var existing = null;
    try {
      existing = apiGet('/v1/pos/customers/lookup', { sdt: phone });
    } catch (e) {
      // 404 = chưa có → tiếp tục tạo mới. Lỗi khác thì throw lại.
      if (e && e.statusCode !== 404) throw e;
    }

    if (existing && existing.id) {
      var cust = existing;
      // Ghi/cập nhật vào sheet KhachHang
      sheetSync_updateRow('KhachHang', cust.phone || cust.id, {
        id:          cust.id,
        name:        cust.ten,
        phone:       cust.phone,
        email:       '',
        points:      cust.points || cust.diemVip || 0,
        total_spent: cust.tongChiTieu || cust.totalSpent || 0,
        hang:        cust.hangVip || cust.hang || 'THUONG',
        created_at:  cust.createdAt || new Date().toISOString()
      });
      return {
        id:     cust.id,
        ten:    cust.ten,
        phone:  cust.phone,
        points: cust.points || cust.diemVip || 0,
        hang:   cust.hang || cust.hangVip || 'THUONG',
        _source: 'backend'
      };
    }

    // Tạo mới nếu chưa có
    var newCust = apiPost('/v1/pos/customers', {
      ten:   name || ('Khach ' + phone),
      phone: phone
    });

    if (newCust && newCust.id) {
      sheetSync_appendRow('KhachHang', {
        id:     newCust.id,
        name:   newCust.ten,
        phone:  newCust.phone || phone,
        email:  '',
        points: 0,
        total_spent: 0,
        hang:   'THUONG',
        created_at: new Date().toISOString()
      });
    }
    return {
      id:     newCust.id,
      ten:    newCust.ten,
      phone:  newCust.phone,
      points: 0,
      hang:   'THUONG',
      _source: 'created'
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Đổi điểm thành tiền giảm.
 * Ghi log vào sheet LogDiem.
 *
 * @param {string} customerId - UUID khách hàng
 * @param {number} points - Số điểm đổi (phải là bội số 100)
 * @param {string} [orderId] - ID đơn hàng tham chiếu (optional)
 * @returns {Object} { soTienGiam } hoặc { error }
 */
function pos_redeemPoints(customerId, points, orderId) {
  try {
    if (!customerId) return { error: 'customerId bat buoc' };
    if (!points || points <= 0) return { error: 'So diem phai > 0' };

    var result = apiPost('/v1/pos/customers/' + customerId + '/redeem-points', {
      points: points
    });

    if (result && result.soTienGiam !== undefined) {
      // Ghi log vào sheet LogDiem
      sheetSync_appendRow('LogDiem', {
        id:          Utilities.getUuid(),
        customer_id: customerId,
        loai:        'doi_diem',
        diem:        -points,
        ly_do:       'Doi ' + points + ' diem lay ' + result.soTienGiam + 'đ giam gia',
        order_id:    orderId || '',
        ngay:        new Date().toISOString()
      });

      // Cập nhật điểm trong sheet KhachHang
      // Không biết phone → update theo id (dùng sheetSync_findByKey rồi update)
      var custRow = sheetSync_findByKey('KhachHang', 'id', customerId);
      if (custRow) {
        var newPoints = (custRow.points || 0) - points;
        sheetSync_updateRow('KhachHang', custRow.phone, { points: newPoints });
      }
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// === IN HOÁ ĐƠN ===

/**
 * Lấy dữ liệu để render bill (trả HTML string hoặc data)
 * @param {string} orderId
 * @returns {Object} bill data để render
 */
function pos_getBillData(orderId) {
  try {
    return apiGet('/v1/pos/orders/' + orderId + '/bill');
  } catch (e) {
    return { error: e.message };
  }
}

// === BÁOCÁO NHANH (POS dashboard) ===

/**
 * Lấy tóm tắt doanh thu hôm nay cho header POS
 * @returns {Object} { tong_don, tong_tien, so_don_hoan_thanh, so_don_huy }
 */
function pos_getTodaySummary() {
  try {
    var branchId = getActiveBranch();
    return apiGet('/v1/pos/dashboard/today', { branch_id: branchId });
  } catch (e) {
    // Endpoint dashboard/today chưa code (Phase 2) → trả empty thay vì throw
    // để KHÔNG hiện lỗi "Không tìm thấy dữ liệu" trên POS dashboard
    return {
      tong_don: 0,
      tong_tien: 0,
      so_don_hoan_thanh: 0,
      so_don_huy: 0,
      doanh_thu: 0,
      _placeholder: true
    };
  }
}

/**
 * Lấy danh sách ví / tài khoản tài chính cho POS thanh toán.
 * @returns {Array} list wallet — empty nếu chưa setup
 */
function fin_getWallets() {
  try {
    return apiGet('/v1/finance/wallets');
  } catch (e) {
    // Endpoint yêu cầu admin JWT, Apps Script chỉ có license key → 401
    // Trả empty array để POS UI fallback "Tiền mặt" mặc định
    return [];
  }
}

// ══════════════════════════════════════════════════════════════════════
// MODULE 11: In hoá đơn (Print Bill)
// ══════════════════════════════════════════════════════════════════════

/**
 * Module 11 — In hoá đơn 80mm thermal.
 * Gọi backend GET /pos/orders/:id/print → lấy HTML → mở modal để Letri Cmd+P.
 *
 * @param {string} orderId - UUID đơn hàng
 * @param {Object} [shopInfo] - { shop_name, shop_addr, shop_phone }
 */
function pos_printBill(orderId, shopInfo) {
  try {
    if (!orderId) {
      SpreadsheetApp.getUi().alert('Lỗi', 'Thiếu mã đơn hàng', SpreadsheetApp.getUi().ButtonSet.OK);
      return;
    }

    var shopName  = (shopInfo && shopInfo.shop_name)  || 'Wecha';
    var shopAddr  = (shopInfo && shopInfo.shop_addr)   || '';
    var shopPhone = (shopInfo && shopInfo.shop_phone)  || '';

    var baseUrl = _getApiUrl_();
    var printUrl = baseUrl + '/pos/orders/' + orderId + '/print'
      + '?shop_name=' + encodeURIComponent(shopName)
      + '&shop_addr=' + encodeURIComponent(shopAddr)
      + '&shop_phone=' + encodeURIComponent(shopPhone);

    // Fetch HTML từ backend
    var response = UrlFetchApp.fetch(printUrl, {
      method: 'GET',
      headers: {
        'X-License-Key': getLicenseKey() || '',
        'Accept': 'text/html'
      },
      muteHttpExceptions: true
    });

    if (response.getResponseCode() !== 200) {
      SpreadsheetApp.getUi().alert('Lỗi', 'Không tải được hoá đơn: ' + response.getResponseCode(), SpreadsheetApp.getUi().ButtonSet.OK);
      return;
    }

    var html = response.getContentText('UTF-8');

    // Mở modal để user in (Cmd+P)
    var output = HtmlService.createHtmlOutput(html)
      .setWidth(420)
      .setHeight(600)
      .setTitle('In hoá đơn — Nhấn Cmd+P để in');

    SpreadsheetApp.getUi().showModalDialog(output, '🖨️ In hoá đơn');

  } catch (e) {
    Logger.log('pos_printBill ERROR: ' + e.message);
    SpreadsheetApp.getUi().alert('Lỗi in hoá đơn', e.message, SpreadsheetApp.getUi().ButtonSet.OK);
  }
}

// ══════════════════════════════════════════════════════════════════════
// MODULE 12: Cài đặt chi nhánh (CaiDatCN)
// ══════════════════════════════════════════════════════════════════════

/**
 * Lấy cài đặt chi nhánh.
 * @param {string} branchId
 * @return {Object} { receipt_header, receipt_footer, printer_type, tax_enabled, point_enabled }
 */
function cn_getSettings(branchId) {
  try {
    if (!branchId) branchId = getActiveBranch();
    return apiGet('/v1/admin/branches/' + branchId + '/settings');
  } catch (e) {
    Logger.log('cn_getSettings ERROR: ' + e.message);
    return { error: e.message };
  }
}

/**
 * Lưu cài đặt chi nhánh.
 * @param {string} branchId
 * @param {Object} data - { receipt_header, receipt_footer, printer_type, tax_enabled, point_enabled }
 * @return {Object} { success }
 */
function cn_saveSettings(branchId, data) {
  try {
    if (!branchId) branchId = getActiveBranch();
    return apiPatch('/v1/admin/branches/' + branchId + '/settings', {
      receiptHeader: data.receipt_header || null,
      receiptFooter: data.receipt_footer || null,
      printerType:   data.printer_type   || '80mm',
      taxEnabled:    !!data.tax_enabled,
      pointEnabled:  data.point_enabled !== false
    });
  } catch (e) {
    Logger.log('cn_saveSettings ERROR: ' + e.message);
    return { error: e.message };
  }
}

// ══════════════════════════════════════════════════════════════════════
// MODULE 13: Giá bán chi nhánh (GiaBanCN)
// ══════════════════════════════════════════════════════════════════════

/**
 * Lấy giá override của 1 món tại từng chi nhánh.
 * @param {string} menuItemId
 * @return {Array} [{ branch_id, gia_ban_override, is_active }]
 */
function menu_getBranchPrices(menuItemId) {
  try {
    return apiGet('/v1/pos/menu/' + menuItemId + '/branch-prices');
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Set giá override cho 1 chi nhánh.
 * @param {string} menuItemId
 * @param {string} branchId
 * @param {number} giaBanOverride - 0 = xoá override
 * @return {Object}
 */
function menu_setBranchPrice(menuItemId, branchId, giaBanOverride) {
  try {
    var result = apiPatch('/v1/pos/menu/' + menuItemId + '/branch-prices', {
      branch_id:        branchId,
      gia_ban_override: giaBanOverride || 0
    });

    // Sync sheet GiaBanCN
    if (result && !result.deleted) {
      sheetSync_upsertRow('GiaBanCN', 'menu_branch_key', menuItemId + '_' + branchId, {
        menu_branch_key:  menuItemId + '_' + branchId,
        menu_item_id:     menuItemId,
        branch_id:        branchId,
        gia_ban_override: giaBanOverride,
        updated_at:       new Date().toISOString()
      });
    }

    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// ══════════════════════════════════════════════════════════════════════
// MODULE 14: Điều chuyển kho
// ══════════════════════════════════════════════════════════════════════

/**
 * Tạo phiếu điều chuyển kho giữa chi nhánh.
 * @param {Object} data - { from_branch_id, to_branch_id, items: [{item_id, item_type, so_luong, don_vi}], ghi_chu? }
 * @return {Object} { transfer, items }
 */
function kho_dieuChuyen(data) {
  try {
    if (!data || !data.from_branch_id || !data.to_branch_id || !data.items || !data.items.length) {
      return { error: 'Thiếu thông tin điều chuyển: from_branch_id, to_branch_id, items' };
    }

    var payload = {
      fromBranchId: data.from_branch_id,
      toBranchId:   data.to_branch_id,
      items: data.items.map(function(i) {
        return {
          itemId:   i.item_id || i.itemId,
          itemType: i.item_type || i.itemType || 'nguyen_lieu',
          soLuong:  Number(i.so_luong || i.soLuong || 0),
          donVi:    i.don_vi || i.donVi || 'kg'
        };
      }),
      ghiChu: data.ghi_chu || ''
    };

    var result = callApi('POST', '/v1/pos/inventory/transfer', payload);

    // Sync sheet DieuChuyenKho (header)
    if (result && result.transfer) {
      var t = result.transfer;
      sheetSync_appendRow('DieuChuyenKho', {
        id:             t.id,
        ma_phieu:       t.maPhieu || t.ma_phieu,
        from_branch_id: t.fromBranchId || t.from_branch_id,
        to_branch_id:   t.toBranchId   || t.to_branch_id,
        trang_thai:     t.trangThai || 'hoan_thanh',
        ghi_chu:        t.ghi_chu || '',
        created_at:     t.createdAt || new Date().toISOString()
      });

      // Chi tiết
      var items = result.items || [];
      items.forEach(function(item) {
        sheetSync_appendRow('CTDieuChuyen', {
          id:          item.id,
          transfer_id: item.transferId || t.id,
          item_id:     item.itemId,
          item_type:   item.itemType,
          so_luong:    item.soLuong,
          don_vi:      item.donVi
        });
      });
    }

    return result;
  } catch (e) {
    Logger.log('kho_dieuChuyen ERROR: ' + e.message);
    return { error: e.message };
  }
}

/**
 * Lịch sử điều chuyển kho.
 * @param {number} [page=1]
 * @return {Object} { data: [], total }
 */
function kho_lichSuDieuChuyen(page) {
  try {
    return apiGet('/v1/pos/inventory/transfer', { page: page || 1, limit: 50 });
  } catch (e) {
    return { error: e.message };
  }
}

// ══════════════════════════════════════════════════════════════════════
// MODULE 15: Công thức + Cost
// ══════════════════════════════════════════════════════════════════════

/**
 * Lấy công thức món.
 * @param {string} menuItemId
 * @return {Array} recipe entries
 */
function menu_getRecipe(menuItemId) {
  try {
    return apiGet('/v1/pos/menu/' + menuItemId + '/options'); // Tạm dùng endpoint có sẵn
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lưu công thức món.
 * @param {string} menuItemId
 * @param {Array} recipe - [{ item_type: 'NL'|'BTP', item_id, so_luong, don_vi }]
 * @return {Object}
 */
function menu_saveRecipe(menuItemId, recipe) {
  try {
    if (!menuItemId) return { error: 'Thiếu menuItemId' };
    var payload = {
      recipe: (recipe || []).map(function(r) {
        return {
          itemType: r.item_type || r.loai || 'NL',
          itemId:   r.item_id || r.id_thanh_phan,
          soLuong:  Number(r.so_luong || 0),
          donVi:    r.don_vi || 'ml'
        };
      })
    };

    var result = apiPatch('/v1/pos/menu/' + menuItemId + '/recipe', payload);

    // Sync sheet CongThucMon
    if (result !== undefined) {
      (payload.recipe || []).forEach(function(r) {
        sheetSync_appendRow('CongThucMon', {
          menu_id:       menuItemId,
          item_type:     r.itemType,
          ingredient_id: r.itemId,
          so_luong:      r.soLuong,
          don_vi:        r.donVi,
          updated_at:    new Date().toISOString()
        });
      });
    }

    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy giá vốn + lợi nhuận cho menu item.
 * Hiển thị trong UI Menu: giá vốn tính từ backend CostService.
 *
 * @param {string} menuItemId
 * @return {Object} { cost_per_cup, margin_percent, ... }
 */
function menu_getCostInfo(menuItemId) {
  try {
    return apiGet('/v1/pos/menu/' + menuItemId);
  } catch (e) {
    return { error: e.message };
  }
}
