/**
 * BaoCaoUI.gs -- Wrapper goi /v1/pos/dashboard/* endpoints
 *
 * Module 7: Dashboard KPI + Top Mon + Top Khach + Revenue by Hour
 *
 * KHONG dung template literal (backtick) -- Apps Script V8 compat.
 * KHONG tinh toan logic -- chi goi API, tra ve ket qua cho UI.
 */

// =====================================================================
// DASHBOARD KPI
// =====================================================================

/**
 * KPI hom nay: tong_don, tong_tien, giam, khach_moi, don_huy, top5, chart
 * @param {string} [branchId] - UUID chi nhanh, bo qua de lay ALL
 * @returns {Object} DashboardKpi hoac {error}
 */
function bc_today(branchId) {
  try {
    var params = {};
    if (branchId && branchId !== 'ALL') params.branchId = branchId;
    return callApi('GET', '/v1/pos/dashboard/today', null);
  } catch (e) {
    Logger.log('bc_today ERROR: ' + e.message);
    return { error: e.message };
  }
}

/**
 * KPI 7 ngay gan nhat
 * @param {string} [branchId]
 * @returns {Object} DashboardKpi hoac {error}
 */
function bc_week(branchId) {
  try {
    return callApi('GET', '/v1/pos/dashboard/week', null);
  } catch (e) {
    Logger.log('bc_week ERROR: ' + e.message);
    return { error: e.message };
  }
}

/**
 * KPI thang hien tai
 * @param {string} [branchId]
 * @returns {Object} DashboardKpi hoac {error}
 */
function bc_month(branchId) {
  try {
    return callApi('GET', '/v1/pos/dashboard/month', null);
  } catch (e) {
    Logger.log('bc_month ERROR: ' + e.message);
    return { error: e.message };
  }
}

// =====================================================================
// TOP MON BAN CHAY
// =====================================================================

/**
 * Top mon ban chay (dung endpoint revenue-by-hour + top5 trong today/week/month)
 * @param {Object} params - { period: 'today'|'week'|'month', limit: 10, branchId }
 * @returns {Object} { data: [{menuItemId, tenSnapshot, soLuong, doanhThu}] } hoac {error}
 */
function bc_topMon(params) {
  try {
    params = params || {};
    var period = params.period || 'month';
    var query = '?period=' + encodeURIComponent(period);
    if (params.limit) query = query + '&limit=' + params.limit;
    if (params.branchId && params.branchId !== 'ALL') {
      query = query + '&branchId=' + encodeURIComponent(params.branchId);
    }
    // Top mon nam trong ket qua getDashboardKpi (field top5Mon)
    // Goi endpoint today/week/month de lay top5Mon
    var res = callApi('GET', '/v1/pos/dashboard/' + period, null);
    if (res && res.top5Mon) return { data: res.top5Mon };
    return res;
  } catch (e) {
    Logger.log('bc_topMon ERROR: ' + e.message);
    return { error: e.message };
  }
}

// =====================================================================
// TOP KHACH HANG
// =====================================================================

/**
 * Top khach hang chi tieu cao nhat trong period
 * @param {Object} params - { period: 'today'|'week'|'month', limit: 10, branchId }
 * @returns {Object} { data: [{customerId, ten, phone, hangVip, soDon, tongChiTieu, tbDon}] }
 */
function bc_topKhach(params) {
  try {
    params = params || {};
    var period = params.period || 'month';
    var limit = params.limit || 10;
    var query = '/v1/pos/dashboard/top-customers?period=' + encodeURIComponent(period) + '&limit=' + limit;
    if (params.branchId && params.branchId !== 'ALL') {
      query = query + '&branchId=' + encodeURIComponent(params.branchId);
    }
    return callApi('GET', query, null);
  } catch (e) {
    Logger.log('bc_topKhach ERROR: ' + e.message);
    return { error: e.message };
  }
}

// =====================================================================
// DOANH THU THEO GIO
// =====================================================================

/**
 * Phan bo doanh thu theo gio trong ngay (0-23)
 * @param {Object} params - { period: 'today'|'week'|'month', branchId }
 * @returns {Object} { data: [{gio, doanhThu, soDon}] } -- 24 phan tu
 */
function bc_revenueByHour(params) {
  try {
    params = params || {};
    var period = params.period || 'today';
    var query = '/v1/pos/dashboard/revenue-by-hour?period=' + encodeURIComponent(period);
    if (params.branchId && params.branchId !== 'ALL') {
      query = query + '&branchId=' + encodeURIComponent(params.branchId);
    }
    return callApi('GET', query, null);
  } catch (e) {
    Logger.log('bc_revenueByHour ERROR: ' + e.message);
    return { error: e.message };
  }
}

// =====================================================================
// SNAPSHOT HANG NGAY VAO SHEET BaoCao (idempotent)
// =====================================================================

/**
 * Ghi snapshot KPI cuoi ngay vao sheet "BaoCao".
 * Kiem tra dedup: neu da co dong cung ngay thi skip.
 * Goi boi trigger 23h hang ngay (bc_setupTrigger).
 */
function bc_snapshotDaily() {
  var SNAP_SHEET = 'BaoCao';
  var now = new Date();
  var yyyy = now.getFullYear();
  var mm = now.getMonth() + 1;
  var dd = now.getDate();
  var todayStr = yyyy + '-' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd;

  try {
    // Lay KPI hom nay tu backend
    var kpi = bc_today();
    if (!kpi || kpi.error) {
      Logger.log('bc_snapshotDaily: lay KPI loi: ' + (kpi && kpi.error));
      return;
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SNAP_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(SNAP_SHEET);
    }

    // Header neu sheet trong
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'ngay', 'tong_don', 'tong_tien', 'tong_giam',
        'so_khach_moi', 'so_don_huy', 'tb_don',
        'top1_ten', 'top1_sl', 'ghi_chu', 'created_at'
      ]);
    }

    // Kiem tra dedup
    var existData = sheet.getDataRange().getValues();
    for (var ri = 1; ri < existData.length; ri++) {
      if (String(existData[ri][0]).substring(0, 10) === todayStr) {
        Logger.log('bc_snapshotDaily: skip -- da co snapshot ngay ' + todayStr);
        return;
      }
    }

    // Lay top1 mon
    var top1Ten = '';
    var top1Sl = 0;
    if (kpi.top5Mon && kpi.top5Mon.length > 0) {
      top1Ten = kpi.top5Mon[0].tenSnapshot || '';
      top1Sl = kpi.top5Mon[0].soLuong || 0;
    }

    var nowStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      todayStr,
      kpi.tongDon || 0,
      kpi.tongTien || 0,
      kpi.tongGiam || 0,
      kpi.soKhachMoi || 0,
      kpi.soDonHuy || 0,
      kpi.tbDon || 0,
      top1Ten,
      top1Sl,
      '',
      nowStr
    ]);

    Logger.log('bc_snapshotDaily: ghi OK ngay=' + todayStr + ' tongTien=' + kpi.tongTien);
  } catch (e) {
    Logger.log('bc_snapshotDaily ERROR: ' + e.message);
  }
}

// =====================================================================
// SETUP TIME TRIGGER 23:00 HANG NGAY
// =====================================================================

/**
 * Thiet lap time trigger goi bc_snapshotDaily luc 23:00 hang ngay.
 * Chi goi 1 lan -- kiem tra neu da co trigger thi bo qua.
 */
function bc_setupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'bc_snapshotDaily') {
      Logger.log('bc_setupTrigger: trigger bc_snapshotDaily da ton tai');
      return;
    }
  }
  ScriptApp.newTrigger('bc_snapshotDaily')
    .timeBased()
    .everyDays(1)
    .atHour(23)
    .create();
  Logger.log('bc_setupTrigger: da tao trigger 23:00 hang ngay');
}
