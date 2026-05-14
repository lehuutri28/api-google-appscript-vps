/**
 * SheetIO.gs — Đọc/ghi Sheet TRỰC TIẾP cho các module
 *
 * Letri 9/5/2026 chốt: "Sheet khách = source of truth, Backend Wecha CHỈ
 * giữ license + tracking + logic ẨN VPS". Vì vậy data đơn giản (KH, KM,
 * ThuChi, Kho) đọc thẳng Sheet — không cần backend round-trip.
 *
 * Logic phức tạp (cost engine, tax, recipe, promotion apply) vẫn gọi VPS.
 */

// =====================================================================
// KHÁCH HÀNG VIP
// =====================================================================

/**
 * Lấy list khách + thống kê (tổng / mới tháng / tổng điểm / DT).
 * @param {Object} params - { tier?: 'dong'|'bac'|'vang'|'bachkim', limit? }
 * @returns {Object} { items: [], total, new_this_month, total_points_issued, total_vip_revenue }
 */
function sheet_getCustomers(params) {
  try {
    params = params || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, items: [] };
    var sh = r.ss.getSheetByName('KhachHang');
    if (!sh) return { items: [], total: 0, new_this_month: 0, total_points_issued: 0, total_vip_revenue: 0 };

    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [], total: 0, new_this_month: 0, total_points_issued: 0, total_vip_revenue: 0 };
    var col = _buildColMap_(data[0]);
    // Resilient với schema CŨ (Mã KH/Họ tên/SĐT/Hạng/Sinh nhật) — chưa chạy KhoiTao migrate
    var iId    = _col_(col, ['Mã', 'Mã KH', 'id'], 0);
    var iTen   = _col_(col, ['Tên', 'Họ tên', 'name'], 1);
    var iSdt   = _col_(col, ['Số điện thoại', 'SĐT', 'phone'], 2);
    var iEmail = _col_(col, ['Email', 'email'], 3);
    var iDiem  = _col_(col, ['Điểm tích luỹ', 'Điểm', 'points'], 4);
    var iSpent = _col_(col, ['Tổng chi tiêu (đ)', 'Tổng chi tiêu', 'total_spent'], 5);
    var iHang  = _col_(col, ['Hạng VIP', 'Hạng', 'hang'], 6);
    var iCre   = _col_(col, ['Ngày tạo', 'created_at'], 8);
    var iNote  = _col_(col, ['Ghi chú', 'ghi_chu'], 9);
    var iBranch= _col_(col, ['Mã chi nhánh', 'branch_id'], 7);
    var iBday  = _col_(col, ['Ngày sinh', 'Sinh nhật', 'birthday', 'ngay_sinh'], -1);
    var iAddr  = _col_(col, ['Địa chỉ', 'Address', 'address', 'dia_chi'], -1);

    // Edge case schema gộp 15 cột (Mã KH ở col 0, Mã ở col 8) → ưu tiên cột có data
    // Detect: nếu cột "Mã" tìm được khác 0 và cột 0 cũng là "Mã KH" có data → giữ col 0 (Mã KH)
    if (data.length > 1 && data[1]) {
      var row1 = data[1];
      // Nếu iId trỏ đến cột rỗng còn col 0 có data dạng "KH..." → fallback col 0
      if (iId > 0 && (!row1[iId] || String(row1[iId]).trim() === '') && row1[0] && /^KH/i.test(String(row1[0]))) {
        iId = 0;
      }
      // Nếu iTen trỏ cột rỗng còn col 1 có text → fallback
      if (iTen > 1 && (!row1[iTen] || String(row1[iTen]).trim() === '') && row1[1]) {
        iTen = 1;
      }
      // Nếu iSdt trỏ cột rỗng còn col 2 có số → fallback
      if (iSdt > 2 && (!row1[iSdt] || String(row1[iSdt]).trim() === '') && row1[2]) {
        iSdt = 2;
      }
    }

    // Map hạng → tier slug
    function _tier(hang) {
      var h = String(hang || '').toLowerCase();
      if (h.indexOf('kim') >= 0 || h.indexOf('bach') >= 0 || h === 'bachkim' || h === 'diamond') return 'bachkim';
      if (h.indexOf('vàng') >= 0 || h.indexOf('vang') >= 0 || h === 'gold') return 'vang';
      if (h.indexOf('bạc') >= 0 || h.indexOf('bac') >= 0 || h === 'silver') return 'bac';
      return 'dong';
    }

    var items = [];
    var totalPoints = 0, totalRevenue = 0, newThisMonth = 0;
    var nowMonth = new Date();
    var firstOfMonth = new Date(nowMonth.getFullYear(), nowMonth.getMonth(), 1).toISOString();

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      var tier = _tier(row[iHang]);
      if (params.tier && tier !== params.tier) continue;

      var diem = Number(row[iDiem]) || 0;
      var spent = Number(row[iSpent]) || 0;
      totalPoints += diem;
      totalRevenue += spent;

      var creIso = row[iCre] instanceof Date ? row[iCre].toISOString() : String(row[iCre] || '');
      if (creIso >= firstOfMonth) newThisMonth++;

      // Parse ngày sinh: support Date object, ISO string, dd/MM/yyyy
      var bdayRaw = iBday >= 0 ? row[iBday] : '';
      var bdayIso = '';
      if (bdayRaw instanceof Date) {
        bdayIso = bdayRaw.toISOString().slice(0, 10);
      } else if (bdayRaw) {
        var s = String(bdayRaw).trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(s)) bdayIso = s.slice(0, 10);
        else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
          var p = s.split('/');
          bdayIso = p[2] + '-' + (p[1].length === 1 ? '0' + p[1] : p[1]) + '-' + (p[0].length === 1 ? '0' + p[0] : p[0]);
        }
      }
      // Check sinh nhật hôm nay (so MM-DD)
      var todayMD = nowMonth.toISOString().slice(5, 10); // MM-DD
      var bdayMD = bdayIso ? bdayIso.slice(5, 10) : '';
      var isBirthdayToday = !!(bdayMD && bdayMD === todayMD);

      items.push({
        id:        String(row[iId]),
        ten:       String(row[iTen] || ''),
        sdt:       String(row[iSdt] || ''),
        email:     String(row[iEmail] || ''),
        diem:      diem,
        tong_chi_tieu: spent,
        hang_vip:  tier,
        hang:      String(row[iHang] || 'Thường'),
        ghi_chu:   String(row[iNote] || ''),
        branch_id: String(row[iBranch] || ''),
        created_at: creIso,
        ngay_sinh: bdayIso,
        dia_chi:   iAddr >= 0 ? String(row[iAddr] || '') : '',
        address:   iAddr >= 0 ? String(row[iAddr] || '') : '',
        is_birthday_today: isBirthdayToday,
        lan_cuoi_mua: ''
      });
    }
    if (params.limit) items = items.slice(0, params.limit);
    return {
      items: items,
      total: items.length,
      new_this_month: newThisMonth,
      total_points_issued: totalPoints,
      total_vip_revenue: totalRevenue
    };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

/**
 * Tìm khách theo SĐT — trả về full info để POS auto-fill.
 * @param {string} sdt
 * @returns {Object} { id, ten, sdt, diem, tong_chi_tieu, hang_vip, hang } hoặc null
 */
function sheet_findCustomerByPhone(sdt) {
  try {
    if (!sdt) return null;
    var sdtClean = String(sdt).replace(/[^0-9]/g, '');
    if (sdtClean.length < 9) return null;

    var list = sheet_getCustomers({});
    if (list.error) return { error: list.error };
    var match = (list.items || []).filter(function(kh) {
      var p = String(kh.sdt || '').replace(/[^0-9]/g, '');
      return p === sdtClean || p === '0' + sdtClean.replace(/^0/, '') ||
             ('0' + p) === sdtClean || p.replace(/^0/, '') === sdtClean.replace(/^0/, '');
    })[0];
    return match || null;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Detail 1 khách + lịch sử điểm (đọc Sheet LogDiem).
 * @param {string} customerId
 */
function sheet_getCustomerDetail(customerId) {
  try {
    if (!customerId) return { error: 'Thiếu customerId' };
    var list = sheet_getCustomers({});
    if (list.error) return list;
    var kh = (list.items || []).filter(function(x) { return x.id === customerId; })[0];
    if (!kh) return { error: 'Không tìm thấy khách ' + customerId };

    // Đếm số đơn của KH từ Sheet DonHang
    var orders = _readDonHang_(null, null, null) || [];
    var soDon = orders.filter(function(o) { return o.customer_id === customerId; }).length;

    // LogDiem
    var r = _openSheetForReading_();
    var pointHistory = [];
    if (!r.error) {
      var ldSh = r.ss.getSheetByName('LogDiem');
      if (ldSh) {
        var data = ldSh.getDataRange().getValues();
        if (data.length >= 2) {
          var col = _buildColMap_(data[0]);
          var iCust = _col_(col, ['Mã khách', 'customer_id'], 1);
          var iLoai = _col_(col, ['Loại', 'loai'], 2);
          var iDiem = _col_(col, ['Điểm', 'diem'], 3);
          var iLyDo = _col_(col, ['Lý do', 'ly_do'], 4);
          var iNgay = _col_(col, ['Ngày', 'ngay'], 6);
          for (var i = 1; i < data.length; i++) {
            var row = data[i];
            if (String(row[iCust]) !== String(customerId)) continue;
            var diem = Number(row[iDiem]) || 0;
            var loai = String(row[iLoai] || '').toLowerCase();
            pointHistory.push({
              loai:  loai,
              delta: loai === 'tru' || loai === 'minus' ? -diem : diem,
              mo_ta: String(row[iLyDo] || ''),
              ngay:  row[iNgay] || ''
            });
          }
          pointHistory.sort(function(a, b) { return a.ngay > b.ngay ? -1 : 1; });
        }
      }
    }

    kh.so_don = soDon;
    kh.point_history = pointHistory;
    return kh;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Tạo khách mới — ghi Sheet KhachHang.
 * @param {Object} data - { ten, sdt, email?, ngay_sinh? }
 */
function sheet_createCustomer(data) {
  try {
    data = data || {};
    if (!data.ten || !data.sdt) return { error: 'Thiếu tên hoặc SĐT.' };
    var sdtClean = String(data.sdt).replace(/[^0-9]/g, '');
    if (sdtClean.length < 10 || sdtClean.length > 11) return { error: 'SĐT phải 10-11 số.' };

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('KhachHang');
    // Auto-init Sheet nếu chưa có (với header chuẩn 11 cột)
    if (!sh) {
      sh = r.ss.insertSheet('KhachHang');
      sh.getRange(1, 1, 1, 11).setValues([[
        'Mã', 'Tên', 'Số điện thoại', 'Email',
        'Điểm tích luỹ', 'Tổng chi tiêu (đ)', 'Hạng VIP', 'Mã chi nhánh',
        'Ngày tạo', 'Ghi chú', 'Địa chỉ'
      ]]).setFontWeight('bold').setBackground('#4CAF50').setFontColor('#FFFFFF');
      sh.setFrozenRows(1);
    }

    var data0 = sh.getDataRange().getValues();
    var col = _buildColMap_(data0[0]);
    var iSdt   = _col_(col, ['Số điện thoại', 'phone'], 2);
    var iEmail = _col_(col, ['Email', 'email'], 3);
    var iDiem  = _col_(col, ['Điểm tích luỹ', 'Điểm', 'points'], 4);
    var iSpent = _col_(col, ['Tổng chi tiêu (đ)', 'Tổng chi tiêu', 'total_spent'], 5);
    var iHang  = _col_(col, ['Hạng VIP', 'hang'], 6);
    var iBranch= _col_(col, ['Mã chi nhánh', 'branch_id'], 7);
    var iCre   = _col_(col, ['Ngày tạo', 'created_at'], 8);
    var iNote  = _col_(col, ['Ghi chú', 'ghi_chu'], 9);
    var iBday  = _col_(col, ['Ngày sinh', 'birthday', 'ngay_sinh'], -1);
    var iAddr  = _col_(col, ['Địa chỉ', 'address', 'dia_chi'], -1);

    // Check trùng SĐT
    for (var i = 1; i < data0.length; i++) {
      if (String(data0[i][iSdt]).replace(/[^0-9]/g, '') === sdtClean) {
        return { error: 'SĐT ' + sdtClean + ' đã có khách: ' + data0[i][1] };
      }
    }

    // Auto-add cột "Ngày sinh" nếu sheet chưa có
    if (iBday < 0) {
      var lastCol = sh.getLastColumn();
      sh.getRange(1, lastCol + 1).setValue('Ngày sinh');
      iBday = lastCol;
    }
    // Auto-add cột "Địa chỉ" nếu sheet chưa có
    if (iAddr < 0) {
      var lastCol2 = sh.getLastColumn();
      sh.getRange(1, lastCol2 + 1).setValue('Địa chỉ');
      iAddr = lastCol2;
    }

    var newId = 'KH' + Date.now().toString().slice(-8);

    // Validate hạng VIP — chỉ cho 4 giá trị
    var hangValid = ['Thường', 'Bạc', 'Vàng', 'Bạch Kim'];
    var hangInput = String(data.hang || data.hang_vip || 'Thường').trim();
    if (hangValid.indexOf(hangInput) === -1) {
      // Map slug → label nếu cần
      var slugMap = { dong: 'Thường', bac: 'Bạc', vang: 'Vàng', bachkim: 'Bạch Kim' };
      hangInput = slugMap[hangInput.toLowerCase()] || 'Thường';
    }

    var diemInit = Math.max(0, Math.floor(Number(data.diem_init || data.diem || 0)));

    // Build row theo header order — pre-fill empty
    var totalCols = sh.getLastColumn();
    var rowArr = new Array(totalCols).fill('');
    rowArr[0] = newId;
    rowArr[1] = data.ten;
    rowArr[iSdt]   = sdtClean;
    rowArr[iEmail] = data.email || '';
    rowArr[iDiem]  = diemInit;
    rowArr[iSpent] = 0;
    rowArr[iHang]  = hangInput;
    rowArr[iBranch]= data.branch_id || '';
    rowArr[iCre]   = new Date().toISOString();
    rowArr[iNote]  = data.ghi_chu || data.note || '';
    rowArr[iBday]  = data.ngay_sinh || data.birthday || '';
    rowArr[iAddr]  = data.dia_chi || data.address || '';

    sh.appendRow(rowArr);
    return { success: true, id: newId, ten: data.ten, hang: hangInput, diem: diemInit };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy list khách có sinh nhật HÔM NAY (so MM-DD).
 * Dùng cho POS hiển thị banner chúc mừng + ưu đãi sinh nhật.
 */
function sheet_getBirthdayToday() {
  try {
    var list = sheet_getCustomers({});
    if (list.error) return { items: [] };
    var items = (list.items || []).filter(function(kh) { return kh.is_birthday_today; });
    return { items: items, total: items.length };
  } catch (e) {
    return { items: [] };
  }
}

// =====================================================================
// KHUYẾN MÃI
// =====================================================================

function sheet_getPromotions(params) {
  try {
    params = params || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, data: [] };
    var sh = r.ss.getSheetByName('KhuyenMai');
    if (!sh) return { data: [], total: 0 };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { data: [], total: 0 };
    var col = _buildColMap_(data[0]);
    // M-17.58: alias schema cũ (Mã KM/Tên chương trình/Min đơn/Hạn dùng/Lượt dùng)
    // M-18.2: ưu tiên 'Mã KM' (cột A) trước 'Mã' (cột alias rỗng sau merge schema)
    var iId    = _col_(col, ['Mã KM', 'Mã', 'id'], 0);
    var iTen   = _col_(col, ['Tên khuyến mãi', 'Tên chương trình', 'Tên KM', 'ten_km'], 1);
    var iLoai  = _col_(col, ['Loại', 'loai'], 2);
    var iGT    = _col_(col, ['Giá trị', 'gia_tri'], 3);
    var iMinO  = _col_(col, ['Đơn tối thiểu (đ)', 'Min đơn (đ)', 'min_order'], 4);
    var iMaxD  = _col_(col, ['Giảm tối đa (đ)', 'max_discount'], 5);
    var iAct   = _col_(col, ['Hoạt động', 'is_active'], 6);
    var iStart = _col_(col, ['Ngày bắt đầu', 'ngay_bat_dau'], 7);
    var iEnd   = _col_(col, ['Ngày kết thúc', 'Hạn dùng', 'ngay_ket_thuc'], 8);
    var iDesc  = _col_(col, ['Mô tả', 'description'], 9);
    var iMax   = _col_(col, ['Lượt tối đa', 'so_lan_toi_da'], 10);
    var iUsed  = _col_(col, ['Đã dùng', 'Lượt dùng', 'da_su_dung'], 11);
    var iStatus= _col_(col, ['Trạng thái', 'trang_thai'], 12);

    var arr = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      if (params.activeOnly && _isFalsy_(row[iAct])) continue;
      arr.push({
        id:           String(row[iId]),
        ten_km:       String(row[iTen] || ''),
        loai:         String(row[iLoai] || ''),
        gia_tri:      Number(row[iGT]) || 0,
        valuePct:     Number(row[iGT]) || 0,
        valueAmount:  Number(row[iGT]) || 0,
        min_order:    Number(row[iMinO]) || 0,
        max_discount: Number(row[iMaxD]) || 0,
        is_active:    !_isFalsy_(row[iAct]),
        ngay_bat_dau: row[iStart] || '',
        ngay_ket_thuc:row[iEnd] || '',
        description:  String(row[iDesc] || ''),
        so_lan_toi_da:Number(row[iMax]) || 0,
        da_su_dung:   Number(row[iUsed]) || 0,
        trang_thai:   String(row[iStatus] || 'active')
      });
    }
    return { data: arr, total: arr.length };
  } catch (e) {
    return { error: e.message, data: [] };
  }
}

function sheet_createPromotion(data) {
  try {
    data = data || {};
    if (!data.ten_km) return { error: 'Thiếu tên KM.' };
    if (!data.loai) return { error: 'Thiếu loại KM.' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('KhuyenMai');
    if (!sh) return { error: 'Sheet "KhuyenMai" chưa có.' };
    var newId = 'KM' + Date.now().toString().slice(-8);
    sh.appendRow([
      newId, data.ten_km, data.loai,
      Number(data.gia_tri) || 0,
      Number(data.min_order) || 0,
      Number(data.max_discount) || 0,
      true,
      data.ngay_bat_dau || '',
      data.ngay_ket_thuc || '',
      data.description || data.mo_ta || '',
      Number(data.so_lan_toi_da) || 0,
      0,
      'active',
      data.branch_id || '',
      data.kenh_ap_dung || 'all',
      typeof data.dieu_kien === 'object' ? JSON.stringify(data.dieu_kien) : (data.dieu_kien || '')
    ]);
    return { success: true, id: newId, ten_km: data.ten_km };
  } catch (e) {
    return { error: e.message };
  }
}

// =====================================================================
// THU CHI
// =====================================================================

function sheet_getThuChi(params) {
  try {
    params = params || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, data: [] };
    var sh = r.ss.getSheetByName('ThuChi');
    if (!sh) return { data: [], tong_thu: 0, tong_chi: 0, so_du: 0 };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { data: [], tong_thu: 0, tong_chi: 0, so_du: 0 };
    var col = _buildColMap_(data[0]);
    var iId   = _col_(col, ['Mã', 'id'], 0);
    var iNgay = _col_(col, ['Ngày', 'ngay'], 1);
    var iLoai = _col_(col, ['Loại', 'loai'], 2);
    var iCat  = _col_(col, ['Danh mục', 'danh_muc'], 3);
    var iMota = _col_(col, ['Mô tả', 'mo_ta'], 4);
    var iAmt  = _col_(col, ['Số tiền (đ)', 'so_tien'], 5);
    var iPM   = _col_(col, ['Hình thức', 'phuong_thuc'], 6);
    var iCre  = _col_(col, ['Ngày tạo', 'created_at'], 9);

    var fromIso = params.from ? params.from + 'T00:00:00' : null;
    var toIso   = params.to   ? params.to   + 'T23:59:59' : null;
    var arr = [];
    var tongThu = 0, tongChi = 0;
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      var ngay = row[iNgay] instanceof Date ? row[iNgay].toISOString() : String(row[iNgay] || '');
      if (fromIso && ngay < fromIso) continue;
      if (toIso   && ngay > toIso)   continue;
      var loai = String(row[iLoai] || '').toLowerCase();
      var amt  = Number(row[iAmt]) || 0;
      if (loai === 'thu' || loai === 'income') tongThu += amt;
      else if (loai === 'chi' || loai === 'expense') tongChi += amt;
      arr.push({
        id:          String(row[iId]),
        ngay:        ngay,
        loai:        loai,
        danh_muc:    String(row[iCat] || ''),
        mo_ta:       String(row[iMota] || ''),
        so_tien:     amt,
        phuong_thuc: String(row[iPM] || '')
      });
    }
    arr.sort(function(a, b) { return a.ngay > b.ngay ? -1 : 1; });
    return { data: arr, tong_thu: tongThu, tong_chi: tongChi, so_du: tongThu - tongChi };
  } catch (e) {
    return { error: e.message, data: [] };
  }
}

function sheet_createThuChi(data) {
  try {
    data = data || {};
    if (!data.loai || !data.so_tien) return { error: 'Thiếu loại hoặc số tiền.' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ThuChi');
    if (!sh) return { error: 'Sheet "ThuChi" chưa có.' };
    var newId = 'TC' + Date.now().toString().slice(-8);
    var now = new Date();
    sh.appendRow([
      newId,
      data.ngay || now.toISOString().slice(0, 10),
      data.loai,
      data.danh_muc || '',
      data.mo_ta || '',
      Number(data.so_tien) || 0,
      data.phuong_thuc || 'tien_mat',
      data.branch_id || '',
      data.created_by || '',
      now.toISOString()
    ]);
    return { success: true, id: newId };
  } catch (e) {
    return { error: e.message };
  }
}

// =====================================================================
// KHO NGUYÊN LIỆU + BTP
// =====================================================================

function sheet_getInventory(branchId) {
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, nl: [], btp: [] };
    var nl = _readInvSheet_(r.ss, 'KhoNguyenLieu', branchId);
    var btp = _readInvSheet_(r.ss, 'KhoBTP', branchId);
    var totalValue = 0, lowCount = 0, outCount = 0;
    nl.concat(btp).forEach(function(it) {
      totalValue += (it.ton_kho || 0) * (it.don_gia_tb || it.gia_thanh || 0);
      if ((it.ton_kho || 0) <= 0) outCount++;
      else if ((it.ton_kho || 0) <= (it.ton_toi_thieu || 0)) lowCount++;
    });
    return {
      nl: nl,
      btp: btp,
      total: nl.length + btp.length,
      total_value: totalValue,
      low_stock_count: lowCount,
      out_of_stock_count: outCount
    };
  } catch (e) {
    return { error: e.message, nl: [], btp: [] };
  }
}

function _readInvSheet_(ss, sheetName, branchId) {
  var sh = ss.getSheetByName(sheetName);
  if (!sh) return [];
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  var col = _buildColMap_(data[0]);
  var iId    = _col_(col, ['Mã', 'id'], 0);
  var iTen   = _col_(col, ['Tên', 'name', 'ten'], 1);
  var iDvt   = _col_(col, ['Đơn vị', 'don_vi', 'unit'], 2);
  var iTon   = _col_(col, ['Tồn hiện tại', 'Tồn', 'ton_kho'], 3);
  var iGia   = _col_(col, ['Giá nhập TB (đ)', 'Giá thành (đ)', 'don_gia_tb', 'gia_thanh'], 4);
  var iNguong= _col_(col, ['Ngưỡng cảnh báo', 'ton_toi_thieu', 'nguong_canh_bao'], 5);
  var iBranch= _col_(col, ['Mã chi nhánh', 'branch_id'], 6);
  var arr = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[iId]) continue;
    if (branchId && branchId !== 'ALL' && String(row[iBranch]) !== String(branchId)) continue;
    arr.push({
      id:        String(row[iId]),
      ten:       String(row[iTen] || ''),
      name:      String(row[iTen] || ''),
      don_vi:    String(row[iDvt] || ''),
      unit:      String(row[iDvt] || ''),
      ton_kho:   Number(row[iTon]) || 0,
      tonKho:    Number(row[iTon]) || 0,
      don_gia_tb: Number(row[iGia]) || 0,
      donGiaTb:  Number(row[iGia]) || 0,
      gia_thanh: Number(row[iGia]) || 0,
      ton_toi_thieu: Number(row[iNguong]) || 0,
      tonToiThieu:   Number(row[iNguong]) || 0,
      branch_id: String(row[iBranch] || '')
    });
  }
  return arr;
}

function sheet_alertLowStock(branchId) {
  var inv = sheet_getInventory(branchId);
  if (inv.error) return { error: inv.error };
  function _filter(arr) {
    return arr.filter(function(it) {
      return (it.ton_kho || 0) <= (it.ton_toi_thieu || 0);
    });
  }
  return {
    nguyenLieu: _filter(inv.nl || []),
    btp:        _filter(inv.btp || [])
  };
}

// =====================================================================
// ĐƠN HÀNG
// =====================================================================

// =====================================================================
// ĐƠN CHỜ THANH TOÁN (Save Pending Order — port POS cũ _posSaveAsPending)
// Lưu cart + KH + KM + Note + PM vào Sheet "DonChoTT" để load lại sau
// =====================================================================

function _ensurePendingSheet_(ss) {
  var sh = ss.getSheetByName('DonChoTT');
  if (!sh) {
    sh = ss.insertSheet('DonChoTT');
    sh.getRange(1, 1, 1, 9).setValues([[
      'Mã đơn', 'Ngày tạo', 'Mã khách', 'Tên khách', 'SĐT khách',
      'Cart JSON', 'Ghi chú', 'Tổng tiền (đ)', 'Trạng thái'
    ]]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/**
 * Lưu đơn tạm vào Sheet DonChoTT.
 * @param {Object} payload - { cart, customer, note, total, branch_id }
 *   cart: [{ item_id, ten, gia_ban, qty, options, ghi_chu }]
 *   customer: { id, ten, sdt } | null
 * @returns {Object} { success, order_id }
 */
function sheet_savePendingOrder(payload) {
  // M-17.20: Click món đã auto ghi DonHang+ChiTietDon (M-17.17). Hàm này giờ chỉ
  // ensure draft tồn tại + add các item từ cart payload (cho legacy frontend).
  try {
    payload = payload || {};
    if (!payload.cart || !payload.cart.length) return { error: 'Giỏ hàng trống' };
    var cust = payload.customer || {};
    // Tạo draft mới (mỗi lần Lưu tạm = đơn mới)
    var draft = sheet_orderDraftCreate({
      branch_id: payload.branch_id || '',
      customer_id: String(cust.id || ''),
      customer_name: String(cust.ten || ''),
      note: payload.note || ''
    });
    if (draft.error) return draft;
    var orderId = draft.order_id;
    payload.cart.forEach(function(c) {
      sheet_orderDraftAddItem(orderId, {
        menu_id: (c.item && c.item.id) || c.item_id || c.id || '',
        name: (c.item && c.item.ten) || c.ten || '',
        price: c.unit_price || c.gia_ban || 0,
        cost: (c.item && c.item.gia_von) || 0,
        qty: c.qty || 1,
        branch_id: payload.branch_id || ''
      });
    });
    return { success: true, order_id: orderId };
  } catch (e) {
    return { error: e.message };
  }
}

/** Lấy list đơn chờ thanh toán (dùng cho popup mount POS). */
function sheet_getPendingOrders() {
  // M-17.20: đọc đơn tạm trực tiếp từ DonHang.Trạng thái='cho_thanh_toan' + ChiTietDon
  // (KHÔNG còn dùng sheet DonChoTT — flow M-17.17 click món tự ghi DonHang ngay)
  try {
    var ss = SpreadsheetApp.getActive();
    var shO = ss.getSheetByName('DonHang');
    if (!shO) return { items: [] };
    var dO = shO.getDataRange().getValues();
    if (dO.length < 2) return { items: [] };
    var cO = _buildColMap_(dO[0]);
    var iId    = _col_(cO, ['Mã đơn', 'order_id'], 0);
    var iCre   = _col_(cO, ['Ngày giờ', 'Ngày tạo', 'created_at'], 1);
    var iCust  = _col_(cO, ['Mã khách', 'customer_id'], -1);
    var iCName = _col_(cO, ['Khách', 'customer_name'], -1);
    var iBranch= _col_(cO, ['Mã chi nhánh', 'branch_id'], -1);
    var iTotal = _col_(cO, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
    var iStatus= _col_(cO, ['Trạng thái', 'status'], 7);
    var iNote  = _col_(cO, ['Ghi chú', 'note'], -1);
    var iPm    = _col_(cO, ['Hình thức TT', 'Thanh toán', 'phuong_thuc_tt'], -1);
    var iDiem  = _col_(cO, ['Điểm dùng'], -1);

    // Lọc orders cho_thanh_toan
    var pendingOrders = [];
    for (var i = 1; i < dO.length; i++) {
      if (!dO[i][iId]) continue;
      var st = String(dO[i][iStatus] || '').toLowerCase();
      if (st !== 'cho_thanh_toan') continue;
      pendingOrders.push({ row: dO[i], idx: i });
    }
    if (!pendingOrders.length) return { items: [], total: 0 };

    // Đọc ChiTietDon group theo Mã đơn
    var shCT = ss.getSheetByName('ChiTietDon');
    var ctMap = {}; // {orderId: [items]}
    if (shCT) {
      var dCT = shCT.getDataRange().getValues();
      if (dCT.length > 1) {
        var cCT = _buildColMap_(dCT[0]);
        var iCOrd = _col_(cCT, ['Mã đơn', 'order_id'], 1);
        var iCMid = _col_(cCT, ['Mã món', 'menu_id'], 3);
        var iCTen = _col_(cCT, ['Tên món', 'menu_name'], 4);
        var iCGia = _col_(cCT, ['Giá bán (đ)', 'price'], 5);
        var iCQty = _col_(cCT, ['Số lượng', 'quantity'], 7);
        var iCSub = _col_(cCT, ['Tạm tính (đ)', 'subtotal'], 8);
        var iCCt  = _col_(cCT, ['Mã', 'id'], 0);
        for (var k = 1; k < dCT.length; k++) {
          var oid = String(dCT[k][iCOrd] || '');
          if (!oid) continue;
          if (!ctMap[oid]) ctMap[oid] = [];
          ctMap[oid].push({
            ct_id: String(dCT[k][iCCt] || ''),
            item_id: String(dCT[k][iCMid] || ''),
            id: String(dCT[k][iCMid] || ''),
            ten: String(dCT[k][iCTen] || ''),
            qty: Number(dCT[k][iCQty]) || 1,
            gia_ban: Number(dCT[k][iCGia]) || 0,
            unit_price: Number(dCT[k][iCGia]) || 0,
            line_total: Number(dCT[k][iCSub]) || 0,
            options: []
          });
        }
      }
    }

    // Build customer name map (lookup KhachHang nếu có customer_id)
    var custMap = {};
    var shKH = ss.getSheetByName('KhachHang');
    if (shKH) {
      var dKH = shKH.getDataRange().getValues();
      if (dKH.length > 1) {
        var cKH = _buildColMap_(dKH[0]);
        var iKHid = _col_(cKH, ['Mã', 'id'], 0);
        var iKHten = _col_(cKH, ['Tên', 'name'], 1);
        var iKHsdt = _col_(cKH, ['Số điện thoại', 'phone'], 2);
        for (var m = 1; m < dKH.length; m++) {
          var kid = String(dKH[m][iKHid] || '');
          if (kid) custMap[kid] = { ten: String(dKH[m][iKHten] || ''), sdt: String(dKH[m][iKHsdt] || '') };
        }
      }
    }

    var items = pendingOrders.map(function(po) {
      var row = po.row;
      var orderId = String(row[iId]);
      var custId = iCust >= 0 ? String(row[iCust] || '') : '';
      var custInfo = custId && custMap[custId] ? custMap[custId] : null;
      var custFallbackName = iCName >= 0 ? String(row[iCName] || '') : '';
      var cart = (ctMap[orderId] || []).map(function(it) {
        return {
          item: { id: it.item_id, ten: it.ten, gia_ban: it.gia_ban },
          item_id: it.item_id,
          ct_id: it.ct_id,
          qty: it.qty,
          unit_price: it.unit_price,
          gia_ban: it.gia_ban,
          ten: it.ten,
          options: []
        };
      });
      return {
        id:            orderId,
        ma_don:        orderId,
        order_id:      orderId,
        created_at:    row[iCre] instanceof Date ? row[iCre].toISOString() : String(row[iCre] || ''),
        customer_id:   custId,
        customer_ten:  (custInfo && custInfo.ten) || custFallbackName,
        customer_sdt:  (custInfo && custInfo.sdt) || '',
        cart:          cart,
        paymentMethod: (iPm >= 0 && row[iPm]) ? _pmToCode_(String(row[iPm])) : 'tien_mat',
        diemDung:      iDiem >= 0 ? (Number(row[iDiem]) || 0) : 0,
        branch_id:     iBranch >= 0 ? String(row[iBranch] || '') : '',
        note:          iNote >= 0 ? String(row[iNote] || '') : '',
        total:         Number(row[iTotal]) || 0,
        tong_tien:     Number(row[iTotal]) || 0,
        so_mon:        cart.reduce(function(s, c) { return s + (c.qty || 0); }, 0),
        trang_thai:    'cho_thanh_toan'
      };
    });
    items.sort(function(a, b) { return a.created_at < b.created_at ? 1 : -1; });
    return { items: items, total: items.length };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

/**
 * M-17.24: Tổng hợp doanh thu + số đơn theo CN + ca đang mở.
 * Đọc DonHang.status='hoan_thanh', filter branch_id + thời gian theo ca (hoặc today fallback).
 * @param {string} branchId
 * @returns {Object} { tong_don, tong_tien, doanh_thu, ca_id, ca_ten, since_iso }
 */
function sheet_getTodaySummary(branchId) {
  try {
    var ss = SpreadsheetApp.getActive();
    var shO = ss.getSheetByName('DonHang');
    if (!shO) return { tong_don: 0, tong_tien: 0, doanh_thu: 0 };
    var dO = shO.getDataRange().getValues();
    if (dO.length < 2) return { tong_don: 0, tong_tien: 0, doanh_thu: 0 };

    // Lấy ca đang mở của CN này (nếu có) để xác định mốc thời gian
    var caStart = null, caId = '', caTen = '';
    if (branchId) {
      var caInfo = (typeof sheet_caposCurrentOpen === 'function')
        ? sheet_caposCurrentOpen(branchId) : null;
      if (caInfo && caInfo.ca && caInfo.ca.tao_luc) {
        caStart = caInfo.ca.tao_luc instanceof Date
          ? caInfo.ca.tao_luc
          : new Date(caInfo.ca.tao_luc);
        caId = caInfo.ca.id || '';
        caTen = caInfo.ca.ten || '';
      }
    }
    // Fallback: today 00:00 nếu không có ca
    if (!caStart) {
      var t = new Date();
      caStart = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 0, 0, 0);
    }

    var col = _buildColMap_(dO[0]);
    var iId     = _col_(col, ['Mã đơn', 'order_id'], 0);
    var iCre    = _col_(col, ['Ngày giờ', 'Ngày tạo', 'created_at'], 1);
    var iBranch = _col_(col, ['Mã chi nhánh', 'branch_id'], -1);
    var iTotal  = _col_(col, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
    var iStatus = _col_(col, ['Trạng thái', 'status'], 7);

    var tongDon = 0, tongTien = 0;
    for (var i = 1; i < dO.length; i++) {
      var row = dO[i];
      if (!row[iId]) continue;
      var st = String(row[iStatus] || '').toLowerCase();
      if (st !== 'hoan_thanh') continue;
      if (branchId && iBranch >= 0 && String(row[iBranch] || '') !== String(branchId)) continue;
      var cre = row[iCre];
      var creDate = cre instanceof Date ? cre : new Date(cre);
      if (isNaN(creDate.getTime()) || creDate < caStart) continue;
      tongDon++;
      tongTien += Number(row[iTotal]) || 0;
    }

    return {
      tong_don:  tongDon,
      so_don:    tongDon,
      tong_tien: tongTien,
      doanh_thu: tongTien,
      revenue:   tongTien,
      ca_id:     caId,
      ca_ten:    caTen,
      branch_id: branchId,
      since_iso: caStart.toISOString()
    };
  } catch (e) {
    return { tong_don: 0, tong_tien: 0, doanh_thu: 0, _error: e.message };
  }
}

function _pmToCode_(vn) {
  var s = String(vn).toLowerCase();
  if (s.indexOf('chuyển') >= 0 || s.indexOf('ck') >= 0 || s === 'chuyen_khoan') return 'chuyen_khoan';
  if (s.indexOf('momo') >= 0) return 'momo';
  if (s.indexOf('vnpay') >= 0) return 'vnpay';
  return 'tien_mat';
}

/** M-17.20: Xoá đơn tạm = xoá DonHang + ChiTietDon (delegate sheet_orderDraftCancel) */
function sheet_deletePendingOrder(orderId) {
  if (!orderId) return { error: 'Thiếu orderId' };
  var r = sheet_orderDraftCancel(orderId);
  if (r && r.error) return r;
  return { success: true };
}

// =====================================================================
// NHÀ CUNG CẤP (NCC) — port POS cũ XuLyNhaCungCap.gs
// =====================================================================

function sheet_getSuppliers(params) {
  try {
    params = params || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, items: [] };
    var sh = r.ss.getSheetByName('NhaCungCap');
    if (!sh) {
      // Tự tạo sheet nếu chưa có
      sh = r.ss.insertSheet('NhaCungCap');
      sh.getRange(1, 1, 1, 9).setValues([['Mã', 'Mã NCC', 'Tên', 'Số điện thoại', 'Email', 'Mã nguyên liệu', 'Mã chi nhánh', 'Ngày tạo', 'Ghi chú']]);
      sh.setFrozenRows(1);
      return { items: [], total: 0 };
    }
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [], total: 0 };
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iSid   = _col_(col, ['Mã NCC', 'supplier_id'], 1);
    var iTen   = _col_(col, ['Tên', 'name'], 2);
    var iSdt   = _col_(col, ['Số điện thoại', 'phone'], 3);
    var iEmail = _col_(col, ['Email', 'email'], 4);
    var iNL    = _col_(col, ['Mã nguyên liệu', 'id_nguyenlieu'], 5);
    var iBranch= _col_(col, ['Mã chi nhánh', 'branch_id'], 6);
    var iCre   = _col_(col, ['Ngày tạo', 'created_at'], 7);
    var iNote  = _col_(col, ['Ghi chú', 'ghi_chu'], 8);

    var items = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      items.push({
        id:           String(row[iId]),
        supplier_id:  String(row[iSid] || row[iId]),
        ten:          String(row[iTen] || ''),
        name:         String(row[iTen] || ''),
        sdt:          String(row[iSdt] || ''),
        phone:        String(row[iSdt] || ''),
        email:        String(row[iEmail] || ''),
        id_nguyenlieu:String(row[iNL] || ''),
        branch_id:    String(row[iBranch] || ''),
        created_at:   row[iCre] || '',
        ghi_chu:      String(row[iNote] || '')
      });
    }
    if (params.q) {
      var qNorm = _normVN ? _normVN(params.q) : String(params.q).toLowerCase();
      items = items.filter(function(s) {
        var t = String(s.ten || '').toLowerCase();
        var p = String(s.sdt || '').replace(/[^0-9]/g, '');
        var qd = String(params.q).replace(/[^0-9]/g, '');
        return t.indexOf(qNorm) !== -1 || (qd && p.indexOf(qd) !== -1);
      });
    }
    return { items: items, total: items.length };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

function sheet_createSupplier(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Thiếu tên NCC' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('NhaCungCap');
    if (!sh) {
      sh = r.ss.insertSheet('NhaCungCap');
      sh.getRange(1, 1, 1, 9).setValues([['Mã', 'Mã NCC', 'Tên', 'Số điện thoại', 'Email', 'Mã nguyên liệu', 'Mã chi nhánh', 'Ngày tạo', 'Ghi chú']]);
      sh.setFrozenRows(1);
    }
    var newId = data.id || ('NCC' + Date.now().toString().slice(-8));
    sh.appendRow([
      newId,
      data.supplier_id || newId,
      data.ten,
      data.sdt || '',
      data.email || '',
      data.id_nguyenlieu || '',
      data.branch_id || '',
      new Date().toISOString(),
      data.ghi_chu || ''
    ]);
    return { success: true, id: newId, ten: data.ten };
  } catch (e) {
    return { error: e.message };
  }
}

function sheet_updateSupplier(id, updates) {
  try {
    if (!id) return { error: 'Thiếu ID NCC' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('NhaCungCap');
    if (!sh) return { error: 'Sheet NhaCungCap chưa có' };
    var data = sh.getDataRange().getValues();
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iTen   = _col_(col, ['Tên', 'name'], 2);
    var iSdt   = _col_(col, ['Số điện thoại', 'phone'], 3);
    var iEmail = _col_(col, ['Email', 'email'], 4);
    var iNL    = _col_(col, ['Mã nguyên liệu', 'id_nguyenlieu'], 5);
    var iNote  = _col_(col, ['Ghi chú', 'ghi_chu'], 8);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]).trim() === String(id).trim()) {
        var rn = i + 1;
        if (updates.ten !== undefined)     sh.getRange(rn, iTen + 1).setValue(updates.ten);
        if (updates.sdt !== undefined)     sh.getRange(rn, iSdt + 1).setValue(updates.sdt);
        if (updates.email !== undefined)   sh.getRange(rn, iEmail + 1).setValue(updates.email);
        if (updates.id_nguyenlieu !== undefined) sh.getRange(rn, iNL + 1).setValue(updates.id_nguyenlieu);
        if (updates.ghi_chu !== undefined) sh.getRange(rn, iNote + 1).setValue(updates.ghi_chu);
        return { success: true, id: id };
      }
    }
    return { error: 'Không tìm thấy NCC ' + id };
  } catch (e) {
    return { error: e.message };
  }
}

function sheet_deleteSupplier(id) {
  try {
    if (!id) return { error: 'Thiếu ID NCC' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('NhaCungCap');
    if (!sh) return { error: 'Sheet NhaCungCap chưa có' };
    var data = sh.getDataRange().getValues();
    var col = _buildColMap_(data[0]);
    var iId = _col_(col, ['Mã', 'id'], 0);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]).trim() === String(id).trim()) {
        sh.deleteRow(i + 1);
        return { success: true };
      }
    }
    return { error: 'Không tìm thấy NCC ' + id };
  } catch (e) {
    return { error: e.message };
  }
}

function sheet_getOrders(params) {
  try {
    params = params || {};
    var fromIso = params.from ? (params.from.length === 10 ? params.from + 'T00:00:00' : params.from) : null;
    var toIso   = params.to   ? (params.to.length   === 10 ? params.to   + 'T23:59:59' : params.to)   : null;
    var orders = _readDonHang_(fromIso, toIso, params.branch_id || params.branchId);
    if (orders.error) return { error: orders.error, orders: [] };
    if (params.status) orders = orders.filter(function(o) { return o.status === params.status; });

    // Enrich with customer name
    var customers = _readKhachHang_();
    var lines = _readChiTietDon_(orders.map(function(o) { return o.id; }));
    var lineCount = {};
    lines.forEach(function(l) { lineCount[l.order_id] = (lineCount[l.order_id] || 0) + l.quantity; });

    // M-17.38: ưu tiên customer_name từ sheet (cột Khách), fallback lookup KhachHang
    orders = orders.map(function(o) {
      var c = customers[o.customer_id] || null;
      var khach = o.customer_name || (c ? c.ten : '') || (o.customer_id ? 'KH ' + o.customer_id.slice(-4) : 'Khách lẻ');
      return {
        id:          o.id,
        ma_don:      o.id,
        order_id:    o.id,
        branch_id:   o.branch_id,
        customer_id: o.customer_id,
        khach_hang:  khach,
        customer_name: khach,
        ban:         o.ban,
        nhan_vien:   o.employee_name,
        so_mon:      lineCount[o.id] || 0,
        item_count:  lineCount[o.id] || 0,
        subtotal:    o.subtotal,
        discount:    o.discount,
        tong_tien:   o.total,
        total:       o.total,
        payment_method: o.payment_method,
        hinh_thuc_tt: o.payment_method,
        promo_code:  o.promo_code,
        diem_dung:   o.diem_dung,
        note:        o.note,
        channel:     o.channel,
        kenh_ban:    o.channel,
        qr_url:      o.qr_url,
        trang_thai:  o.status,
        status:      o.status,
        created_at:  o.created_at
      };
    });
    var tongTien = orders.reduce(function(s, o) { return s + o.total; }, 0);
    return { orders: orders, total: orders.length, tong_tien: tongTien };
  } catch (e) {
    return { error: e.message, orders: [] };
  }
}

// =====================================================================
// THUẾ (Wave M-17) — Tổng hợp DT/CP/LN từ DonHang + ThuChi + filter CN
// Đọc Sheet thuần, không cần backend. Logic mốc thuế ẩn trong KhoiTao MocCanhBaoThue.
// =====================================================================

/**
 * Tổng hợp doanh thu / chi phí / lợi nhuận theo kỳ + chi nhánh.
 * @param {Object} params - { from, to, branch_id }
 * @returns {Object} { doanh_thu, chi_phi, loi_nhuan, so_don, so_ngay, breakdown_branch }
 */
function sheet_thueSummary(params) {
  try {
    params = params || {};
    var fromIso = params.from ? (params.from.length === 10 ? params.from + 'T00:00:00' : params.from) : null;
    var toIso   = params.to   ? (params.to.length   === 10 ? params.to   + 'T23:59:59' : params.to)   : null;
    var branchId = params.branch_id || params.branchId || '';

    // 1. Đọc DonHang để lấy DT
    var orders = (typeof _readDonHang_ === 'function') ? _readDonHang_(fromIso, toIso, branchId) : [];
    if (orders && orders.error) orders = [];

    // 2. Đọc ThuChi để lấy CP
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ThuChi');
    var chiPhiTotal = 0;
    var chiByCategory = {};
    if (sh) {
      var data = sh.getDataRange().getValues();
      if (data.length >= 2) {
        var col = _buildColMap_(data[0]);
        var iLoai   = _col_(col, ['Loại', 'loai', 'type'], -1);
        var iSoTien = _col_(col, ['Số tiền (đ)', 'Số tiền', 'amount', 'so_tien'], -1);
        var iBranch = _col_(col, ['Mã chi nhánh', 'branch_id'], -1);
        var iNgay   = _col_(col, ['Ngày', 'date', 'ngay'], -1);
        var iCat    = _col_(col, ['Danh mục', 'category', 'danh_muc'], -1);
        for (var i = 1; i < data.length; i++) {
          var row = data[i];
          if (iLoai >= 0) {
            var loai = String(row[iLoai] || '').toLowerCase();
            if (loai === 'thu' || loai === 'income') continue; // chỉ tính chi
          }
          if (iBranch >= 0 && branchId && branchId !== 'ALL' && branchId !== 'all' && String(row[iBranch] || '') !== String(branchId)) continue;
          if (iNgay >= 0 && (fromIso || toIso)) {
            var ngay = row[iNgay];
            var ngayIso = ngay instanceof Date ? ngay.toISOString() : String(ngay || '');
            if (fromIso && ngayIso < fromIso) continue;
            if (toIso   && ngayIso > toIso)   continue;
          }
          var amt = iSoTien >= 0 ? Number(row[iSoTien]) || 0 : 0;
          chiPhiTotal += amt;
          if (iCat >= 0) {
            var cat = String(row[iCat] || 'Khác');
            chiByCategory[cat] = (chiByCategory[cat] || 0) + amt;
          }
        }
      }
    }

    // 3. Aggregate
    var doanhThu = orders.reduce(function(s, o) { return s + Number(o.total || 0); }, 0);
    var soDon = orders.length;
    var loiNhuan = doanhThu - chiPhiTotal;

    // Số ngày trong kỳ
    var soNgay = 1;
    if (fromIso && toIso) {
      var ms = new Date(toIso).getTime() - new Date(fromIso).getTime();
      soNgay = Math.max(1, Math.round(ms / 86400000) + 1);
    }

    // Breakdown theo CN nếu xem ALL
    var breakdownBranch = {};
    if (!branchId || branchId === 'ALL' || branchId === 'all') {
      orders.forEach(function(o) {
        var b = o.branch_id || '—';
        if (!breakdownBranch[b]) breakdownBranch[b] = { doanh_thu: 0, so_don: 0 };
        breakdownBranch[b].doanh_thu += Number(o.total || 0);
        breakdownBranch[b].so_don++;
      });
    }

    return {
      success: true,
      from: fromIso, to: toIso, branch_id: branchId,
      doanh_thu: doanhThu,
      chi_phi: chiPhiTotal,
      loi_nhuan: loiNhuan,
      so_don: soDon,
      so_ngay: soNgay,
      tb_dt_ngay: Math.round(doanhThu / soNgay),
      tb_cp_ngay: Math.round(chiPhiTotal / soNgay),
      tb_ln_ngay: Math.round(loiNhuan / soNgay),
      breakdown_branch: breakdownBranch,
      chi_by_category: chiByCategory
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Tích luỹ DT từ đầu năm + dự phóng cả năm theo tốc độ TB ngày.
 * @param {Object} params - { branch_id, asOfDate? }
 * @returns {Object} { ytd_dt, ytd_cp, ytd_ln, so_ngay_da_qua, so_ngay_con_lai, du_phong_dt_nam, ... }
 */
function sheet_thueYearProjection(params) {
  try {
    params = params || {};
    var asOf = params.asOfDate ? new Date(params.asOfDate) : new Date();
    var year = asOf.getFullYear();
    var firstOfYear = year + '-01-01T00:00:00';
    var endOfDay = year + '-' + String(asOf.getMonth() + 1).padStart(2, '0') + '-' + String(asOf.getDate()).padStart(2, '0') + 'T23:59:59';
    var lastOfYear = year + '-12-31T23:59:59';

    // YTD
    var ytd = sheet_thueSummary({ from: firstOfYear, to: endOfDay, branch_id: params.branch_id });
    if (ytd.error) return ytd;

    // Số ngày
    var firstDate = new Date(firstOfYear);
    var lastDate = new Date(lastOfYear);
    var soNgayDaQua = Math.max(1, Math.round((asOf.getTime() - firstDate.getTime()) / 86400000) + 1);
    var soNgayConLai = Math.max(0, Math.round((lastDate.getTime() - asOf.getTime()) / 86400000));
    var soNgayCaNam = soNgayDaQua + soNgayConLai;

    // TB ngày 10 ngày gần nhất (nếu có) — fallback YTD avg
    var tenDaysAgo = new Date(asOf.getTime() - 9 * 86400000);
    var tenDaysAgoIso = tenDaysAgo.toISOString();
    var last10 = sheet_thueSummary({ from: tenDaysAgoIso, to: endOfDay, branch_id: params.branch_id });
    var tbDtNgay = (last10 && !last10.error && last10.so_ngay > 0) ? last10.tb_dt_ngay : ytd.tb_dt_ngay;
    var tbCpNgay = (last10 && !last10.error && last10.so_ngay > 0) ? last10.tb_cp_ngay : ytd.tb_cp_ngay;

    var duPhongDtNam = ytd.doanh_thu + tbDtNgay * soNgayConLai;
    var duPhongCpNam = ytd.chi_phi + tbCpNgay * soNgayConLai;
    var duPhongLnNam = duPhongDtNam - duPhongCpNam;

    return {
      success: true,
      year: year,
      ytd_dt: ytd.doanh_thu, ytd_cp: ytd.chi_phi, ytd_ln: ytd.loi_nhuan, ytd_so_don: ytd.so_don,
      so_ngay_da_qua: soNgayDaQua, so_ngay_con_lai: soNgayConLai, so_ngay_ca_nam: soNgayCaNam,
      tb_dt_ngay: tbDtNgay, tb_cp_ngay: tbCpNgay,
      tb_dt_ngay_source: (last10 && !last10.error && last10.so_ngay > 0) ? '10 ngày gần nhất' : 'YTD trung bình',
      du_phong_dt_nam: duPhongDtNam,
      du_phong_cp_nam: duPhongCpNam,
      du_phong_ln_nam: duPhongLnNam
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy mốc thuế VN 2025-2026 từ Sheet MocCanhBaoThue (auto-init nếu chưa có).
 * Default: 4 mốc theo luật mới (200tr / 1 tỷ / 3 tỷ).
 */
function sheet_thueGetMocs() {
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, mocs: _thueDefaultMocs() };
    var sh = r.ss.getSheetByName('MocCanhBaoThue');
    if (!sh) return { mocs: _thueDefaultMocs(), source: 'default' };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { mocs: _thueDefaultMocs(), source: 'default' };
    var col = _buildColMap_(data[0]);
    var iId   = _col_(col, ['Mã mốc', 'moc_id'], 0);
    var iMin  = _col_(col, ['Ngưỡng tối thiểu', 'nguong_min'], 1);
    var iMax  = _col_(col, ['Ngưỡng tối đa', 'nguong_max'], 2);
    var iTen  = _col_(col, ['Tên', 'ten'], 3);
    var iIcon = _col_(col, ['Biểu tượng', 'icon'], 5);
    var iDesc = _col_(col, ['Mô tả', 'mo_ta'], 6);
    var iKK   = _col_(col, ['Kê khai', 'ke_khai'], 7);
    var iCK   = _col_(col, ['Chu kỳ kê khai', 'ke_khai_chu_ky'], 8);
    var iHDDT = _col_(col, ['HĐĐT', 'hddt'], 9);
    var iSS   = _col_(col, ['Sổ sách', 'so_sach'], 10);
    var iPhat = _col_(col, ['Phạt', 'phat'], 11);
    var mocs = [];
    for (var i = 1; i < data.length; i++) {
      if (!data[i][iId]) continue;
      mocs.push({
        moc_id: String(data[i][iId]),
        nguong_min: Number(data[i][iMin]) || 0,
        nguong_max: Number(data[i][iMax]) || null,
        ten: String(data[i][iTen] || ''),
        icon: String(data[i][iIcon] || ''),
        mo_ta: String(data[i][iDesc] || ''),
        ke_khai: String(data[i][iKK] || ''),
        chu_ky: String(data[i][iCK] || ''),
        hddt: String(data[i][iHDDT] || ''),
        so_sach: String(data[i][iSS] || ''),
        phat: String(data[i][iPhat] || '')
      });
    }
    return { mocs: mocs.length > 0 ? mocs : _thueDefaultMocs(), source: mocs.length > 0 ? 'sheet' : 'default' };
  } catch (e) {
    return { error: e.message, mocs: _thueDefaultMocs() };
  }
}

/**
 * Wave M-17.5: đọc CauHinhThue Sheet với alias đầy đủ (resilient legacy keys).
 * Returns: { MOC_1, MOC_2, MOC_3, VAT_RATE, TNCN_PCT_REV, TNCN_PCT_PROFIT }
 *
 * Alias key cũ → mới (Letri data thực tế):
 *   THRESHOLD_TAX_FREE  → MOC_1
 *   THRESHOLD_E_INVOICE → MOC_2
 *   TNCN_PERCENT        → TNCN_PCT_REV
 */
function sheet_thueGetConfig() {
  var defaults = {
    MOC_1: 1000000000,
    MOC_2: 3000000000,
    MOC_3: 50000000000,
    VAT_RATE: 0.03,
    TNCN_PCT_REV: 0.015,
    TNCN_PCT_PROFIT: 0.20
  };
  try {
    var r = _openSheetForReading_();
    if (r.error) return defaults;
    var sh = r.ss.getSheetByName('CauHinhThue');
    if (!sh) return defaults;
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return defaults;
    var col = _buildColMap_(data[0]);
    var iKey   = _col_(col, ['Khoá', 'Khóa', 'key'], 0);
    var iVal   = _col_(col, ['Giá trị', 'value'], 1);
    var iAct   = _col_(col, ['Hoạt động', 'is_active', 'active'], -1);

    // Alias key cũ → mới
    var KEY_ALIAS = {
      'THRESHOLD_TAX_FREE':  'MOC_1',
      'THRESHOLD_E_INVOICE': 'MOC_2',
      'TNCN_PERCENT':        'TNCN_PCT_REV'
    };
    // RATE fields auto-normalize: nếu > 1 thì /100 (vd 3 → 0.03, 1.5 → 0.015)
    var RATE_FIELDS = ['VAT_RATE', 'TNCN_PCT_REV', 'TNCN_PCT_PROFIT'];

    var cfg = {};
    Object.keys(defaults).forEach(function(k) { cfg[k] = defaults[k]; });

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var rawKey = String(row[iKey] || '').trim();
      if (!rawKey) continue;
      // Check is_active nếu có cột
      if (iAct >= 0) {
        var act = row[iAct];
        if (act === false || String(act).toUpperCase() === 'FALSE') continue;
      }
      // Map key cũ → mới
      var key = KEY_ALIAS[rawKey] || rawKey;
      if (!cfg.hasOwnProperty(key)) continue;
      // Parse VN number ("500.000.000" → 500000000)
      var v = _thueParseVNNum(row[iVal]);
      if (isNaN(v)) continue;
      // Auto-normalize rate
      if (RATE_FIELDS.indexOf(key) !== -1 && v > 1) v = v / 100;
      cfg[key] = v;
    }
    return cfg;
  } catch (e) {
    return defaults;
  }
}

/**
 * Parse số format VN ("500.000.000" → 500000000, "0,03" → 0.03).
 */
function _thueParseVNNum(s) {
  if (typeof s === 'number') return s;
  var str = String(s || '').trim();
  if (!str) return 0;
  if (str.indexOf('.') !== -1 && str.indexOf(',') !== -1) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.indexOf(',') !== -1 && str.indexOf('.') === -1) {
    var commaIdx = str.lastIndexOf(',');
    var afterComma = str.substring(commaIdx + 1);
    if (afterComma.length <= 2) str = str.replace(/,/, '.');
    else str = str.replace(/,/g, '');
  } else {
    var dotCount = (str.match(/\./g) || []).length;
    if (dotCount > 1) str = str.replace(/\./g, '');
    else if (dotCount === 1) {
      var afterDot = str.substring(str.lastIndexOf('.') + 1);
      if (afterDot.length === 3) str = str.replace(/\./, '');
    }
  }
  var n = Number(str);
  return isNaN(n) ? 0 : n;
}

function _thueDefaultMocs() {
  // Wave M-17.4: theo Master Plan v5 Rule 7 (Letri chốt 2026-05-01)
  //   Mốc 1: 0 - 999.999.999  (An Toàn green)  | Mốc 2: 1 - 3 tỷ (Linh Hoạt yellow)
  //   Mốc 3: 3 - 50 tỷ        (Cảnh Báo orange)| Mốc 4: > 50 tỷ  (Nguy Hiểm red)
  return [
    { moc_id: 1, nguong_min: 0,           nguong_max: 1000000000,   ten: 'Vùng An Toàn',   icon: '✅',
      mo_ta: 'DT ≤ 1 tỷ/năm — MIỄN thuế hoàn toàn (NĐ 141 sửa đổi). Chỉ kê khai năm vào Quý 3 năm sau qua VNeID.',
      ke_khai: 'Kê khai năm Q3 năm sau qua VNeID', chu_ky: 'nam', hddt: 'Không bắt buộc', so_sach: 'Không bắt buộc', phat: 'Phạt 2-5tr nếu không nộp BC năm' },
    { moc_id: 2, nguong_min: 1000000000,  nguong_max: 3000000000,   ten: 'Vùng Linh Hoạt', icon: '⚠️',
      mo_ta: 'DT 1 - 3 tỷ/năm — Bắt đầu đóng thuế (VAT 3% + chọn 2 cách TNCN).',
      ke_khai: 'Bắt buộc kê khai Quý', chu_ky: 'quy', hddt: 'Khuyến khích', so_sach: 'Bắt buộc nếu nộp theo LN', phat: 'Phạt 2-25tr nếu chậm' },
    { moc_id: 3, nguong_min: 3000000000,  nguong_max: 50000000000,  ten: 'Vùng Cảnh Báo',  icon: '🚨',
      mo_ta: 'DT 3 - 50 tỷ/năm — BẮT BUỘC HĐĐT máy tính tiền (NĐ 70/2025).',
      ke_khai: 'Bắt buộc kê khai Quý', chu_ky: 'quy', hddt: 'BẮT BUỘC HĐĐT máy tính tiền', so_sach: 'Bắt buộc nếu nộp theo LN', phat: 'Phạt 10-20tr nếu không HĐĐT' },
    { moc_id: 4, nguong_min: 50000000000, nguong_max: null,         ten: 'Vùng Nguy Hiểm', icon: '🚨',
      mo_ta: 'DT > 50 tỷ/năm — Phải chuyển sang doanh nghiệp (TT 99/2025/TT-BTC).',
      ke_khai: 'Bắt buộc kê khai Tháng', chu_ky: 'thang', hddt: 'BẮT BUỘC HĐĐT có mã CQT', so_sach: 'BẮT BUỘC hạch toán đầy đủ', phat: 'Phạt 10-30tr + 1-3 lần thuế nếu trốn' }
  ];
}

/**
 * Find mốc theo DT năm dự phóng.
 */
function sheet_thueFindMoc(duPhongNam) {
  var res = sheet_thueGetMocs();
  var mocs = res.mocs || _thueDefaultMocs();
  for (var i = 0; i < mocs.length; i++) {
    var m = mocs[i];
    var withinMin = duPhongNam >= (m.nguong_min || 0);
    var withinMax = m.nguong_max === null || m.nguong_max === undefined ? true : duPhongNam < m.nguong_max;
    if (withinMin && withinMax) return m;
  }
  return mocs[0];
}

// =====================================================================
// NHÂN VIÊN (Wave M-16.5) — Sheet "NguoiDung" auto-init + CRUD thuần
// Backend /v1/admin/staff chưa wire → Apps Script đọc/ghi Sheet trực tiếp.
// =====================================================================

var NV_HEADER_ = ['Mã', 'Họ tên', 'Số điện thoại', 'Vai trò', 'Mã chi nhánh',
                  'Email', 'Mật khẩu (hash)', 'Trạng thái', 'Ngày tạo', 'Ghi chú',
                  'Lương cơ bản'];

function _nv_ensureSheet_(ss) {
  // Wave M-16.6: thử cả 2 sheet name vì có 2 schema legacy:
  // - "NguoiDung" (KhoiTao chuẩn V4: Mã/Tên đăng nhập/Mật khẩu/Họ tên/Mã chức vụ/...)
  // - "NhanVien"  (legacy: Mã NV/Họ tên/Vị trí/SĐT/Lương cơ bản/Ngày vào làm/Hoạt động/Ghi chú)
  // Ưu tiên sheet đã có data — không tạo mới khi 1 trong 2 đã tồn tại.
  var sh = ss.getSheetByName('NguoiDung');
  if (!sh) sh = ss.getSheetByName('NhanVien');
  if (!sh) {
    sh = ss.insertSheet('NguoiDung');
    sh.getRange(1, 1, 1, NV_HEADER_.length).setValues([NV_HEADER_])
      .setFontWeight('bold').setBackground('#4CAF50').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

function _nv_idx_(headerRow) {
  var col = _buildColMap_(headerRow);
  // Resilient với cả 3 schema:
  // - V4 SheetIO mới: Mã/Họ tên/Số điện thoại/Vai trò/Mã chi nhánh/Email/Mật khẩu hash/Trạng thái/Ngày tạo/Ghi chú/Lương cơ bản
  // - V4 KhoiTao chuẩn: Mã/Tên đăng nhập/Mật khẩu/Họ tên/Mã chức vụ/Mã chi nhánh/Số điện thoại/Email/Trạng thái/Ngày tạo
  // - Legacy NhanVien: Mã NV/Họ tên/Vị trí/SĐT/Lương cơ bản/Ngày vào làm/Hoạt động/Ghi chú
  return {
    id:       _col_(col, ['Mã', 'Mã NV', 'id', 'staff_id'], 0),
    ten:      _col_(col, ['Họ tên', 'Tên', 'full_name', 'name'], 1),
    sdt:      _col_(col, ['Số điện thoại', 'SĐT', 'phone'], -1),
    role:     _col_(col, ['Vai trò', 'Vị trí', 'Mã chức vụ', 'role', 'role_code', 'position'], -1),
    branch:   _col_(col, ['Mã chi nhánh', 'branch_id'], -1),
    email:    _col_(col, ['Email', 'email'], -1),
    pwHash:   _col_(col, ['Mật khẩu (hash)', 'Mật khẩu (đã mã)', 'password_hash'], -1),
    active:   _col_(col, ['Trạng thái', 'Hoạt động', 'is_active', 'active', 'status'], -1),
    cre:      _col_(col, ['Ngày tạo', 'Ngày vào làm', 'created_at', 'hired_at'], -1),
    note:     _col_(col, ['Ghi chú', 'note'], -1),
    luong:    _col_(col, ['Lương cơ bản', 'salary', 'base_salary'], -1),
    username: _col_(col, ['Tên đăng nhập', 'username'], -1)
  };
}

function _nv_rowToObj_(row, idx) {
  function _safe(i, def) { return i >= 0 ? row[i] : def; }
  var act = _safe(idx.active, '');
  var isActive = act === '' || act === null || act === undefined ? true : !_isFalsy_(act);
  if (typeof act === 'string') {
    var s = String(act).trim().toLowerCase();
    if (s === 'tắt' || s === 'off' || s === 'inactive' || s === 'false' || s === '0' || s === 'da_khoa' || s === 'không' || s === 'no') isActive = false;
    if (s === 'đang làm' || s === 'on' || s === 'active' || s === 'true' || s === '1' || s === 'lam_viec' || s === 'có' || s === 'yes' || s === 'hoạt động') isActive = true;
  }
  if (typeof act === 'boolean') isActive = act;
  var cre = _safe(idx.cre, '');
  return {
    id:        String(_safe(idx.id, '')),
    ten:       String(_safe(idx.ten, '')),
    full_name: String(_safe(idx.ten, '')),
    sdt:       String(_safe(idx.sdt, '')),
    phone:     String(_safe(idx.sdt, '')),
    role:      String(_safe(idx.role, '') || 'staff'),
    role_code: String(_safe(idx.role, '') || 'staff'),
    chi_nhanh_id: String(_safe(idx.branch, '')),
    branch_id: String(_safe(idx.branch, '')),
    email:     String(_safe(idx.email, '')),
    is_active: isActive,
    created_at: cre instanceof Date ? cre.toISOString() : String(cre || ''),
    ghi_chu:   String(_safe(idx.note, '')),
    luong:     Number(_safe(idx.luong, 0)) || 0,
    username:  String(_safe(idx.username, ''))
  };
}

function sheet_getStaff() {
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, items: [] };
    var sh = _nv_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [], total: 0, data: [] };
    var idx = _nv_idx_(data[0]);
    var items = [];
    for (var i = 1; i < data.length; i++) {
      if (!data[i][idx.id] && !data[i][idx.ten]) continue;
      items.push(_nv_rowToObj_(data[i], idx));
    }
    return { items: items, data: items, total: items.length, success: true };
  } catch (e) {
    return { error: e.message, items: [], data: [] };
  }
}

function sheet_createStaff(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Thiếu họ tên' };
    if (!data.sdt) return { error: 'Thiếu SĐT' };
    var sdtClean = String(data.sdt).replace(/[^0-9]/g, '');
    if (sdtClean.length < 9 || sdtClean.length > 11) return { error: 'SĐT phải 9-11 số' };

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _nv_ensureSheet_(r.ss);
    var data0 = sh.getDataRange().getValues();
    var idx = _nv_idx_(data0[0]);

    // Auto-add cột thiếu nếu sheet legacy không có (vd "Email" / "Mã chi nhánh")
    function _addColIfMissing(headerName, currentIdx) {
      if (currentIdx >= 0) return currentIdx;
      var lastCol = sh.getLastColumn();
      sh.getRange(1, lastCol + 1).setValue(headerName)
        .setFontWeight('bold').setBackground('#4CAF50').setFontColor('white');
      return lastCol; // 0-based new col
    }
    if (idx.sdt < 0)    idx.sdt    = _addColIfMissing('Số điện thoại', idx.sdt);
    if (idx.role < 0)   idx.role   = _addColIfMissing('Vai trò', idx.role);
    if (idx.branch < 0) idx.branch = _addColIfMissing('Mã chi nhánh', idx.branch);
    if (idx.email < 0)  idx.email  = _addColIfMissing('Email', idx.email);
    if (idx.active < 0) idx.active = _addColIfMissing('Trạng thái', idx.active);
    if (idx.cre < 0)    idx.cre    = _addColIfMissing('Ngày tạo', idx.cre);
    if (idx.note < 0)   idx.note   = _addColIfMissing('Ghi chú', idx.note);

    // Reload data sau khi thêm cột
    if (idx.sdt >= 0) {
      data0 = sh.getDataRange().getValues();
    }

    // Check trùng SĐT
    for (var i = 1; i < data0.length; i++) {
      var sExist = String(data0[i][idx.sdt] || '').replace(/[^0-9]/g, '');
      if (sExist && sExist === sdtClean) {
        return { error: 'SĐT ' + sdtClean + ' đã có: ' + data0[i][idx.ten] };
      }
    }

    var newId = 'NV' + Date.now().toString().slice(-8);
    var role = data.role || data.role_code || 'staff';
    var totalCols = sh.getLastColumn();
    var rowArr = new Array(totalCols).fill('');
    if (idx.id >= 0)     rowArr[idx.id]     = newId;
    if (idx.ten >= 0)    rowArr[idx.ten]    = data.ten;
    if (idx.sdt >= 0)    rowArr[idx.sdt]    = sdtClean;
    if (idx.role >= 0)   rowArr[idx.role]   = role;
    if (idx.branch >= 0) rowArr[idx.branch] = data.chi_nhanh_id || data.branch_id || '';
    if (idx.email >= 0)  rowArr[idx.email]  = data.email || '';
    if (idx.pwHash >= 0) rowArr[idx.pwHash] = '';
    if (idx.active >= 0) rowArr[idx.active] = data.is_active === false ? 'Tắt' : 'Đang làm';
    if (idx.cre >= 0)    rowArr[idx.cre]    = new Date().toISOString();
    if (idx.note >= 0)   rowArr[idx.note]   = data.ghi_chu || data.note || '';
    if (idx.luong >= 0)  rowArr[idx.luong]  = Number(data.luong || 0);
    if (idx.username >= 0) rowArr[idx.username] = data.username || sdtClean;
    sh.appendRow(rowArr);
    return { success: true, id: newId, ten: data.ten, role: role };
  } catch (e) {
    return { error: e.message };
  }
}

function sheet_updateStaff(staffId, updates) {
  try {
    if (!staffId) return { error: 'Thiếu staffId' };
    updates = updates || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _nv_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    var idx = _nv_idx_(data[0]);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][idx.id]) === String(staffId)) {
        var rn = i + 1;
        if (updates.ten !== undefined) sh.getRange(rn, idx.ten + 1).setValue(updates.ten);
        if (updates.sdt !== undefined) {
          var sdtClean = String(updates.sdt).replace(/[^0-9]/g, '');
          sh.getRange(rn, idx.sdt + 1).setValue(sdtClean);
        }
        if (updates.role !== undefined || updates.role_code !== undefined) {
          sh.getRange(rn, idx.role + 1).setValue(updates.role || updates.role_code);
        }
        if (updates.chi_nhanh_id !== undefined || updates.branch_id !== undefined) {
          sh.getRange(rn, idx.branch + 1).setValue(updates.chi_nhanh_id || updates.branch_id || '');
        }
        if (updates.email !== undefined) sh.getRange(rn, idx.email + 1).setValue(updates.email);
        if (updates.is_active !== undefined) sh.getRange(rn, idx.active + 1).setValue(updates.is_active ? 'Đang làm' : 'Tắt');
        if (updates.ghi_chu !== undefined) sh.getRange(rn, idx.note + 1).setValue(updates.ghi_chu);
        return { success: true, id: staffId };
      }
    }
    return { error: 'Không tìm thấy NV ' + staffId };
  } catch (e) {
    return { error: e.message };
  }
}

function sheet_deleteStaff(staffId) {
  try {
    if (!staffId) return { error: 'Thiếu staffId' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _nv_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    var idx = _nv_idx_(data[0]);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][idx.id]) === String(staffId)) {
        // Soft delete: set is_active = Tắt thay vì xoá row (giữ lịch sử)
        sh.getRange(i + 1, idx.active + 1).setValue('Tắt');
        return { success: true, id: staffId, deleted: true };
      }
    }
    return { error: 'Không tìm thấy NV ' + staffId };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Wave M-15: chi tiết 1 đơn — items + KM + customer + tổng tiền cụ thể.
 * Đọc Sheet DonHang + ChiTietDon, gộp thông tin để render popup chi tiết đơn.
 */
function sheet_getOrderDetail(orderId) {
  try {
    if (!orderId) return { error: 'Thiếu mã đơn' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('DonHang');
    if (!sh) return { error: 'Chưa có Sheet DonHang' };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { error: 'Sheet DonHang trống' };
    var col = _buildColMap_(data[0]);
    // M-17.39: resolve theo header thực tế (23 cột Letri's sheet)
    var iId     = _col_(col, ['Mã đơn', 'order_id'], 0);
    var iCre    = _col_(col, ['Ngày giờ', 'Ngày tạo', 'created_at'], 1);
    var iCustNm = _col_(col, ['Khách', 'customer_name'], -1);
    var iBan    = _col_(col, ['Bàn/Phòng'], -1);
    var iTotal  = _col_(col, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
    var iDisc   = _col_(col, ['Giảm', 'Giảm giá (đ)', 'discount'], -1);
    var iPM     = _col_(col, ['Thanh toán', 'Hình thức TT', 'payment_method'], -1);
    var iStatus = _col_(col, ['Trạng thái', 'status'], 7);
    var iNVNm   = _col_(col, ['Nhân viên', 'staff_name'], -1);
    var iBranch = _col_(col, ['Mã chi nhánh', 'branch_id'], -1);
    var iCust   = _col_(col, ['Mã khách', 'customer_id'], -1);
    var iNV     = _col_(col, ['Mã người dùng', 'Mã nhân viên', 'staff_id'], -1);
    var iSub    = _col_(col, ['Tạm tính (đ)', 'Tạm tính', 'subtotal'], -1);
    var iKM     = _col_(col, ['Mã khuyến mãi', 'Mã KM', 'promo_code'], -1);
    var iKMName = _col_(col, ['Tên KM', 'promo_name'], -1);
    var iDiem   = _col_(col, ['Điểm dùng', 'Giảm điểm (đ)', 'diem_discount'], -1);
    var iNote   = _col_(col, ['Ghi chú', 'note'], -1);
    var iKenh   = _col_(col, ['Kênh bán', 'channel'], -1);
    var iCustSdt= _col_(col, ['SĐT khách', 'customer_phone'], -1);
    var iCa     = _col_(col, ['Mã ca', 'ca_id'], -1);
    var iQR     = _col_(col, ['Link VietQR', 'qr_url'], -1);

    var orderRow = null;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]) === String(orderId)) { orderRow = data[i]; break; }
    }
    if (!orderRow) return { error: 'Không tìm thấy đơn ' + orderId };

    var ts = orderRow[iCre];
    var dIso = ts instanceof Date ? ts.toISOString() : String(ts || '');

    var order = {
      id:          String(orderRow[iId]),
      branch_id:   iBranch >= 0 ? String(orderRow[iBranch] || '') : '',
      customer_id: iCust >= 0 ? String(orderRow[iCust] || '') : '',
      customer_name: iCustNm >= 0 ? String(orderRow[iCustNm] || '') : '',
      customer_phone:iCustSdt>= 0 ? String(orderRow[iCustSdt] || '') : '',
      ban:         iBan >= 0 ? String(orderRow[iBan] || '') : '',
      subtotal:    iSub >= 0 ? (Number(orderRow[iSub]) || 0) : 0,
      discount:    iDisc >= 0 ? (Number(orderRow[iDisc]) || 0) : 0,
      diem_discount: iDiem >= 0 ? (Number(orderRow[iDiem]) || 0) : 0,
      total:       Number(orderRow[iTotal]) || 0,
      status:      String(orderRow[iStatus] || ''),
      payment_method: iPM >= 0 ? String(orderRow[iPM] || '') : '',
      note:        iNote >= 0 ? String(orderRow[iNote] || '') : '',
      promo_code:  iKM >= 0 ? String(orderRow[iKM] || '') : '',
      promo_name:  iKMName >= 0 ? String(orderRow[iKMName] || '') : '',
      staff_id:    iNV >= 0 ? String(orderRow[iNV] || '') : '',
      staff_name:  iNVNm >= 0 ? String(orderRow[iNVNm] || '') : '',
      ca_id:       iCa >= 0 ? String(orderRow[iCa] || '') : '',
      channel:     iKenh >= 0 ? String(orderRow[iKenh] || 'POS') : 'POS',
      qr_url:      iQR >= 0 ? String(orderRow[iQR] || '') : '',
      created_at:  dIso
    };
    // Subtotal fallback nếu cột rỗng
    if (!order.subtotal) order.subtotal = order.total + order.discount;

    // Lookup tên khách từ Sheet KhachHang nếu chưa có
    if (!order.customer_name && order.customer_id) {
      try {
        var custRes = sheet_getCustomers({});
        if (custRes && custRes.items) {
          var c = custRes.items.filter(function(x) { return x.id === order.customer_id; })[0];
          if (c) {
            order.customer_name = c.ten || '';
            order.customer_phone = c.sdt || '';
          }
        }
      } catch (e) {}
    }

    // Đọc lines từ ChiTietDon
    var items = [];
    var totalQty = 0;
    var sh2 = r.ss.getSheetByName('ChiTietDon');
    if (sh2) {
      var d2 = sh2.getDataRange().getValues();
      if (d2.length >= 2) {
        var c2 = _buildColMap_(d2[0]);
        var iOid  = _col_(c2, ['Mã đơn', 'order_id'], 1);
        var iMid  = _col_(c2, ['Mã món', 'menu_id'], 3);
        var iName = _col_(c2, ['Tên món', 'menu_name'], 4);
        var iPrice= _col_(c2, ['Giá bán (đ)', 'Giá bán', 'price'], 5);
        var iQty  = _col_(c2, ['Số lượng', 'quantity'], 7);
        var iSub2 = _col_(c2, ['Tạm tính (đ)', 'subtotal'], 8);
        var iOpts = _col_(c2, ['Tuỳ chọn', 'options', 'topping'], -1);
        var iNote2= _col_(c2, ['Ghi chú', 'note'], -1);
        for (var i2 = 1; i2 < d2.length; i2++) {
          var row2 = d2[i2];
          if (String(row2[iOid]) !== String(orderId)) continue;
          var qty2 = Number(row2[iQty]) || 0;
          totalQty += qty2;
          items.push({
            menu_id:   String(row2[iMid] || ''),
            menu_name: String(row2[iName] || ''),
            price:     Number(row2[iPrice]) || 0,
            quantity:  qty2,
            subtotal:  Number(row2[iSub2]) || 0,
            options:   iOpts >= 0 ? String(row2[iOpts] || '') : '',
            note:      iNote2 >= 0 ? String(row2[iNote2] || '') : ''
          });
        }
      }
    }

    return { success: true, order: order, items: items, total_qty: totalQty };
  } catch (e) {
    return { error: e.message };
  }
}

// =====================================================================
// CA POS — Wave M-7 (10/5/2026)
// Quản lý ca làm POS theo chi nhánh, gán nhân viên, tính doanh thu / ca / nhân viên.
// =====================================================================

var CAPOS_HEADER_ = [
  'Mã', 'Tên ca', 'Mã chi nhánh', 'Ngày', 'Giờ mở', 'Giờ đóng',
  'Nhân viên', 'Trạng thái',
  'Tiền mở ca', 'Tiền đóng ca', 'Tiền lệch',
  'Doanh thu', 'Số đơn',
  'Ghi chú', 'Tạo lúc', 'Đóng lúc', 'Người mở', 'Người đóng'
];

function _capos_ensureSheet_(ss) {
  var sh = ss.getSheetByName('CaPos');
  if (!sh) {
    sh = ss.insertSheet('CaPos');
    sh.getRange(1, 1, 1, CAPOS_HEADER_.length).setValues([CAPOS_HEADER_])
      .setFontWeight('bold').setBackground('#4CAF50').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

function _capos_buildIdx_(headerRow) {
  var col = _buildColMap_(headerRow);
  return {
    id:        _col_(col, ['Mã', 'id', 'ma'], 0),
    ten:       _col_(col, ['Tên ca', 'name'], 1),
    branchId:  _col_(col, ['Mã chi nhánh', 'branch_id'], 2),
    ngay:      _col_(col, ['Ngày', 'date'], 3),
    gioMo:     _col_(col, ['Giờ mở', 'open_time'], 4),
    gioDong:   _col_(col, ['Giờ đóng', 'close_time'], 5),
    nhanVien:  _col_(col, ['Nhân viên', 'staff_csv', 'nhan_vien'], 6),
    trangThai: _col_(col, ['Trạng thái', 'status'], 7),
    tienMo:    _col_(col, ['Tiền mở ca', 'open_cash'], 8),
    tienDong:  _col_(col, ['Tiền đóng ca', 'close_cash'], 9),
    tienLech:  _col_(col, ['Tiền lệch', 'diff'], 10),
    doanhThu:  _col_(col, ['Doanh thu', 'revenue'], 11),
    soDon:     _col_(col, ['Số đơn', 'order_count'], 12),
    note:      _col_(col, ['Ghi chú', 'note'], 13),
    taoLuc:    _col_(col, ['Tạo lúc', 'created_at'], 14),
    dongLuc:   _col_(col, ['Đóng lúc', 'closed_at'], 15),
    nguoiMo:   _col_(col, ['Người mở', 'opened_by'], 16),
    nguoiDong: _col_(col, ['Người đóng', 'closed_by'], 17)
  };
}

function _capos_rowToObj_(row, idx) {
  var staffRaw = String(row[idx.nhanVien] || '');
  var taoLuc = row[idx.taoLuc] instanceof Date ? row[idx.taoLuc].toISOString() : String(row[idx.taoLuc] || '');
  var dongLuc = row[idx.dongLuc] instanceof Date ? row[idx.dongLuc].toISOString() : String(row[idx.dongLuc] || '');
  var ngay = row[idx.ngay] instanceof Date ? row[idx.ngay].toISOString().slice(0, 10) : String(row[idx.ngay] || '');
  return {
    id:         String(row[idx.id] || ''),
    ten:        String(row[idx.ten] || ''),
    branch_id:  String(row[idx.branchId] || ''),
    ngay:       ngay,
    gio_mo:     String(row[idx.gioMo] || ''),
    gio_dong:   String(row[idx.gioDong] || ''),
    nhan_vien:  staffRaw ? staffRaw.split(',').map(function(s) { return s.trim(); }).filter(Boolean) : [],
    trang_thai: String(row[idx.trangThai] || 'dang_mo'),
    tien_mo:    Number(row[idx.tienMo]) || 0,
    tien_dong:  Number(row[idx.tienDong]) || 0,
    tien_lech:  Number(row[idx.tienLech]) || 0,
    doanh_thu:  Number(row[idx.doanhThu]) || 0,
    so_don:     Number(row[idx.soDon]) || 0,
    ghi_chu:    String(row[idx.note] || ''),
    tao_luc:    taoLuc,
    dong_luc:   dongLuc,
    nguoi_mo:   String(row[idx.nguoiMo] || ''),
    nguoi_dong: String(row[idx.nguoiDong] || '')
  };
}

/**
 * List ca làm.
 * @param {Object} filter - { branchId?, status?, fromDate?, toDate?, staffId? }
 */
function sheet_caposList(filter) {
  try {
    filter = filter || {};
    // M-17.35: accept cả branchId (camel) và branch_id (snake)
    var fBranch = filter.branchId || filter.branch_id || '';
    var fStatus = filter.status || filter.trang_thai || '';
    var fFrom = filter.fromDate || filter.from || '';
    var fTo = filter.toDate || filter.to || '';
    var fStaff = filter.staffId || filter.staff_id || '';

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error, items: [] };
    var sh = _capos_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [], total: 0 };
    var idx = _capos_buildIdx_(data[0]);

    var items = [];
    for (var i = 1; i < data.length; i++) {
      if (!data[i][idx.id]) continue;
      var ca = _capos_rowToObj_(data[i], idx);
      if (fBranch && ca.branch_id !== fBranch) continue;
      if (fStatus && ca.trang_thai !== fStatus) continue;
      if (fFrom && ca.ngay < fFrom) continue;
      if (fTo && ca.ngay > fTo) continue;
      if (fStaff && ca.nhan_vien.indexOf(fStaff) === -1) continue;
      items.push(ca);
    }
    items.sort(function(a, b) { return (a.tao_luc < b.tao_luc) ? 1 : -1; });
    return { items: items, total: items.length };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

/**
 * Lấy ca đang mở của 1 chi nhánh (hoặc tất cả nếu thiếu branchId).
 * Mỗi chi nhánh CHỈ 1 ca dang_mo cùng lúc — validate khi mở ca mới.
 */
/**
 * M-17.47: Lấy tiền đóng ca cuối cùng của CN (gợi ý tiền mở ca tiếp theo — bàn giao két).
 * Trả về số tiền của ca da_dong gần nhất theo Tạo lúc DESC. 0 nếu chưa có.
 */
function sheet_caposLastClosedCash(branchId) {
  try {
    if (!branchId) return { tien_dong: 0 };
    var r = _openSheetForReading_();
    if (r.error) return { tien_dong: 0, error: r.error };
    var sh = _capos_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { tien_dong: 0 };
    var idx = _capos_buildIdx_(data[0]);
    var bestTime = null, bestTien = 0, bestCa = null;
    for (var i = 1; i < data.length; i++) {
      if (!data[i][idx.id]) continue;
      if (String(data[i][idx.trangThai] || '') !== 'da_dong') continue;
      if (String(data[i][idx.branchId] || '') !== String(branchId)) continue;
      var t = data[i][idx.taoLuc];
      var tDate = t instanceof Date ? t : new Date(t);
      if (!bestTime || tDate > bestTime) {
        bestTime = tDate;
        bestTien = Number(data[i][idx.tienDong]) || 0;
        bestCa = String(data[i][idx.id] || '');
      }
    }
    return { tien_dong: bestTien, ca_id: bestCa, tao_luc: bestTime ? bestTime.toISOString() : '' };
  } catch (e) {
    return { tien_dong: 0, error: e.message };
  }
}

function sheet_caposCurrentOpen(branchId) {
  try {
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _capos_ensureSheet_(r.ss);
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { ca: null };
    var idx = _capos_buildIdx_(data[0]);
    for (var i = 1; i < data.length; i++) {
      if (!data[i][idx.id]) continue;
      if (String(data[i][idx.trangThai] || '') !== 'dang_mo') continue;
      if (branchId && String(data[i][idx.branchId] || '') !== branchId) continue;
      return { ca: _capos_rowToObj_(data[i], idx) };
    }
    return { ca: null };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Mở ca mới.
 * @param {Object} data - { ten, branch_id, nhan_vien:[], tien_mo, ghi_chu?, nguoi_mo? }
 * @returns {Object} { success, ca } hoặc { error }
 */
function sheet_caposOpen(data) {
  try {
    data = data || {};
    if (!data.branch_id) return { error: 'Thiếu mã chi nhánh' };
    if (!data.ten) data.ten = 'Ca ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    if (!Array.isArray(data.nhan_vien) || data.nhan_vien.length === 0) {
      return { error: 'Cần gán ít nhất 1 nhân viên vào ca' };
    }

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _capos_ensureSheet_(r.ss);

    // Validate: chưa có ca dang_mo cho chi nhánh
    var current = sheet_caposCurrentOpen(data.branch_id);
    if (current.ca) {
      return { error: 'Chi nhánh này đã có ca đang mở: ' + current.ca.ten + ' (' + current.ca.id + ')' };
    }

    var now = new Date();
    var yyyymmdd = now.getFullYear().toString()
      + String(now.getMonth() + 1).padStart(2, '0')
      + String(now.getDate()).padStart(2, '0');

    // Đếm ca trong ngày để sinh seq
    var data2 = sh.getDataRange().getValues();
    var idx = _capos_buildIdx_(data2[0]);
    var todaySeq = 0;
    for (var i = 1; i < data2.length; i++) {
      var idStr = String(data2[i][idx.id] || '');
      if (idStr.indexOf('CA-' + yyyymmdd + '-') === 0) todaySeq++;
    }
    var newId = 'CA-' + yyyymmdd + '-' + String(todaySeq + 1).padStart(3, '0');
    var hh = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    // M-17.47: fallback lấy email Google account nếu frontend không truyền nguoi_mo
    var nguoiMo = String(data.nguoi_mo || '');
    if (!nguoiMo) {
      try { nguoiMo = Session.getActiveUser().getEmail() || ''; } catch (e) {}
    }
    sh.appendRow([
      newId,
      data.ten,
      data.branch_id,
      yyyymmdd.slice(0, 4) + '-' + yyyymmdd.slice(4, 6) + '-' + yyyymmdd.slice(6),
      hh,
      '',                                     // Giờ đóng
      data.nhan_vien.join(','),
      'dang_mo',
      Number(data.tien_mo) || 0,
      0,                                      // Tiền đóng
      0,                                      // Tiền lệch
      0,                                      // Doanh thu
      0,                                      // Số đơn
      String(data.ghi_chu || ''),
      now.toISOString(),
      '',                                     // Đóng lúc
      nguoiMo,
      ''                                      // Người đóng
    ]);

    return { success: true, ca: { id: newId, ten: data.ten, branch_id: data.branch_id, status: 'dang_mo' } };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Đóng ca: tính doanh thu từ Sheet DonHang trong khoảng [tao_luc, NOW] cùng branch.
 * @param {string} maCa
 * @param {Object} data - { tien_dong, ghi_chu?, nguoi_dong? }
 */
function sheet_caposClose(maCa, data) {
  try {
    if (!maCa) return { error: 'Thiếu mã ca' };
    data = data || {};
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _capos_ensureSheet_(r.ss);
    var rows = sh.getDataRange().getValues();
    var idx = _capos_buildIdx_(rows[0]);

    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][idx.id]) !== maCa) continue;
      var ca = _capos_rowToObj_(rows[i], idx);
      if (ca.trang_thai !== 'dang_mo') {
        return { error: 'Ca không ở trạng thái đang mở (hiện: ' + ca.trang_thai + ')' };
      }

      // Tính doanh thu + số đơn từ DonHang
      var orders = _readDonHang_(ca.tao_luc, new Date().toISOString(), ca.branch_id) || [];
      if (orders.error) orders = [];
      var doanhThu = 0, soDon = 0;
      orders.forEach(function(o) {
        if (o.status === 'cancelled' || o.status === 'huy') return;
        doanhThu += Number(o.total || o.tong_tien || 0);
        soDon++;
      });

      var tienDong = Number(data.tien_dong) || 0;
      var tienLech = tienDong - ca.tien_mo - doanhThu; // chênh lệch so với expected
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

      var rn = i + 1;
      sh.getRange(rn, idx.gioDong + 1).setValue(hh);
      sh.getRange(rn, idx.trangThai + 1).setValue('da_dong');
      sh.getRange(rn, idx.tienDong + 1).setValue(tienDong);
      sh.getRange(rn, idx.tienLech + 1).setValue(tienLech);
      sh.getRange(rn, idx.doanhThu + 1).setValue(doanhThu);
      sh.getRange(rn, idx.soDon + 1).setValue(soDon);
      sh.getRange(rn, idx.dongLuc + 1).setValue(now.toISOString());
      // M-17.47: fallback email Google nếu frontend không truyền nguoi_dong
      var nguoiDong = String(data.nguoi_dong || '');
      if (!nguoiDong) {
        try { nguoiDong = Session.getActiveUser().getEmail() || ''; } catch (e) {}
      }
      if (nguoiDong) sh.getRange(rn, idx.nguoiDong + 1).setValue(nguoiDong);
      if (data.ghi_chu) {
        var oldNote = String(rows[i][idx.note] || '');
        sh.getRange(rn, idx.note + 1).setValue(oldNote ? oldNote + ' | ' + data.ghi_chu : data.ghi_chu);
      }

      return {
        success: true,
        ca_id: maCa,
        doanh_thu: doanhThu,
        so_don: soDon,
        tien_lech: tienLech,
        message: 'Đã đóng ca ' + ca.ten + ' — DT ' + doanhThu.toLocaleString('vi-VN') + 'đ / ' + soDon + ' đơn'
      };
    }
    return { error: 'Không tìm thấy ca ' + maCa };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Cập nhật danh sách nhân viên trong ca (gán/bỏ).
 * @param {string} maCa
 * @param {Array<string>} staffIds - mảng UUID nhân viên (replace toàn bộ)
 */
function sheet_caposAssignStaff(maCa, staffIds) {
  try {
    if (!maCa) return { error: 'Thiếu mã ca' };
    if (!Array.isArray(staffIds)) return { error: 'staffIds phải là mảng' };
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = _capos_ensureSheet_(r.ss);
    var rows = sh.getDataRange().getValues();
    var idx = _capos_buildIdx_(rows[0]);
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][idx.id]) !== maCa) continue;
      sh.getRange(i + 1, idx.nhanVien + 1).setValue(staffIds.join(','));
      return { success: true, count: staffIds.length };
    }
    return { error: 'Không tìm thấy ca ' + maCa };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Doanh thu chia đều cho nhân viên trong ca.
 * MVP: chia đều theo số nhân viên (1 ca 2 NV → mỗi NV 50%).
 * Wave sau: cần thêm cột nhan_vien_ban vào DonHang để tính chính xác.
 */
function sheet_caposRevenueByStaff(maCa) {
  try {
    if (!maCa) return { error: 'Thiếu mã ca' };
    var list = sheet_caposList({});
    if (list.error) return { error: list.error };
    var ca = null;
    for (var i = 0; i < list.items.length; i++) {
      if (list.items[i].id === maCa) { ca = list.items[i]; break; }
    }
    if (!ca) return { error: 'Không tìm thấy ca ' + maCa };

    var doanhThu = ca.doanh_thu || 0;
    var soDon = ca.so_don || 0;
    var nv = ca.nhan_vien || [];

    // Nếu ca đang mở, recalc realtime
    if (ca.trang_thai === 'dang_mo') {
      var orders = _readDonHang_(ca.tao_luc, new Date().toISOString(), ca.branch_id) || [];
      if (!orders.error) {
        doanhThu = 0; soDon = 0;
        orders.forEach(function(o) {
          if (o.status === 'cancelled' || o.status === 'huy') return;
          doanhThu += Number(o.total || o.tong_tien || 0);
          soDon++;
        });
      }
    }

    var perStaff = nv.length > 0 ? Math.round(doanhThu / nv.length) : 0;
    var perOrder = nv.length > 0 ? Math.round(soDon / nv.length) : 0;
    return {
      ca_id: maCa,
      ca_ten: ca.ten,
      branch_id: ca.branch_id,
      trang_thai: ca.trang_thai,
      doanh_thu_ca: doanhThu,
      so_don_ca: soDon,
      nhan_vien: nv.map(function(id) {
        return { staff_id: id, doanh_thu: perStaff, so_don: perOrder };
      }),
      method: 'split_equal_by_staff_count',
      note: 'MVP: chia đều theo số NV. Wave sau sẽ track NV bán từng đơn để chia chính xác.'
    };
  } catch (e) {
    return { error: e.message };
  }
}

// =====================================================================
// DRAFT ORDER (M-17.17) — Click món = ghi DonHang + ChiTietDon NGAY
// Apps Script ghi sheet trực tiếp, KHÔNG gọi backend (Sheet=SoT, bypass lỗi mã 0)
// Backend NestJS chỉ là cache (best-effort sync sau).
//
// Lifecycle:
//  1. Click món lần đầu → sheet_orderDraftCreate → tạo Mã đơn + insert DonHang status='cho_thanh_toan'
//  2. Click thêm món → sheet_orderDraftAddItem → insert ChiTietDon + update DonHang.tổng
//  3. Tăng/giảm qty → sheet_orderDraftUpdateItem
//  4. Xoá item → sheet_orderDraftRemoveItem
//  5. Clear cart → sheet_orderDraftCancel (xoá đơn + chi tiết)
//  6. Bấm Thanh toán → sheet_orderFinalize → update status + ghi ThuChi + LogDiem
// =====================================================================

/**
 * Sinh Mã đơn mới: DH + YYYYMMDD + 4-digit seq trong ngày.
 */
function _orderGenCode_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('DonHang');
  var d = new Date();
  var pad = function(n){ return n<10?'0'+n:''+n; };
  var prefix = 'DH' + d.getFullYear() + pad(d.getMonth()+1) + pad(d.getDate());
  if (!sh) return prefix + '0001';
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return prefix + '0001';
  // Resolve cột "Mã đơn" theo header (chống lệch cột khi sheet split-schema)
  var col = _buildColMap_(data[0]);
  var iId = _col_(col, ['Mã đơn', 'order_id', 'Mã'], 0);
  var seq = 1;
  for (var i = 1; i < data.length; i++) {
    var id = String(data[i][iId] || '');
    if (id.indexOf(prefix) === 0) {
      var n = parseInt(id.replace(prefix, ''), 10);
      if (!isNaN(n) && n >= seq) seq = n + 1;
    }
  }
  return prefix + ('000' + seq).slice(-4);
}

/**
 * Tạo đơn tạm mới (status='cho_thanh_toan'). Trả Mã đơn.
 */
function sheet_orderDraftCreate(payload) {
  try {
    payload = payload || {};
    var lock = LockService.getDocumentLock();
    lock.tryLock(10000);
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('DonHang');
    if (!sh) return { error: 'Sheet DonHang chưa khởi tạo' };
    var orderId = _orderGenCode_();
    var now = new Date();
    var hS = sh.getDataRange().getValues()[0] || [];
    var rm = {
      'Mã đơn': orderId, 'order_id': orderId, 'Mã': orderId,
      'Ngày giờ': now, 'Ngày tạo': now, 'created_at': now.toISOString(),
      'Khách': payload.customer_name || '', 'customer_name': payload.customer_name || '',
      'Bàn/Phòng': payload.ban || '',
      'Tổng tiền (đ)': 0, 'Tổng tiền': 0, 'total': 0,
      'Giảm': 0, 'Giảm giá (đ)': 0, 'discount': 0,
      'Thanh toán': '', 'Hình thức TT': '', 'phuong_thuc_tt': '',
      'Trạng thái': 'cho_thanh_toan', 'status': 'cho_thanh_toan',
      'Nhân viên': payload.nv_name || '',
      'Mã chi nhánh': payload.branch_id || '', 'branch_id': payload.branch_id || '',
      'Mã khách': payload.customer_id || '', 'customer_id': payload.customer_id || '',
      'Mã người dùng': payload.nv_id || '',
      'Tạm tính (đ)': 0, 'Tạm tính': 0, 'subtotal': 0,
      'Thuế (đ)': 0,
      'Mã khuyến mãi': '',
      'Điểm dùng': 0,
      'Ghi chú': payload.note || '',
      'Kênh bán': 'POS'
    };
    var row = hS.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    sh.appendRow(row);
    lock.releaseLock();
    return { order_id: orderId, ma_don: orderId };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Add 1 line ChiTietDon + update Tổng tiền DonHang.
 */
function sheet_orderDraftAddItem(orderId, item) {
  var lock = null;
  try {
    if (!orderId || !item) return { error: 'Thiếu orderId/item' };
    lock = LockService.getDocumentLock();
    var got = lock.tryLock(10000);
    if (!got) return { error: 'Lock timeout — sheet đang busy, thử lại' };
    var ss = SpreadsheetApp.getActive();
    var shCT = ss.getSheetByName('ChiTietDon');
    // M-17.59: tự init header nếu sheet trống/chưa có header
    if (!shCT) {
      shCT = ss.insertSheet('ChiTietDon');
    }
    var defaultHeaders = ['Mã', 'Mã đơn', 'Mã chi nhánh', 'Mã món', 'Tên món', 'Giá bán (đ)',
                          'Giá vốn (đ)', 'Số lượng', 'Tạm tính (đ)', 'Trạng thái', 'Ghi chú', 'Ngày tạo'];
    var existingRange = shCT.getDataRange();
    var hCT = existingRange.getValues()[0] || [];
    // Nếu sheet trống hoặc header không có 'Mã đơn' (sheet hỏng) → set header chuẩn
    var hasOrderCol = hCT.some(function(h) { return String(h).trim() === 'Mã đơn' || String(h).trim() === 'order_id'; });
    if (!hCT.length || !hasOrderCol || (hCT.length === 1 && !hCT[0])) {
      shCT.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]);
      SpreadsheetApp.flush();
      hCT = defaultHeaders;
    }
    var ctId = orderId + '-' + Utilities.getUuid().slice(0, 6);
    var price = Number(item.price || item.gia_ban) || 0;
    var qty = Number(item.qty) || 1;
    var lineTotal = price * qty;
    var now = new Date();
    var rm = {
      'Mã': ctId, 'id': ctId,
      'Mã đơn': orderId, 'order_id': orderId,
      'Mã chi nhánh': item.branch_id || '', 'branch_id': item.branch_id || '',
      'Mã món': item.menu_id || item.id || '', 'menu_id': item.menu_id || item.id || '',
      'Tên món': item.name || item.ten || '', 'menu_name': item.name || item.ten || '',
      'Giá bán (đ)': price, 'price': price,
      'Giá vốn (đ)': Number(item.cost) || 0, 'cost': Number(item.cost) || 0,
      'Số lượng': qty, 'quantity': qty,
      'Tạm tính (đ)': lineTotal, 'subtotal': lineTotal,
      'Trạng thái': 'cho_thanh_toan', 'status': 'cho_thanh_toan',
      'Ghi chú': item.note || '', 'note': item.note || '',
      'Ngày tạo': now, 'created_at': now.toISOString()
    };
    var row = hCT.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    shCT.appendRow(row);
    _orderRecalcTotal_(orderId);
    lock.releaseLock();
    return { ct_id: ctId, line_total: lineTotal, order_id: orderId };
  } catch (e) {
    try { if (lock) lock.releaseLock(); } catch (eLock) { /* noop */ }
    return { error: 'sheet_orderDraftAddItem: ' + e.message };
  }
}

/**
 * Update qty + tạm tính của 1 ChiTietDon row.
 */
function sheet_orderDraftUpdateItem(orderId, ctId, newQty) {
  try {
    if (!orderId || !ctId) return { error: 'Thiếu orderId/ctId' };
    var lock = LockService.getDocumentLock();
    lock.tryLock(10000);
    var ss = SpreadsheetApp.getActive();
    var shCT = ss.getSheetByName('ChiTietDon');
    if (!shCT) { lock.releaseLock(); return { error: 'Sheet ChiTietDon chưa khởi tạo' }; }
    var data = shCT.getDataRange().getValues();
    var col = _buildColMap_(data[0] || []);
    var iId = _col_(col, ['Mã', 'id'], 0);
    var iPrice = _col_(col, ['Giá bán (đ)', 'price'], 5);
    var iQty = _col_(col, ['Số lượng', 'quantity'], 7);
    var iSub = _col_(col, ['Tạm tính (đ)', 'subtotal'], 8);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]) === String(ctId)) {
        var price = Number(data[i][iPrice]) || 0;
        var qty = Number(newQty) || 1;
        var lineTotal = price * qty;
        shCT.getRange(i + 1, iQty + 1).setValue(qty);
        shCT.getRange(i + 1, iSub + 1).setValue(lineTotal);
        _orderRecalcTotal_(orderId);
        lock.releaseLock();
        return { ct_id: ctId, qty: qty, line_total: lineTotal };
      }
    }
    lock.releaseLock();
    return { error: 'Không tìm thấy ' + ctId };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Xoá 1 ChiTietDon row + recompute total.
 */
function sheet_orderDraftRemoveItem(orderId, ctId) {
  try {
    var lock = LockService.getDocumentLock();
    lock.tryLock(10000);
    var ss = SpreadsheetApp.getActive();
    var shCT = ss.getSheetByName('ChiTietDon');
    if (!shCT) { lock.releaseLock(); return { error: 'Sheet ChiTietDon chưa khởi tạo' }; }
    var data = shCT.getDataRange().getValues();
    var col = _buildColMap_(data[0] || []);
    var iId = _col_(col, ['Mã', 'id'], 0);
    for (var i = data.length - 1; i >= 1; i--) {
      if (String(data[i][iId]) === String(ctId)) {
        shCT.deleteRow(i + 1);
        break;
      }
    }
    _orderRecalcTotal_(orderId);
    lock.releaseLock();
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Cancel cả đơn — xoá DonHang row + tất cả ChiTietDon.
 */
function sheet_orderDraftCancel(orderId) {
  try {
    var lock = LockService.getDocumentLock();
    lock.tryLock(10000);
    var ss = SpreadsheetApp.getActive();
    var shO = ss.getSheetByName('DonHang');
    var shCT = ss.getSheetByName('ChiTietDon');
    if (shCT) {
      var dCT = shCT.getDataRange().getValues();
      var cCT = _buildColMap_(dCT[0] || []);
      var iCTOrd = _col_(cCT, ['Mã đơn', 'order_id'], 1);
      for (var i = dCT.length - 1; i >= 1; i--) {
        if (String(dCT[i][iCTOrd]) === String(orderId)) shCT.deleteRow(i + 1);
      }
    }
    if (shO) {
      var dO = shO.getDataRange().getValues();
      var cO = _buildColMap_(dO[0] || []);
      var iOId = _col_(cO, ['Mã đơn', 'order_id', 'Mã'], 0);
      for (var j = dO.length - 1; j >= 1; j--) {
        if (String(dO[j][iOId]) === String(orderId)) shO.deleteRow(j + 1);
      }
    }
    lock.releaseLock();
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Recompute Tổng tiền + Tạm tính cho DonHang dựa trên ChiTietDon hiện tại.
 */
function _orderRecalcTotal_(orderId) {
  var ss = SpreadsheetApp.getActive();
  var shCT = ss.getSheetByName('ChiTietDon');
  var shO = ss.getSheetByName('DonHang');
  if (!shCT || !shO) return;
  var dCT = shCT.getDataRange().getValues();
  var cCT = _buildColMap_(dCT[0] || []);
  var iOrd = _col_(cCT, ['Mã đơn', 'order_id'], 1);
  var iSub = _col_(cCT, ['Tạm tính (đ)', 'subtotal'], 8);
  var subtotal = 0;
  for (var i = 1; i < dCT.length; i++) {
    if (String(dCT[i][iOrd]) === String(orderId)) {
      subtotal += Number(dCT[i][iSub]) || 0;
    }
  }
  var dO = shO.getDataRange().getValues();
  var cO = _buildColMap_(dO[0] || []);
  var iOId = _col_(cO, ['Mã đơn', 'order_id', 'Mã'], 0);
  var iOSub = _col_(cO, ['Tạm tính (đ)', 'Tạm tính', 'subtotal'], -1);
  var iOTotal = _col_(cO, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
  var iODisc = _col_(cO, ['Giảm giá (đ)', 'Giảm', 'Giảm giá', 'discount'], -1);
  for (var j = 1; j < dO.length; j++) {
    if (String(dO[j][iOId]) === String(orderId)) {
      var disc = iODisc >= 0 ? (Number(dO[j][iODisc]) || 0) : 0;
      var total = subtotal - disc;
      if (iOSub >= 0) shO.getRange(j + 1, iOSub + 1).setValue(subtotal);
      shO.getRange(j + 1, iOTotal + 1).setValue(total);
      break;
    }
  }
}

/**
 * Finalize đơn — update status='hoan_thanh', set hình thức TT, ghi ThuChi + LogDiem.
 */
function sheet_orderFinalize(orderId, payment) {
  try {
    payment = payment || {};
    var lock = LockService.getDocumentLock();
    lock.tryLock(10000);
    var ss = SpreadsheetApp.getActive();
    var shO = ss.getSheetByName('DonHang');
    if (!shO) { lock.releaseLock(); return { error: 'Sheet DonHang chưa khởi tạo' }; }
    var dO = shO.getDataRange().getValues();
    var cO = _buildColMap_(dO[0] || []);
    var iId = _col_(cO, ['Mã đơn', 'order_id', 'Mã'], 0);
    var iStatus = _col_(cO, ['Trạng thái', 'status'], 7);
    var iPm = _col_(cO, ['Hình thức TT', 'Thanh toán', 'phuong_thuc_tt'], -1);
    var iTotal = _col_(cO, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
    var iCust = _col_(cO, ['Mã khách', 'customer_id'], -1);
    var iBranch = _col_(cO, ['Mã chi nhánh', 'branch_id'], -1);
    var iCustName = _col_(cO, ['Khách', 'customer_name'], -1);
    var iDisc = _col_(cO, ['Giảm giá (đ)', 'Giảm', 'discount'], -1);
    var iDiem = _col_(cO, ['Điểm dùng', 'diem_su_dung'], -1);
    var iPromo = _col_(cO, ['Mã khuyến mãi', 'promo_code'], -1);

    var now = new Date();
    var pmMap = { tien_mat:'Tiền mặt', chuyen_khoan:'Chuyển khoản', momo:'Momo', vnpay:'VNPay' };
    var hinhThuc = payment.wallet_id || 'tien_mat';
    var hinhThucVN = pmMap[hinhThuc] || hinhThuc;

    var orderRow = null, rowIdx = -1;
    for (var i = 1; i < dO.length; i++) {
      if (String(dO[i][iId]) === String(orderId)) { orderRow = dO[i]; rowIdx = i; break; }
    }
    if (!orderRow) { lock.releaseLock(); return { error: 'Không tìm thấy đơn ' + orderId }; }

    shO.getRange(rowIdx + 1, iStatus + 1).setValue('hoan_thanh');
    if (iPm >= 0) shO.getRange(rowIdx + 1, iPm + 1).setValue(hinhThucVN);
    if (iDiem >= 0 && payment.diem_su_dung) shO.getRange(rowIdx + 1, iDiem + 1).setValue(payment.diem_su_dung);
    if (iPromo >= 0 && payment.promo_code) shO.getRange(rowIdx + 1, iPromo + 1).setValue(payment.promo_code);
    if (iDisc >= 0 && payment.discount) {
      shO.getRange(rowIdx + 1, iDisc + 1).setValue(payment.discount);
      _orderRecalcTotal_(orderId);
    }
    // M-17.31: nếu PM=CK → build URL VietQR + ghi cột Link VietQR
    var iQR = _col_(cO, ['Link VietQR', 'qr_url'], -1);
    if (iQR >= 0 && hinhThuc === 'chuyen_khoan') {
      var totalForQR = Number(orderRow[iTotal]) || 0;
      if (payment.discount) totalForQR -= payment.discount;
      var bank = _getBranchBankInfo_(branchId);
      if (bank.bank_id && bank.bank_account) {
        var qrUrl = 'https://img.vietqr.io/image/' + encodeURIComponent(bank.bank_id) + '-'
                  + encodeURIComponent(bank.bank_account) + '-compact2.png'
                  + '?amount=' + totalForQR
                  + '&addInfo=' + encodeURIComponent(orderId)
                  + '&accountName=' + encodeURIComponent(bank.account_name || '');
        shO.getRange(rowIdx + 1, iQR + 1).setValue(qrUrl);
      }
    }

    var total = Number(orderRow[iTotal]) || 0;
    if (payment.discount) total -= payment.discount;
    var customerId = iCust >= 0 ? String(orderRow[iCust] || '') : '';
    var branchId = iBranch >= 0 ? String(orderRow[iBranch] || '') : '';
    var customerName = iCustName >= 0 ? String(orderRow[iCustName] || '') : '';
    // M-18.3: nếu sheet DonHang chưa lưu khách (user chọn KH SAU khi tạo draft) → lấy từ payment + write-back để tích điểm + báo cáo đúng
    if (!customerId && payment.customer_id) {
      customerId = String(payment.customer_id);
      if (iCust >= 0) shO.getRange(rowIdx + 1, iCust + 1).setValue(customerId);
    }
    if (!customerName && payment.customer_name) {
      customerName = String(payment.customer_name);
      if (iCustName >= 0) shO.getRange(rowIdx + 1, iCustName + 1).setValue(customerName);
    }

    // ChiTietDon — update status='hoan_thanh'
    var shCT = ss.getSheetByName('ChiTietDon');
    if (shCT) {
      var dCT = shCT.getDataRange().getValues();
      var cCT = _buildColMap_(dCT[0] || []);
      var iCTOrd = _col_(cCT, ['Mã đơn', 'order_id'], 1);
      var iCTSt = _col_(cCT, ['Trạng thái', 'status'], -1);
      if (iCTSt >= 0) {
        for (var k = 1; k < dCT.length; k++) {
          if (String(dCT[k][iCTOrd]) === String(orderId)) {
            shCT.getRange(k + 1, iCTSt + 1).setValue('hoan_thanh');
          }
        }
      }
    }

    // ThanhToan — ghi 1 dòng (M-17.21)
    var shPay = ss.getSheetByName('ThanhToan');
    if (shPay) {
      var hPay = shPay.getDataRange().getValues()[0] || [];
      var payId = 'TT-' + orderId;
      // Idempotent: skip nếu đã có
      var dPay = shPay.getDataRange().getValues();
      var iPayId = _col_(_buildColMap_(hPay), ['Mã', 'id'], 0);
      var dupPay = false;
      for (var p = 1; p < dPay.length; p++) {
        if (String(dPay[p][iPayId]) === payId) { dupPay = true; break; }
      }
      if (!dupPay) {
        var rmPay = {
          'Mã': payId, 'id': payId,
          'Mã đơn': orderId, 'order_id': orderId,
          'Hình thức': hinhThucVN, 'Phương thức': hinhThucVN, 'method': hinhThuc, 'phuong_thuc': hinhThuc,
          'Số tiền (đ)': total, 'Số tiền': total, 'amount': total, 'so_tien': total,
          'Ngày': now, 'created_at': now.toISOString(), 'Ngày tạo': now,
          'Ghi chú': payment.ghi_chu || ('Đơn POS ' + orderId),
          'Mã chi nhánh': branchId, 'branch_id': branchId
        };
        shPay.appendRow(hPay.map(function(h) { return rmPay[String(h).trim()] != null ? rmPay[String(h).trim()] : ''; }));
      }
    }

    // ThuChi — ghi 1 dòng Thu
    var shTC = ss.getSheetByName('ThuChi');
    if (shTC) {
      var hTC = shTC.getDataRange().getValues()[0] || [];
      var tcId = 'TC-' + orderId;
      var rmTC = {
        'Mã': tcId, 'id': tcId,
        'Ngày': now.toISOString().slice(0, 10), 'ngay': now.toISOString().slice(0, 10),
        'Loại': 'Thu', 'loai': 'Thu',
        'Danh mục': 'Bán hàng POS', 'Hạng mục': 'Bán hàng POS', 'danh_muc': 'Bán hàng POS',
        'Số tiền (đ)': total, 'so_tien': total,
        'Hình thức': hinhThucVN, 'Phương thức': hinhThucVN, 'phuong_thuc': hinhThucVN,
        'Mô tả': 'Đơn POS ' + orderId + (customerName ? ' — ' + customerName : ''),
        'Ghi chú': 'Đơn POS ' + orderId,
        'Mã chi nhánh': branchId, 'branch_id': branchId,
        'Người tạo': payment.nv_name || 'POS', 'Người thực hiện': payment.nv_name || 'POS',
        'Ngày tạo': now, 'created_at': now.toISOString(),
        'Chứng từ': orderId
      };
      shTC.appendRow(hTC.map(function(h){ return rmTC[String(h).trim()] != null ? rmTC[String(h).trim()] : ''; }));
    }

    // LogDiem — M-17.56: dùng rule engine pointsRule_calcForOrder
    if (customerId) {
      var shLD = ss.getSheetByName('LogDiem');
      if (shLD) {
        var hLD = shLD.getDataRange().getValues()[0] || [];
        // Lookup hạng VIP khách
        var hangVip = '';
        try {
          var shKH = ss.getSheetByName('KhachHang');
          if (shKH) {
            var dKH = shKH.getDataRange().getValues();
            var cKH = _buildColMap_(dKH[0] || []);
            var iKHId = _col_(cKH, ['Mã', 'id'], 0);
            var iKHHang = _col_(cKH, ['Hạng VIP', 'hang_vip', 'Hạng'], -1);
            if (iKHHang >= 0) {
              for (var kk = 1; kk < dKH.length; kk++) {
                if (String(dKH[kk][iKHId]) === String(customerId)) {
                  hangVip = String(dKH[kk][iKHHang] || '');
                  break;
                }
              }
            }
          }
        } catch (eKH) { /* noop */ }

        var calc = (typeof pointsRule_calcForOrder === 'function')
          ? pointsRule_calcForOrder({ total: total, ma_km: payment.promo_code || '', hang_vip: hangVip })
          : { diem: Math.floor(total / 10000), breakdown: [] };
        var diemTich = calc.diem || 0;
        var diemDung = payment.diem_su_dung || 0;
        var lyDoTich = 'Tích điểm đơn ' + orderId
                     + (calc.breakdown && calc.breakdown.length
                         ? ' [' + calc.breakdown.map(function(b){ return b.ten + (b.he_so ? '' : ':+' + b.diem); }).join(' | ') + ']'
                         : '');
        // M-17.21: schema 'Lý do' (sheet thực) + alias 'Mô tả' (legacy)
        if (diemTich > 0) {
          var ldId1 = orderId + '-DT';
          var rmLD1 = {
            'Mã': ldId1, 'id': ldId1,
            'Mã khách': customerId, 'customer_id': customerId,
            'Mã đơn': orderId, 'order_id': orderId,
            'Loại': 'tich', 'type': 'tich',
            'Điểm': diemTich, 'points': diemTich,
            'Lý do': lyDoTich, 'Mô tả': lyDoTich, 'reason': lyDoTich,
            'Ngày': now, 'created_at': now.toISOString()
          };
          shLD.appendRow(hLD.map(function(h){ return rmLD1[String(h).trim()] != null ? rmLD1[String(h).trim()] : ''; }));
        }
        if (diemDung > 0) {
          var ldId2 = orderId + '-DD';
          var rmLD2 = {
            'Mã': ldId2, 'id': ldId2,
            'Mã khách': customerId, 'customer_id': customerId,
            'Mã đơn': orderId, 'order_id': orderId,
            'Loại': 'dung', 'type': 'dung',
            'Điểm': -diemDung, 'points': -diemDung,
            'Lý do': 'Dùng điểm đơn ' + orderId, 'Mô tả': 'Dùng điểm đơn ' + orderId, 'reason': 'Dùng điểm đơn ' + orderId,
            'Ngày': now, 'created_at': now.toISOString()
          };
          shLD.appendRow(hLD.map(function(h){ return rmLD2[String(h).trim()] != null ? rmLD2[String(h).trim()] : ''; }));
        }

        // M-17.79: Update cột "Điểm tích luỹ" trong KhachHang (delta = diemTich - diemDung)
        var delta = (diemTich || 0) - (diemDung || 0);
        if (delta !== 0) {
          try {
            var shKHUp = ss.getSheetByName('KhachHang');
            if (shKHUp) {
              var dKHUp = shKHUp.getDataRange().getValues();
              var cKHUp = _buildColMap_(dKHUp[0] || []);
              var iKHUId = _col_(cKHUp, ['Mã', 'id'], 0);
              var iKHUDiem = _col_(cKHUp, ['Điểm tích luỹ', 'Điểm', 'points'], 4);
              var iKHUTong = _col_(cKHUp, ['Tổng chi tiêu (đ)', 'Tổng chi tiêu', 'tong_chi_tieu'], -1);
              if (iKHUDiem >= 0) {
                for (var kkU = 1; kkU < dKHUp.length; kkU++) {
                  if (String(dKHUp[kkU][iKHUId]) === String(customerId)) {
                    var oldDiem = Number(dKHUp[kkU][iKHUDiem]) || 0;
                    shKHUp.getRange(kkU + 1, iKHUDiem + 1).setValue(Math.max(0, oldDiem + delta));
                    // Cộng dồn tổng chi tiêu nếu có cột
                    if (iKHUTong >= 0) {
                      var oldTong = Number(dKHUp[kkU][iKHUTong]) || 0;
                      shKHUp.getRange(kkU + 1, iKHUTong + 1).setValue(oldTong + total);
                    }
                    break;
                  }
                }
              }
            }
          } catch (eUp) { /* noop — không block finalize */ }
        }
      }
    }

    lock.releaseLock();
    var thua = Math.max(0, (payment.so_tien_nhan || 0) - total);
    return { ok: true, ma_don: orderId, tong_tien: total, tien_thua: thua };
  } catch (e) {
    return { error: e.message };
  }
}

// =====================================================================
// MENU UPDATE + RECIPE (M-17.41) — Sửa món + công thức trực tiếp Sheet
// =====================================================================

function sheet_updateMenuItem(menuId, data) {
  try {
    if (!menuId) return { error: 'Thiếu menuId' };
    data = data || {};
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('Menu');
    if (!sh) return { error: 'Sheet Menu chưa khởi tạo' };
    var rows = sh.getDataRange().getValues();
    var col = _buildColMap_(rows[0]);
    var iId    = _col_(col, ['SKU', 'Mã', 'id'], 0);
    var map = {
      ten:        _col_(col, ['Tên món', 'name'], -1),
      nhom:       _col_(col, ['Nhóm', 'category_name'], -1),
      gia_ban:    _col_(col, ['Giá bán (đ)', 'price'], -1),
      don_vi:     _col_(col, ['Đơn vị'], -1),
      is_active:  _col_(col, ['Hoạt động', 'Trạng thái'], -1),
      mo_ta:      _col_(col, ['Mô tả'], -1),
      ma_danh_muc:_col_(col, ['Mã danh mục'], -1),
      gia_von:    _col_(col, ['Giá vốn (đ)', 'cost'], -1),
      anh_url:    _col_(col, ['Ảnh', 'image_url'], -1)
    };
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][iId]) === String(menuId)) {
        Object.keys(map).forEach(function(k) {
          if (data[k] != null && map[k] >= 0) {
            var v = data[k];
            // is_active: convert 'Đang bán'→TRUE / 'Ngừng bán'→FALSE
            if (k === 'is_active') {
              if (typeof v === 'string') {
                var s = v.toLowerCase();
                v = !(s.indexOf('ngừng') >= 0 || s === 'false' || s === 'no' || s === 'inactive' || s === 'tắt');
              }
            }
            sh.getRange(i + 1, map[k] + 1).setValue(v);
          }
        });
        return { success: true, id: menuId };
      }
    }
    return { error: 'Không tìm thấy món ' + menuId };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * M-17.41: Save công thức món vào sheet CongThucMon (replace tất cả lines của món).
 * @param {string} menuId
 * @param {Array} lines [{loai:'NL'|'BTP', ingredient_id, so_luong, don_vi}]
 */
function sheet_saveRecipe(menuId, lines) {
  try {
    if (!menuId) return { error: 'Thiếu menuId' };
    lines = lines || [];
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('CongThucMon');
    if (!sh) {
      sh = ss.insertSheet('CongThucMon');
      sh.appendRow(['Mã', 'Mã món', 'Loại', 'Mã nguyên liệu', 'Số lượng', 'Đơn vị']);
      sh.setFrozenRows(1);
    }
    var data = sh.getDataRange().getValues();
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iMid   = _col_(col, ['Mã món', 'menu_id'], 1);
    // 1. Xoá tất cả line cũ của menuId (từ dưới lên)
    for (var i = data.length - 1; i >= 1; i--) {
      if (String(data[i][iMid]) === String(menuId)) sh.deleteRow(i + 1);
    }
    // 2. Append line mới
    var headers = sh.getDataRange().getValues()[0] || [];
    lines.forEach(function(line, idx) {
      var ctId = menuId + '-CT' + (idx + 1);
      var rm = {
        'Mã': ctId, 'id': ctId,
        'Mã món': menuId, 'menu_id': menuId,
        'Loại': String(line.loai || 'NL').toUpperCase(), 'loai': line.loai || 'NL',
        'Mã nguyên liệu': line.ingredient_id || line.nl_id || line.btp_id || '',
        'Số lượng': Number(line.so_luong) || 0, 'so_luong': Number(line.so_luong) || 0,
        'Đơn vị': line.don_vi || '', 'don_vi': line.don_vi || ''
      };
      var row = headers.map(function(h){ return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
      sh.appendRow(row);
    });
    return { success: true, count: lines.length };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * M-17.41: List nguyên liệu cho dropdown chọn trong công thức.
 */
function sheet_ingredientList() {
  try {
    var ss = SpreadsheetApp.getActive();
    var items = [];
    // 1. Đọc KhoNguyenLieu
    var shNL = ss.getSheetByName('KhoNguyenLieu');
    if (shNL) {
      var dNL = shNL.getDataRange().getValues();
      if (dNL.length > 1) {
        var cNL = _buildColMap_(dNL[0]);
        var iId   = _col_(cNL, ['Mã', 'id'], 0);
        var iTen  = _col_(cNL, ['Tên', 'name'], 1);
        var iDV   = _col_(cNL, ['Đơn vị', 'don_vi'], 2);
        var iGia  = _col_(cNL, ['Giá nhập TB (đ)', 'gia_nhap_tb'], 4);
        for (var i = 1; i < dNL.length; i++) {
          if (!dNL[i][iId]) continue;
          items.push({
            id:     String(dNL[i][iId]),
            ten:    String(dNL[i][iTen] || ''),
            don_vi: String(dNL[i][iDV] || ''),
            gia:    Number(dNL[i][iGia]) || 0,
            loai:   'NL',
            label:  '🥬 ' + String(dNL[i][iTen] || '') + ' (' + String(dNL[i][iDV] || '') + ')'
          });
        }
      }
    }
    // 2. Đọc KhoBTP
    var shBTP = ss.getSheetByName('KhoBTP');
    if (shBTP) {
      var dBTP = shBTP.getDataRange().getValues();
      if (dBTP.length > 1) {
        var cBTP = _buildColMap_(dBTP[0]);
        var iBId  = _col_(cBTP, ['Mã', 'id'], 0);
        var iBBId = _col_(cBTP, ['Mã bán thành phẩm', 'btp_id'], 1);
        var iBTen = _col_(cBTP, ['Tên', 'name'], 2);
        var iBDV  = _col_(cBTP, ['Đơn vị', 'don_vi'], 3);
        var iBGia = _col_(cBTP, ['Giá thành (đ)', 'gia_thanh'], 5);
        for (var k = 1; k < dBTP.length; k++) {
          var bid = String(dBTP[k][iBBId] || dBTP[k][iBId] || '');
          if (!bid) continue;
          items.push({
            id:     bid,
            ten:    String(dBTP[k][iBTen] || ''),
            don_vi: String(dBTP[k][iBDV] || ''),
            gia:    Number(dBTP[k][iBGia]) || 0,
            loai:   'BTP',
            label:  '🧪 ' + String(dBTP[k][iBTen] || '') + ' (' + String(dBTP[k][iBDV] || '') + ') [BTP]'
          });
        }
      }
    }
    return { items: items, total: items.length };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

/**
 * M-17.41: Load công thức của 1 món để hiển thị trong modal sửa món.
 */
function sheet_getMenuRecipe(menuId) {
  try {
    if (!menuId) return { lines: [] };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('CongThucMon');
    if (!sh) return { lines: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { lines: [] };
    var col = _buildColMap_(data[0]);
    var iMid   = _col_(col, ['Mã món', 'menu_id'], 1);
    var iLoai  = _col_(col, ['Loại', 'loai'], 2);
    var iNlid  = _col_(col, ['Mã nguyên liệu', 'ingredient_id'], 3);
    var iSL    = _col_(col, ['Số lượng', 'so_luong'], 4);
    var iDV    = _col_(col, ['Đơn vị', 'don_vi'], 5);
    var lines = [];
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iMid]) !== String(menuId)) continue;
      lines.push({
        loai:           String(data[i][iLoai] || 'NL').toUpperCase(),
        ingredient_id:  String(data[i][iNlid] || ''),
        so_luong:       Number(data[i][iSL]) || 0,
        don_vi:         String(data[i][iDV] || '')
      });
    }
    return { lines: lines };
  } catch (e) {
    return { error: e.message, lines: [] };
  }
}

// =====================================================================
// KÊNH BÁN (M-17.40) — quản lý sàn TMĐT (Shopee/Grab/GoJek/Baemin) + token API
// =====================================================================

function sheet_channelList() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KenhBan');
    if (!sh) return { items: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [] };
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iTen   = _col_(col, ['Tên kênh', 'ten'], 1);
    var iIcon  = _col_(col, ['Icon', 'icon'], 2);
    var iApiUrl= _col_(col, ['API URL', 'api_url'], 3);
    var iToken = _col_(col, ['API Token', 'api_token'], 4);
    var iWebhk = _col_(col, ['Webhook URL', 'webhook_url'], 5);
    var iPhi   = _col_(col, ['Phí kênh (%)', 'phi_pct'], 6);
    var iAct   = _col_(col, ['Hoạt động', 'is_active'], 7);
    var iNote  = _col_(col, ['Ghi chú', 'ghi_chu'], 8);
    var iCre   = _col_(col, ['Ngày tạo', 'created_at'], 9);
    var items = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[iId]) continue;
      items.push({
        id:           String(row[iId]),
        ten:          String(row[iTen] || ''),
        icon:         String(row[iIcon] || ''),
        api_url:      String(row[iApiUrl] || ''),
        api_token_masked: row[iToken] ? '••••' + String(row[iToken]).slice(-4) : '',
        api_token:    String(row[iToken] || ''),
        webhook_url:  String(row[iWebhk] || ''),
        phi_pct:      Number(row[iPhi]) || 0,
        is_active:    !_isFalsyKM_(row[iAct]),
        ghi_chu:      String(row[iNote] || ''),
        created_at:   row[iCre] instanceof Date ? row[iCre].toISOString() : String(row[iCre] || '')
      });
    }
    return { items: items, total: items.length };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

function sheet_channelCreate(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần tên kênh' };
    var id = String(data.id || data.ten).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'CH' + Date.now().toString().slice(-6);
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KenhBan');
    if (!sh) {
      sh = ss.insertSheet('KenhBan');
      sh.appendRow(['Mã', 'Tên kênh', 'Icon', 'API URL', 'API Token', 'Webhook URL', 'Phí kênh (%)', 'Hoạt động', 'Ghi chú', 'Ngày tạo']);
      sh.setFrozenRows(1);
    }
    // Check duplicate
    var existing = sh.getDataRange().getValues();
    for (var i = 1; i < existing.length; i++) {
      if (String(existing[i][0]).toUpperCase() === id) {
        return { error: 'Mã kênh "' + id + '" đã tồn tại' };
      }
    }
    sh.appendRow([
      id, data.ten, data.icon || '🛒', data.api_url || '', data.api_token || '',
      data.webhook_url || '', Number(data.phi_pct) || 0, data.is_active !== false,
      data.ghi_chu || '', new Date().toISOString()
    ]);
    return { success: true, id: id };
  } catch (e) { return { error: e.message }; }
}

function sheet_channelUpdate(id, data) {
  try {
    if (!id) return { error: 'Thiếu Mã kênh' };
    data = data || {};
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KenhBan');
    if (!sh) return { error: 'Sheet KenhBan chưa có' };
    var rows = sh.getDataRange().getValues();
    var col = _buildColMap_(rows[0]);
    var iId = _col_(col, ['Mã', 'id'], 0);
    var map = {
      ten: _col_(col, ['Tên kênh', 'ten'], -1),
      icon: _col_(col, ['Icon'], -1),
      api_url: _col_(col, ['API URL'], -1),
      api_token: _col_(col, ['API Token'], -1),
      webhook_url: _col_(col, ['Webhook URL'], -1),
      phi_pct: _col_(col, ['Phí kênh (%)'], -1),
      is_active: _col_(col, ['Hoạt động'], -1),
      ghi_chu: _col_(col, ['Ghi chú'], -1)
    };
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][iId]).toUpperCase() === String(id).toUpperCase()) {
        Object.keys(map).forEach(function(k) {
          if (data[k] != null && map[k] >= 0) {
            sh.getRange(i + 1, map[k] + 1).setValue(data[k]);
          }
        });
        return { success: true, id: id };
      }
    }
    return { error: 'Không tìm thấy kênh ' + id };
  } catch (e) { return { error: e.message }; }
}

function sheet_channelDelete(id) {
  try {
    if (!id) return { error: 'Thiếu Mã kênh' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KenhBan');
    if (!sh) return { error: 'Sheet KenhBan chưa có' };
    var rows = sh.getDataRange().getValues();
    for (var i = rows.length - 1; i >= 1; i--) {
      if (String(rows[i][0]).toUpperCase() === String(id).toUpperCase()) {
        sh.deleteRow(i + 1);
        return { success: true };
      }
    }
    return { error: 'Không tìm thấy kênh ' + id };
  } catch (e) { return { error: e.message }; }
}

// =====================================================================
// APPLY PROMO (M-17.28) — đọc KhuyenMai validate + cập nhật DonHang.Giảm giá
// =====================================================================

/**
 * Áp mã KM vào đơn: validate code, tính discount, update DonHang.
 * @param {string} orderId
 * @param {string} code
 * @returns {Object} { discount, final_total, promo_name, promo_id } | { error }
 */
function sheet_applyPromoFromKM(orderId, code) {
  try {
    if (!orderId || !code) return { error: 'Thiếu orderId hoặc mã KM' };
    var ss = SpreadsheetApp.getActive();

    // 1. Tìm mã KM trong sheet KhuyenMai
    var shKM = ss.getSheetByName('KhuyenMai');
    if (!shKM) return { error: 'Sheet KhuyenMai chưa khởi tạo' };
    var dKM = shKM.getDataRange().getValues();
    if (dKM.length < 2) return { error: 'Chưa có khuyến mãi nào' };
    var cKM = _buildColMap_(dKM[0]);
    // M-17.58: alias schema cũ
    // M-18.2: ưu tiên cột 'Mã KM' (cột A header sheet KhuyenMai khách hiện tại) trước cột alias 'Mã' (rỗng do merge schema cũ).
    var iId    = _col_(cKM, ['Mã KM', 'Mã', 'id'], 0);
    var iTen   = _col_(cKM, ['Tên khuyến mãi', 'Tên chương trình', 'Tên KM', 'ten_km'], 1);
    var iLoai  = _col_(cKM, ['Loại', 'loai'], 2);
    var iGT    = _col_(cKM, ['Giá trị', 'gia_tri'], 3);
    var iMin   = _col_(cKM, ['Đơn tối thiểu (đ)', 'Min đơn (đ)', 'Đơn tối thiểu', 'min_order'], 4);
    var iMax   = _col_(cKM, ['Giảm tối đa (đ)', 'Giảm tối đa', 'max_discount'], 5);
    var iAct   = _col_(cKM, ['Hoạt động', 'is_active'], 6);
    var iStart = _col_(cKM, ['Ngày bắt đầu', 'ngay_bat_dau'], 7);
    var iEnd   = _col_(cKM, ['Ngày kết thúc', 'Hạn dùng', 'ngay_ket_thuc'], 8);
    var iLuotMax = _col_(cKM, ['Lượt tối đa', 'so_lan_toi_da'], 10);
    var iDaDung  = _col_(cKM, ['Đã dùng', 'Lượt dùng', 'da_su_dung'], 11);
    var iSt    = _col_(cKM, ['Trạng thái', 'trang_thai'], 12);

    var km = null, kmRow = -1;
    var codeUpper = String(code).trim().toUpperCase();
    for (var i = 1; i < dKM.length; i++) {
      if (String(dKM[i][iId] || '').trim().toUpperCase() === codeUpper) {
        km = dKM[i]; kmRow = i; break;
      }
    }
    if (!km) return { error: 'Mã KM không tồn tại: ' + code };

    // 2. Validate active + status + ngày + lượt
    if (_isFalsyKM_(km[iAct])) return { error: 'Mã KM đã tắt' };
    var status = String(km[iSt] || 'active').toLowerCase();
    if (status && status !== 'active') return { error: 'Mã KM trạng thái: ' + status };
    var now = new Date();
    if (km[iStart] && km[iStart] instanceof Date && km[iStart] > now) return { error: 'Mã KM chưa đến ngày bắt đầu' };
    if (km[iEnd]   && km[iEnd]   instanceof Date && km[iEnd]   < now) return { error: 'Mã KM đã hết hạn' };
    var luotMax = Number(km[iLuotMax]) || 0;
    var daDung  = Number(km[iDaDung])  || 0;
    if (luotMax > 0 && daDung >= luotMax) return { error: 'Mã KM đã hết lượt sử dụng' };

    // 3. Lấy subtotal từ ChiTietDon (sum tạm tính các item của orderId)
    var subtotal = 0;
    var shCT = ss.getSheetByName('ChiTietDon');
    if (shCT) {
      var dCT = shCT.getDataRange().getValues();
      var cCT = _buildColMap_(dCT[0] || []);
      var iCOrd = _col_(cCT, ['Mã đơn', 'order_id'], 1);
      var iCSub = _col_(cCT, ['Tạm tính (đ)', 'subtotal'], 8);
      for (var k = 1; k < dCT.length; k++) {
        if (String(dCT[k][iCOrd]) === String(orderId)) {
          subtotal += Number(dCT[k][iCSub]) || 0;
        }
      }
    }
    if (subtotal <= 0) return { error: 'Đơn trống — chưa thể áp KM' };

    // 4. Validate min order
    var minOrder = Number(km[iMin]) || 0;
    if (subtotal < minOrder) {
      return { error: 'Đơn chưa đạt tối thiểu ' + (minOrder.toLocaleString('vi-VN')) + 'đ để áp KM (đơn hiện ' + subtotal.toLocaleString('vi-VN') + 'đ)' };
    }

    // M-18.0: compute discount qua backend (logic ẨN VPS)
    var loai = String(km[iLoai] || '').toLowerCase();
    var giaTri = Number(km[iGT]) || 0;
    var maxDisc = Number(km[iMax]) || 0;
    var discount = 0;
    try {
      var calcRes = apiPost('/v1/pos/engine/promo/calc-discount', {
        promo: { loai: loai, gia_tri: giaTri, max_discount: maxDisc, min_order: minOrder },
        subtotal: subtotal
      });
      if (calcRes && calcRes.valid) {
        discount = Number(calcRes.discount) || 0;
      } else if (calcRes && calcRes.error) {
        return { error: calcRes.error };
      }
    } catch (e) {
      // Backend down → fallback local (giữ business chạy)
      Logger.log('[APPLY-PROMO] backend fail, fallback local: ' + e.message);
      if (loai === 'percent' || loai === '%') discount = Math.floor(subtotal * giaTri / 100);
      else if (loai === 'amount' || loai === 'fixed' || loai === 'vnd') discount = giaTri;
      else if (loai === 'combo' || loai === 'gift') discount = giaTri;
      else discount = giaTri < 100 ? Math.floor(subtotal * giaTri / 100) : giaTri;
      if (maxDisc > 0 && discount > maxDisc) discount = maxDisc;
      if (discount > subtotal) discount = subtotal;
      if (discount < 0) discount = 0;
    }

    // 6. Update DonHang: Giảm giá + Mã khuyến mãi + recompute Tổng
    var shO = ss.getSheetByName('DonHang');
    if (shO) {
      var dO = shO.getDataRange().getValues();
      var cO = _buildColMap_(dO[0] || []);
      var iOId   = _col_(cO, ['Mã đơn', 'order_id'], 0);
      var iODisc = _col_(cO, ['Giảm giá (đ)', 'Giảm', 'Giảm giá', 'discount'], -1);
      var iOPromo= _col_(cO, ['Mã khuyến mãi', 'promo_code'], -1);
      for (var j = 1; j < dO.length; j++) {
        if (String(dO[j][iOId]) === String(orderId)) {
          if (iODisc >= 0) shO.getRange(j + 1, iODisc + 1).setValue(discount);
          if (iOPromo >= 0) shO.getRange(j + 1, iOPromo + 1).setValue(String(km[iId]));
          break;
        }
      }
      _orderRecalcTotal_(orderId);
    }

    return {
      discount: discount,
      final_total: subtotal - discount,
      promo_name: String(km[iTen] || code),
      promo_id: String(km[iId] || code),
      subtotal: subtotal,
      loai: loai,
      gia_tri: giaTri
    };
  } catch (e) {
    return { error: e.message };
  }
}

function _isFalsyKM_(v) {
  if (v === false || v === 0 || v === '0' || v == null) return true;
  var s = String(v).toLowerCase().trim();
  return s === 'false' || s === 'no' || s === 'không' || s === 'tắt' || s === 'inactive';
}

// =====================================================================
// SESSIONS (M-17.14 REVERT) — Đã migrate logic auth về backend NestJS VPS.
// Apps Script KHÔNG còn compare password / sinh JWT trong client.
// Chỉ giữ cache snapshot token vào sheet Sessions để khách xem lịch sử login (audit).
// Toàn bộ logic verify nằm ở backend `POST /v1/admin/login` (bcrypt + JWT signed).
// =====================================================================

/**
 * Cache snapshot session vào sheet Sessions (chỉ để audit, KHÔNG dùng để validate).
 * Frontend gọi sau khi backend trả token thành công.
 */
function sheet_sessionAuditLog(payload) {
  try {
    payload = payload || {};
    Logger.log('[SESSION-AUDIT] payload: ' + JSON.stringify(payload));
    var ss = SpreadsheetApp.getActive();
    var shS = ss.getSheetByName('Sessions');
    // M-17.33: auto-create sheet Sessions nếu chưa có (chống case khách chưa chạy KhoiTao)
    if (!shS) {
      Logger.log('[SESSION-AUDIT] Sessions sheet not found, creating...');
      shS = ss.insertSheet('Sessions');
      shS.appendRow(['Token đăng nhập', 'Mã người dùng', 'Tên đăng nhập',
                     'Mã chức vụ', 'Mã chi nhánh', 'Ngày tạo', 'Hết hạn']);
      shS.setFrozenRows(1);
    }
    var hS = shS.getDataRange().getValues()[0] || [];
    // Nếu header trống → set default
    if (!hS.length || !hS[0]) {
      var defaultHeaders = ['Token đăng nhập', 'Mã người dùng', 'Tên đăng nhập',
                            'Mã chức vụ', 'Mã chi nhánh', 'Ngày tạo', 'Hết hạn'];
      shS.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]);
      shS.setFrozenRows(1);
      hS = defaultHeaders;
    }
    var now = new Date();
    var rm = {
      'Token đăng nhập': payload.token || '', 'token': payload.token || '',
      'Mã người dùng':   payload.user_id || '', 'user_id': payload.user_id || '',
      'Tên đăng nhập':   payload.username || '', 'username': payload.username || '',
      'Mã chức vụ':      payload.role_id || payload.role || '', 'role_id': payload.role_id || '',
      'Mã chi nhánh':    payload.branch_id || '', 'branch_id': payload.branch_id || '',
      'Ngày tạo':        now, 'created_at': now.toISOString(),
      'Hết hạn':         payload.expires_at || '', 'expires_at': payload.expires_at || ''
    };
    var rr = hS.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    Logger.log('[SESSION-AUDIT] row to append: ' + JSON.stringify(rr));
    shS.appendRow(rr);
    Logger.log('[SESSION-AUDIT] ✓ appended row to Sessions');
    return { ok: true };
  } catch (e) {
    Logger.log('[SESSION-AUDIT] ERROR: ' + e.message + ' | stack: ' + (e.stack || ''));
    return { ok: false, error: e.message };
  }
}
