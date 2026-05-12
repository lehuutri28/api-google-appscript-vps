/**
 * KhoiTao.gs — Tự tạo 29 SHEETS chuẩn cho quán Wecha POS.
 *
 * Schema chuẩn copy từ POS-FNB legacy (script-google-cham-cong-tang-hoc-vien/POS-FNB).
 *
 * Idempotent guarantees (Letri yêu cầu 2026-05-03):
 *   1. Sheet đã tồn tại → KHÔNG tạo lại, KHÔNG xoá data
 *   2. Header thiếu cột → thêm cột mới (KHÔNG xoá cột thừa)
 *   3. Seed data → check uniqueColumn → chỉ insert row CHƯA có
 *   4. Chạy lại nhiều lần → kết quả như nhau, KHÔNG ghi đè
 *
 * LUẬT header (Letri chốt 2026-05-03):
 *   - headers[]: tiếng Việt CÓ DẤU — hiển thị row 1 cho chủ quán đọc
 *   - keys[]:    English snake_case — code nội bộ + backward compat
 *   - uniqueColumn: index trong headers[] (0-based)
 *   - uniqueKey:    English key trong keys[] tương ứng uniqueColumn
 *   - seedRows[][]: giá trị theo thứ tự keys[] (KHÔNG phải headers)
 *
 * Gọi sau Bước 3 Wizard (chọn ngành) hoặc menu "Khởi tạo lại sheet".
 */

// =====================================================================
// SCHEMA 29 SHEETS (đồng bộ POS-FNB legacy)
// =====================================================================

var SHEET_SCHEMAS = {

  // ── RBAC + nhân viên ────────────────────────────────────────────────

  NguoiDung: {
    headers: ['Mã', 'Tên đăng nhập', 'Mật khẩu (đã mã)', 'Họ tên',
              'Mã chức vụ', 'Mã chi nhánh', 'Số điện thoại', 'Email',
              'Trạng thái', 'Ngày tạo'],
    keys:    ['id', 'username', 'password_hash', 'full_name',
              'role_id', 'branch_id', 'phone', 'email',
              'status', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    // M-17.34: seed password mặc định (Letri đổi sau khi đăng nhập lần đầu)
    seedRows: [
      ['U001', 'admin',   'admin123',    'Chủ quán',  'R001', 'BR001', '0900000001', 'admin@quanviet.vn',   'active', new Date().toISOString()],
      ['U002', 'thungan', 'thungan123',  'Thu ngân',  'R003', 'BR001', '0900000002', 'thungan@quanviet.vn', 'active', new Date().toISOString()],
      ['U003', 'phache',  'phache123',   'Pha chế',   'R004', 'BR001', '0900000003', 'phache@quanviet.vn',  'active', new Date().toISOString()]
    ]
  },

  ChucVu: {
    headers: ['Mã', 'Mã code chức vụ', 'Tên chức vụ', 'Mô tả'],
    keys:    ['id', 'role_code', 'role_name', 'description'],
    uniqueColumn: 1,
    uniqueKey: 'role_code',
    seedRows: [
      ['R001', 'OWNER',     'Chủ quán',  'Toàn quyền'],
      ['R002', 'MANAGER',   'Quản lý',   'Quản lý chi nhánh + báo cáo'],
      ['R003', 'CASHIER',   'Thu ngân',  'Tạo đơn + thanh toán'],
      ['R004', 'BARISTA',   'Pha chế',   'Xem đơn + báo món xong'],
      ['R005', 'WAREHOUSE', 'Thủ kho',   'Nhập/xuất/kiểm kho'],
      ['R006', 'ACCOUNTANT','Kế toán',   'Thu chi + báo cáo thuế']
    ]
  },

  Quyen: {
    headers: ['Mã', 'Mã code', 'Tên quyền', 'Phân hệ'],
    keys:    ['id', 'code', 'name', 'module'],
    uniqueColumn: 1,
    uniqueKey: 'code',
    seedRows: [
      ['P001', 'POS_VIEW',     'Xem POS bán hàng',        'POS'],
      ['P002', 'POS_CREATE',   'Tạo đơn POS',             'POS'],
      ['P003', 'POS_REFUND',   'Hoàn tiền/huỷ đơn',       'POS'],
      ['P004', 'MENU_MANAGE',  'Quản lý menu món',        'Menu'],
      ['P005', 'KHO_VIEW',     'Xem kho',                 'Kho'],
      ['P006', 'KHO_NHAP',     'Nhập kho',                'Kho'],
      ['P007', 'KHO_XUAT',     'Xuất kho',                'Kho'],
      ['P008', 'KHO_KIEM',     'Kiểm kho',                'Kho'],
      ['P009', 'KHACH_MANAGE', 'Quản lý khách hàng',      'Khách'],
      ['P010', 'KM_MANAGE',    'Quản lý khuyến mãi',      'Khuyến mãi'],
      ['P011', 'BAO_CAO',      'Xem báo cáo doanh thu',   'Báo cáo'],
      ['P012', 'THU_CHI',      'Quản lý thu chi',         'Tài chính'],
      ['P013', 'THUE',         'Khai thuế + xuất sổ',     'Thuế'],
      ['P014', 'NHAN_VIEN',    'Quản lý nhân viên + RBAC','Hệ thống'],
      ['P015', 'CAI_DAT',      'Cài đặt quán',            'Hệ thống']
    ]
  },

  QuyenChucVu: {
    headers: ['Mã', 'Mã chức vụ', 'Mã quyền'],
    keys:    ['id', 'role_id', 'permission_code'],
    uniqueColumn: -1,
    uniqueKey: '',
    seedRows: [
      // R001 OWNER — toàn quyền (15)
      ['QC001','R001','POS_VIEW'],['QC002','R001','POS_CREATE'],['QC003','R001','POS_REFUND'],
      ['QC004','R001','MENU_MANAGE'],['QC005','R001','KHO_VIEW'],['QC006','R001','KHO_NHAP'],
      ['QC007','R001','KHO_XUAT'],['QC008','R001','KHO_KIEM'],['QC009','R001','KHACH_MANAGE'],
      ['QC010','R001','KM_MANAGE'],['QC011','R001','BAO_CAO'],['QC012','R001','THU_CHI'],
      ['QC013','R001','THUE'],['QC014','R001','NHAN_VIEN'],['QC015','R001','CAI_DAT'],
      // R003 CASHIER — POS + xem kho (4)
      ['QC020','R003','POS_VIEW'],['QC021','R003','POS_CREATE'],['QC022','R003','KHO_VIEW'],['QC023','R003','KHACH_MANAGE'],
      // R004 BARISTA — chỉ xem POS (1)
      ['QC030','R004','POS_VIEW'],
      // R005 WAREHOUSE — quản kho (4)
      ['QC040','R005','KHO_VIEW'],['QC041','R005','KHO_NHAP'],['QC042','R005','KHO_XUAT'],['QC043','R005','KHO_KIEM']
    ]
  },

  QuyenCaNhan: {
    headers: ['Mã', 'Mã người dùng', 'Mã quyền', 'Được cấp'],
    keys:    ['id', 'user_id', 'permission_code', 'granted'],
    uniqueColumn: -1,
    uniqueKey: ''
  },

  Sessions: {
    headers: ['Token đăng nhập', 'Mã người dùng', 'Tên đăng nhập',
              'Mã chức vụ', 'Mã chi nhánh', 'Ngày tạo', 'Hết hạn'],
    keys:    ['token', 'user_id', 'username',
              'role_id', 'branch_id', 'created_at', 'expires_at'],
    uniqueColumn: 0,
    uniqueKey: 'token'
  },

  // ── Chi nhánh + danh mục ────────────────────────────────────────────

  ChiNhanh: {
    // M-17.31: thêm 4 cột ngân hàng + email + chủ quán + zalo
    headers: ['Mã', 'Tên chi nhánh', 'Địa chỉ', 'Số điện thoại',
              'Hoạt động', 'Ngày tạo',
              'Tên ngân hàng', 'Mã ngân hàng', 'Số tài khoản', 'Chủ tài khoản'],
    keys:    ['id', 'branch_name', 'address', 'phone',
              'is_active', 'created_at',
              'bank_name', 'bank_id', 'bank_account', 'account_name'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    aliases: {
      // Trùng tên header POS cũ
      'Mã CN': 'Mã',
      'Tên': 'Tên chi nhánh',
      'SĐT': 'Số điện thoại',
      'Bank': 'Tên ngân hàng',
      'Mã NH': 'Mã ngân hàng',
      'STK': 'Số tài khoản',
      'Chủ TK': 'Chủ tài khoản'
    },
    seedRows: [
      ['BR001', 'Chi nhánh chính', 'Địa chỉ quán (cập nhật trong Cài đặt)', '0900000000', true, new Date().toISOString(), '', '', '', '']
    ]
  },

  DanhMuc: {
    headers: ['Mã', 'Tên danh mục', 'Biểu tượng', 'Thứ tự', 'Hoạt động'],
    keys:    ['id', 'name', 'icon', 'sort_order', 'is_active'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['C001', 'Trà sữa',     '🧋', 1, true],
      ['C002', 'Cà phê',      '☕', 2, true],
      ['C003', 'Trà',         '🍵', 3, true],
      ['C004', 'Đồ ăn nhẹ',   '🥪', 4, true],
      ['C005', 'Tráng miệng', '🍰', 5, true],
      ['C006', 'Topping',     '🟤', 6, true]
    ]
  },

  // ── Menu + công thức + cost ──────────────────────────────────────────

  Menu: {
    headers: ['Mã', 'Tên món', 'Mã danh mục', 'Giá bán (đ)', 'Giá vốn (đ)',
              'Đơn vị', 'Ảnh', 'Hoạt động', 'Mô tả', 'Ngày tạo'],
    keys:    ['id', 'name', 'category_id', 'price', 'cost',
              'unit', 'image_url', 'is_active', 'description', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['M001', 'Trà sữa trân châu', 'C001', 30000, 0, 'Ly',  '', true, 'Món chủ đạo, công thức gốc', new Date().toISOString()],
      ['M002', 'Cà phê sữa đá',     'C002', 25000, 0, 'Ly',  '', true, 'Cà phê rang xay tươi',       new Date().toISOString()],
      ['M003', 'Trà đào cam sả',    'C003', 35000, 0, 'Ly',  '', true, 'Mát lạnh giải nhiệt',        new Date().toISOString()],
      ['M004', 'Bánh mì thịt',      'C004', 20000, 0, 'Cái', '', true, 'Pate + chả + dưa leo',       new Date().toISOString()],
      ['M005', 'Sữa chua đá',       'C005', 15000, 0, 'Hũ',  '', true, 'Sữa chua nhà làm',           new Date().toISOString()]
    ]
  },

  CongThucBTP: {
    headers: ['Mã', 'Mã bán thành phẩm', 'Mã nguyên liệu', 'Số lượng', 'Đơn vị'],
    keys:    ['id', 'btp_id', 'nl_id', 'so_luong', 'don_vi'],
    uniqueColumn: -1,
    uniqueKey: ''
  },

  CongThucMon: {
    headers: ['Mã', 'Mã món', 'Loại', 'Mã nguyên liệu', 'Số lượng', 'Đơn vị'],
    keys:    ['id', 'menu_id', 'loai', 'ingredient_id', 'so_luong', 'don_vi'],
    uniqueColumn: -1,
    uniqueKey: ''
  },

  CostCache: {
    headers: ['Mã món', 'Tên món', 'Giá vốn (đ)', 'Có lỗi', 'Ngày cập nhật'],
    keys:    ['menu_id', 'menu_name', 'cost', 'has_error', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'menu_id'
  },

  // ── Kho ─────────────────────────────────────────────────────────────

  KhoNguyenLieu: {
    headers: ['Mã', 'Tên', 'Đơn vị', 'Tồn hiện tại', 'Giá nhập TB (đ)',
              'Ngưỡng cảnh báo', 'Mã chi nhánh', 'Ngày cập nhật'],
    keys:    ['id', 'ten', 'don_vi', 'ton_kho', 'gia_nhap_tb',
              'nguong_canh_bao', 'branch_id', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['NL001', 'Trà ô long', 'kg',  0, 0, 1, '', new Date().toISOString()],
      ['NL002', 'Sữa đặc',    'lon', 0, 0, 5, '', new Date().toISOString()],
      ['NL003', 'Trân châu',  'kg',  0, 0, 2, '', new Date().toISOString()],
      ['NL004', 'Đường nâu',  'kg',  0, 0, 3, '', new Date().toISOString()],
      ['NL005', 'Cà phê hạt', 'kg',  0, 0, 1, '', new Date().toISOString()]
    ]
  },

  KhoBTP: {
    headers: ['Mã', 'Mã bán thành phẩm', 'Tên', 'Đơn vị', 'Tồn hiện tại',
              'Giá thành (đ)', 'Mã chi nhánh', 'Ngày cập nhật'],
    keys:    ['id', 'btp_id', 'ten', 'don_vi', 'ton_kho',
              'gia_thanh', 'branch_id', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  NhapKho: {
    headers: ['Mã', 'Ngày', 'Loại', 'Mã hàng', 'Tên', 'Số lượng',
              'Đơn giá (đ)', 'Thành tiền (đ)', 'Mã chi nhánh', 'Ghi chú',
              'Người tạo', 'Mã nhà cung cấp'],
    keys:    ['id', 'ngay', 'loai', 'item_id', 'ten', 'so_luong',
              'don_gia', 'thanh_tien', 'branch_id', 'ghi_chu',
              'created_by', 'supplier_id'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  XuatKho: {
    headers: ['Mã', 'Ngày', 'Loại', 'Mã hàng', 'Tên', 'Số lượng',
              'Mã chi nhánh', 'Lý do', 'Người tạo'],
    keys:    ['id', 'ngay', 'loai', 'item_id', 'ten', 'so_luong',
              'branch_id', 'ly_do', 'created_by'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  LogKho: {
    headers: ['Mã', 'Ngày', 'Mã hàng', 'Loại', 'Tên', 'Tồn trước',
              'Số lượng', 'Tồn sau', 'Lý do', 'Mã chi nhánh', 'Người tạo'],
    keys:    ['id', 'ngay', 'item_id', 'loai', 'ten', 'ton_truoc',
              'so_luong', 'ton_sau', 'ly_do', 'branch_id', 'created_by'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  NhaCungCap: {
    headers: ['Mã', 'Mã nhà cung cấp', 'Tên', 'Số điện thoại', 'Email',
              'Mã nguyên liệu', 'Mã chi nhánh', 'Ngày tạo', 'Ghi chú'],
    keys:    ['id', 'supplier_id', 'name', 'phone', 'email',
              'id_nguyenlieu', 'branch_id', 'created_at', 'ghi_chu'],
    uniqueColumn: 1,
    uniqueKey: 'supplier_id',
    seedRows: [
      ['NCC001', 'NCC-001', 'NCC Trà & Cà phê Sài Gòn', '0281234567', 'tracafe@example.com', 'NL001,NL005', 'BR001', new Date().toISOString(), 'NCC trà ô long + cà phê hạt'],
      ['NCC002', 'NCC-002', 'NCC Sữa & Đường Bình Dương', '0271234567', 'suaduong@example.com', 'NL002,NL004', 'BR001', new Date().toISOString(), 'NCC sữa đặc + đường nâu']
    ]
  },

  DieuChuyenKho: {
    headers: ['Mã', 'Ngày', 'Từ chi nhánh', 'Đến chi nhánh', 'Trạng thái',
              'Ghi chú', 'Người tạo', 'Người duyệt', 'Ngày tạo'],
    keys:    ['id', 'ngay', 'tu_cn', 'den_cn', 'trang_thai',
              'ghi_chu', 'created_by', 'approved_by', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  CTDieuChuyen: {
    headers: ['Mã', 'Mã điều chuyển', 'Loại', 'Mã hàng', 'Tên', 'Số lượng', 'Đơn vị'],
    keys:    ['id', 'dc_id', 'loai', 'item_id', 'ten', 'so_luong', 'don_vi'],
    uniqueColumn: -1,
    uniqueKey: ''
  },

  // ── Đơn hàng ────────────────────────────────────────────────────────

  DonHang: {
    // M-17.31: thêm cột Link VietQR (lưu URL QR khi PM=CK để load lại in)
    headers: ['Mã', 'Mã đơn', 'Mã chi nhánh', 'Mã khách', 'Mã người dùng',
              'Tạm tính (đ)', 'Giảm giá (đ)', 'Thuế (đ)', 'Tổng tiền (đ)',
              'Hình thức TT', 'Trạng thái', 'Mã khuyến mãi', 'Điểm dùng',
              'Ghi chú', 'Kênh bán', 'Ngày tạo', 'Link VietQR'],
    keys:    ['id', 'order_id', 'branch_id', 'customer_id', 'user_id',
              'subtotal', 'discount', 'tax', 'total',
              'payment_method', 'status', 'promo_id', 'points_used',
              'note', 'channel', 'created_at', 'qr_url'],
    uniqueColumn: 1,   // Mã đơn
    uniqueKey: 'order_id'
  },

  ChiTietDon: {
    headers: ['Mã', 'Mã đơn', 'Mã chi nhánh', 'Mã món', 'Tên món', 'Giá bán (đ)',
              'Giá vốn (đ)', 'Số lượng', 'Tạm tính (đ)', 'Trạng thái',
              'Ghi chú', 'Ngày tạo'],
    keys:    ['id', 'order_id', 'branch_id', 'menu_id', 'menu_name', 'price',
              'cost', 'quantity', 'subtotal', 'status',
              'note', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  ThanhToan: {
    headers: ['Mã', 'Mã đơn', 'Hình thức', 'Số tiền (đ)', 'Ngày', 'Ghi chú', 'Mã chi nhánh'],
    keys:    ['id', 'order_id', 'phuong_thuc', 'so_tien', 'ngay', 'ghi_chu', 'branch_id'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  // ── Khách hàng + KM + điểm ──────────────────────────────────────────

  KhachHang: {
    // Thứ tự cột chuẩn (M-17.10): khớp sheet thực tế Letri đang dùng
    // Mã | Tên | SĐT | Email | Hạng VIP | Điểm | Ngày sinh | Ghi chú | Tổng chi tiêu | Mã CN | Ngày tạo | Địa chỉ
    headers: ['Mã', 'Tên', 'Số điện thoại', 'Email', 'Hạng VIP',
              'Điểm tích luỹ', 'Ngày sinh', 'Ghi chú', 'Tổng chi tiêu (đ)',
              'Mã chi nhánh', 'Ngày tạo', 'Địa chỉ'],
    keys:    ['id', 'name', 'phone', 'email', 'hang',
              'points', 'ngay_sinh', 'ghi_chu', 'total_spent',
              'branch_id', 'created_at', 'dia_chi'],
    uniqueColumn: 2,   // Số điện thoại (chống trùng SĐT)
    uniqueKey: 'phone',
    // Alias header tiếng Việt CŨ → MỚI (rename in-place khi migrate)
    aliases: {
      'Mã KH':   'Mã',
      'Họ tên':  'Tên',
      'SĐT':     'Số điện thoại',
      'Hạng':    'Hạng VIP',
      'Sinh nhật':'Ngày sinh',
      'Address': 'Địa chỉ',
      'address': 'Địa chỉ'
    },
    // Map giá trị cũ → mới cho cột Hạng VIP (normal/silver/gold/platinum → Thường/Bạc/Vàng/Bạch Kim)
    valueMaps: {
      'Hạng VIP': {
        'normal': 'Thường', 'silver': 'Bạc', 'gold': 'Vàng', 'platinum': 'Bạch Kim',
        'dong': 'Thường', 'bac': 'Bạc', 'vang': 'Vàng', 'bachkim': 'Bạch Kim'
      }
    },
    // seedRows match đúng thứ tự headers ở trên
    seedRows: [
      ['KH001', 'Khách lẻ',     '0000000000', '',              'Thường', 0,   '',           'Khách không lưu thông tin', 0,      'BR001', new Date().toISOString(), ''],
      ['KH002', 'Nguyễn Văn A', '0901234567', 'a@example.com', 'Bạc',    50,  '',           'Khách quen',                250000, 'BR001', new Date().toISOString(), ''],
      ['KH003', 'Trần Thị B',   '0907654321', 'b@example.com', 'Vàng',   120, '1990-06-15', 'VIP — sinh nhật 15/06',     800000, 'BR001', new Date().toISOString(), '']
    ]
  },

  KhuyenMai: {
    headers: ['Mã', 'Tên khuyến mãi', 'Loại', 'Giá trị', 'Đơn tối thiểu (đ)',
              'Giảm tối đa (đ)', 'Hoạt động', 'Ngày bắt đầu', 'Ngày kết thúc',
              'Mô tả', 'Lượt tối đa', 'Đã dùng', 'Trạng thái', 'Mã chi nhánh',
              'Kênh áp dụng', 'Điều kiện'],
    keys:    ['id', 'ten_km', 'loai', 'gia_tri', 'min_order',
              'max_discount', 'is_active', 'ngay_bat_dau', 'ngay_ket_thuc',
              'description', 'so_lan_toi_da', 'da_su_dung', 'trang_thai', 'branch_id',
              'kenh_ap_dung', 'dieu_kien'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['KM001', 'Khai trương -10%', 'percent', 10, 50000,  10000, true, '', '', 'Giảm 10% tất cả món', 100, 0, 'active', '', 'all', ''],
      ['KM002', 'Mua 5 tặng 1',     'combo',   1,  150000, 0,     true, '', '', 'Combo 5+1',           50,  0, 'active', '', 'all', '']
    ]
  },

  LogDiem: {
    headers: ['Mã', 'Mã khách', 'Loại', 'Điểm', 'Lý do', 'Mã đơn', 'Ngày'],
    keys:    ['id', 'customer_id', 'loai', 'diem', 'ly_do', 'order_id', 'ngay'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  // M-17.56: Quy định tích điểm — config rule, KHÔNG hardcode
  // Loại rule:
  //   'theo_tien'   — cứ X đồng = Y điểm  (gia_tri=X, diem=Y)
  //   'theo_bill'   — bill >= X đ tặng Y điểm bonus 1 lần (gia_tri=X, diem=Y)
  //   'theo_km'     — đơn có áp KM mã Z thì tặng Y điểm bonus (ma_km=Z, diem=Y)
  //   'theo_hang'   — KH hạng VIP nào nhân hệ số N (hang=Bạc/Vàng/Bạch Kim, he_so=N)
  QuyDinhDiem: {
    headers: ['Mã', 'Tên quy định', 'Loại', 'Giá trị (đ)', 'Điểm', 'Mã KM',
              'Hạng VIP', 'Hệ số', 'Hoạt động', 'Thứ tự', 'Mô tả', 'Ngày tạo'],
    keys:    ['id', 'ten', 'loai', 'gia_tri', 'diem', 'ma_km',
              'hang', 'he_so', 'is_active', 'thu_tu', 'mo_ta', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['QDD001', 'Tích điểm cơ bản 10.000đ = 1 điểm', 'theo_tien', 10000, 1, '', '',     1,   true, 1, 'Mỗi 10.000đ bill được 1 điểm', new Date().toISOString()],
      ['QDD002', 'Bill từ 200K tặng 5 điểm',          'theo_bill', 200000, 5, '', '',     1,   true, 2, 'Bonus khi bill >= 200.000đ',   new Date().toISOString()],
      ['QDD003', 'KH Bạc nhân hệ số 1.2',             'theo_hang', 0,      0, '', 'Bạc',  1.2, true, 3, 'KH hạng Bạc tích điểm x1.2',  new Date().toISOString()],
      ['QDD004', 'KH Vàng nhân hệ số 1.5',            'theo_hang', 0,      0, '', 'Vàng', 1.5, true, 4, 'KH hạng Vàng tích điểm x1.5', new Date().toISOString()],
      ['QDD005', 'KH Bạch Kim nhân hệ số 2',          'theo_hang', 0,      0, '', 'Bạch Kim', 2, true, 5, 'KH Bạch Kim tích điểm x2', new Date().toISOString()]
    ]
  },

  // ── Tài chính ────────────────────────────────────────────────────────

  // M-17.40: Kênh bán (POS + sàn TMĐT) — cho phép thêm sửa xoá + lưu API token
  KenhBan: {
    headers: ['Mã', 'Tên kênh', 'Icon', 'API URL', 'API Token', 'Webhook URL',
              'Phí kênh (%)', 'Hoạt động', 'Ghi chú', 'Ngày tạo'],
    keys:    ['id', 'ten', 'icon', 'api_url', 'api_token', 'webhook_url',
              'phi_pct', 'is_active', 'ghi_chu', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    seedRows: [
      ['POS',    'POS tại quầy',  '🏪', '', '', '', 0,  true, 'Bán tại quầy', new Date().toISOString()],
      ['SHOPEE', 'Shopee Food',   '🛒', 'https://partner.shopeefood.vn', '', '', 20, true, 'Phí sàn ~20%', new Date().toISOString()],
      ['GRAB',   'Grab Food',     '🟢', 'https://partner.grab.com',      '', '', 25, true, 'Phí sàn ~25%', new Date().toISOString()],
      ['GOJEK',  'GoJek',         '🔴', 'https://partner.gojek.com',     '', '', 22, true, 'Phí sàn ~22%', new Date().toISOString()],
      ['BAEMIN', 'Baemin',        '🩷', 'https://biz.baemin.vn',         '', '', 20, true, 'Phí sàn ~20%', new Date().toISOString()]
    ]
  },

  ThuChi: {
    // M-17.11: Thứ tự chuẩn 10 cột (UX-friendly tiếng Việt)
    headers: ['Mã', 'Ngày', 'Loại', 'Danh mục', 'Số tiền (đ)',
              'Hình thức', 'Mô tả', 'Mã chi nhánh', 'Người tạo', 'Ngày tạo'],
    keys:    ['id', 'ngay', 'loai', 'danh_muc', 'so_tien',
              'phuong_thuc', 'mo_ta', 'branch_id', 'created_by', 'created_at'],
    uniqueColumn: 0,
    uniqueKey: 'id',
    // Alias để migrate sheet cũ split-schema (Hạng mục/Phương thức/Người thực hiện/Ghi chú/Chứng từ)
    aliases: {
      'Hạng mục':         'Danh mục',
      'Phương thức':      'Hình thức',
      'Người thực hiện':  'Người tạo',
      'Ghi chú':          'Mô tả',
      'Chứng từ':         'Mô tả'  // gộp Chứng từ vào Mô tả nếu trùng
    },
    valueMaps: {
      'Hình thức': {
        'cash':         'Tiền mặt',
        'transfer':     'Chuyển khoản',
        'tien_mat':     'Tiền mặt',
        'chuyen_khoan': 'Chuyển khoản'
      },
      'Loại': {
        'thu':     'Thu',
        'chi':     'Chi',
        'income':  'Thu',
        'expense': 'Chi'
      }
    },
    // seedRows: 10 cột match headers
    seedRows: [
      ['TC001', new Date().toISOString().slice(0, 10), 'Thu', 'Vốn ban đầu',     10000000, 'Tiền mặt',     'Vốn góp khai trương quán',  'BR001', 'U001', new Date().toISOString()],
      ['TC002', new Date().toISOString().slice(0, 10), 'Chi', 'Mua nguyên liệu', 1500000,  'Chuyển khoản', 'Mua trà ô long + sữa đặc',   'BR001', 'U001', new Date().toISOString()],
      ['TC003', new Date().toISOString().slice(0, 10), 'Chi', 'Tiền thuê',       5000000,  'Chuyển khoản', 'Thuê mặt bằng tháng',        'BR001', 'U001', new Date().toISOString()]
    ]
  },

  // ── Cài đặt cấu hình + giá theo chi nhánh ───────────────────────────

  CaiDat: {
    headers: ['Mã cài đặt', 'Giá trị'],
    keys:    ['key', 'value'],
    uniqueColumn: 0,
    uniqueKey: 'key'
  },

  CaiDatCN: {
    headers: ['Mã chi nhánh', 'Tên chi nhánh', 'Header hoá đơn', 'Footer hoá đơn',
              'Loại máy in', 'Bật thuế', 'Bật tích điểm'],
    keys:    ['branch_id', 'branch_name', 'receipt_header', 'receipt_footer',
              'printer_type', 'tax_enabled', 'point_enabled'],
    uniqueColumn: 0,
    uniqueKey: 'branch_id',
    seedRows: [
      ['BR001', 'Chi nhánh chính', 'WECHA POS — Quán ăn uống F&B', 'Cảm ơn quý khách! Hẹn gặp lại.\nHotline: 0900000000', 'thermal_80mm', false, true]
    ]
  },

  GiaBanCN: {
    headers: ['Mã', 'Mã món', 'Mã chi nhánh', 'Giá bán (đ)', 'Hoạt động'],
    keys:    ['id', 'menu_id', 'branch_id', 'price', 'is_active'],
    uniqueColumn: 0,
    uniqueKey: 'id'
  },

  // ── Cấu hình thuế động (TT 40 / NĐ 141) ────────────────────────────

  CauHinhThue: {
    headers: ['Khoá', 'Giá trị', 'Nhãn', 'Mô tả', 'Hoạt động', 'Ngày cập nhật'],
    keys:    ['key', 'value', 'label', 'mo_ta', 'is_active', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'key',
    seedRows: [
      ['THRESHOLD_TAX_FREE',   500000000,  'Ngưỡng miễn thuế', 'Doanh thu < 500tr/năm: miễn thuế hộ kinh doanh', true, new Date().toISOString()],
      ['THRESHOLD_E_INVOICE',  1000000000, 'Ngưỡng HĐĐT',      'Doanh thu > 1 tỷ: bắt buộc hoá đơn điện tử',     true, new Date().toISOString()],
      ['VAT_RATE',             0.05,       'Tỷ lệ VAT',         'F&B: 5% (TT 40 nhóm III)',                        true, new Date().toISOString()],
      ['TNCN_PERCENT',         0.02,       'Tỷ lệ TNCN',        'TNCN khoán 2%',                                   true, new Date().toISOString()]
    ]
  },

  // CauHinhThue — Sheet config cho XuLyThue đọc (NĐ 141 sửa đổi + Master Plan v5).
  // Wave M-17.5: Schema 6 cột tiếng Việt — match Sheet legacy đã có.
  // Aliases auto-merge khi sheet đã có cột tiếng Anh (key/value/mo_ta/...).
  CauHinhThue: {
    headers: ['Khoá', 'Giá trị', 'Nhãn', 'Mô tả', 'Hoạt động', 'Ngày cập nhật'],
    keys:    ['key', 'value', 'label', 'mo_ta', 'is_active', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'key',
    // Alias header tiếng Anh → tiếng Việt (rename in-place + merge data + xoá cột rỗng dup)
    aliases: {
      'key':        'Khoá',
      'value':      'Giá trị',
      'label':      'Nhãn',
      'mo_ta':      'Mô tả',
      'is_active':  'Hoạt động',
      'updated_at': 'Ngày cập nhật'
    },
    seedRows: [
      ['MOC_1',           1000000000,  'Ngưỡng MIỄN thuế (1 tỷ)',                'NĐ 141 sửa đổi: DT < 1 tỷ MIỄN thuế. Chỉ kê khai năm Q3 năm sau qua VNeID.',  true, new Date().toISOString()],
      ['MOC_2',           3000000000,  'Ngưỡng HĐĐT bắt buộc (3 tỷ)',           'NĐ 70/2025/NĐ-CP: DT 1-3 tỷ kê khai Quý. Trên 3 tỷ bắt buộc HĐĐT máy tính tiền.', true, new Date().toISOString()],
      ['MOC_3',           50000000000, 'Ngưỡng chuyển doanh nghiệp (50 tỷ)',    'Master Plan v5 Rule 7 + TT 99/2025/TT-BTC: DT > 50 tỷ phải chuyển sang DN.',  true, new Date().toISOString()],
      ['VAT_RATE',        0.03,        'Tỷ lệ VAT (3%)',                         'F&B nhóm III TT 40/2021. Có thể nhập 3 hoặc 0.03 — code tự /100.',            true, new Date().toISOString()],
      ['TNCN_PCT_REV',    0.015,       'Tỷ lệ TNCN trên DT (1.5%)',             'Cách 1: 1.5% × (DT − 1 tỷ).',                                                  true, new Date().toISOString()],
      ['TNCN_PCT_PROFIT', 0.20,        'Tỷ lệ TNCN trên LN (20%)',              'Cách 2: 20% × Lợi nhuận. Cần sổ sách chứng từ đầy đủ.',                       true, new Date().toISOString()]
    ]
  },

  MocCanhBaoThue: {
    headers: ['Mã mốc', 'Ngưỡng tối thiểu', 'Ngưỡng tối đa', 'Tên', 'Màu', 'Biểu tượng',
              'Mô tả', 'Kê khai', 'Chu kỳ kê khai', 'HĐĐT', 'Sổ sách', 'Phạt',
              'Hoạt động', 'Ngày cập nhật'],
    keys:    ['moc_id', 'nguong_min', 'nguong_max', 'ten', 'mau', 'icon',
              'mo_ta', 'ke_khai', 'ke_khai_chu_ky', 'hddt', 'so_sach', 'phat',
              'is_active', 'updated_at'],
    uniqueColumn: 0,
    uniqueKey: 'moc_id',
    // Wave M-17.4: theo Master Plan v5 Rule 7 (Letri chốt 2026-05-01):
    //   Mốc 1: 0  —  999.999.999       (Vùng An Toàn — green)  → MIỄN thuế, kê khai năm Q3 qua VNeID
    //   Mốc 2: 1 tỷ — 3 tỷ              (Linh Hoạt — yellow)    → Bắt đầu đóng, kê khai Quý
    //   Mốc 3: 3 tỷ — 50 tỷ             (Cảnh Báo — orange)     → BẮT BUỘC HĐĐT máy tính tiền (NĐ 70/2025)
    //   Mốc 4: > 50 tỷ                  (Nguy Hiểm — red)       → Quản lý như DN, kê khai Tháng (TT 99/2025)
    seedRows: [
      [1, 0,           1000000000,   'Vùng An Toàn',    'green',  '✅', 'Doanh thu dự kiến ≤ 1 tỷ/năm. MIỄN thuế hoàn toàn (NĐ 141 sửa đổi).',     'Kê khai năm vào Quý 3 năm sau qua VNeID.', 'nam',  'KHÔNG bắt buộc HĐĐT.',           'KHÔNG bắt buộc hạch toán.',                  'Phạt 2-5 triệu đ nếu không nộp Báo cáo doanh thu năm.', true, new Date().toISOString()],
      [2, 1000000000,  3000000000,   'Vùng Linh Hoạt',  'yellow', '⚠️', 'Doanh thu dự kiến 1 - 3 tỷ/năm.',                                          'Bắt buộc kê khai THEO QUÝ.',                'quy',  'Khuyến khích, chưa bắt buộc.',   'Bắt buộc nếu chọn nộp theo Lợi nhuận.',      'Phạt 2-25 triệu đ nếu chậm tờ khai.',                    true, new Date().toISOString()],
      [3, 3000000000,  50000000000,  'Vùng Cảnh Báo',   'orange', '🚨', 'Doanh thu dự kiến 3 - 50 tỷ/năm.',                                         'Bắt buộc kê khai THEO QUÝ.',                'quy',  'BẮT BUỘC HĐĐT từ máy tính tiền (NĐ 70/2025).', 'Bắt buộc nếu chọn nộp theo Lợi nhuận.', 'Phạt 10-20 triệu đ nếu không HĐĐT.',                     true, new Date().toISOString()],
      [4, 50000000000, 999999999999, 'Vùng Nguy Hiểm',  'red',    '🚨', 'Doanh thu dự kiến > 50 tỷ/năm — phải chuyển sang doanh nghiệp.',           'Bắt buộc kê khai THEO THÁNG.',              'thang','BẮT BUỘC HĐĐT có mã CQT.',         'BẮT BUỘC hạch toán đầy đủ (TT 99/2025).',  'Phạt 10-30 triệu đ + 1-3 lần thuế nếu trốn.',            true, new Date().toISOString()]
    ]
  }
};

// =====================================================================
// PUBLIC API
// =====================================================================

/**
 * Tạo TOÀN BỘ sheet chuẩn (idempotent).
 * Gọi sau Bước 3 Wizard (chọn ngành) hoặc menu Khởi tạo lại sheet.
 *
 * @returns {Object} { success, message, report }
 */
function khoiTao_initAllSheets() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var report = {
      created: [],
      existed_kept: [],
      headers_extended: [],
      inserted_seed: 0,
      skipped_seed_existed: []
    };

    var migratedReport = [];

    Object.keys(SHEET_SCHEMAS).forEach(function (sheetName) {
      var schema = SHEET_SCHEMAS[sheetName];
      var sheet = ss.getSheetByName(sheetName);

      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
        _writeHeaders(sheet, schema);
        report.created.push(sheetName);
      } else {
        report.existed_kept.push(sheetName);
        // ⭐ MIGRATE legacy English headers sang tiếng Việt TRƯỚC ensure
        var migrate = _migrateLegacyHeaders(sheet, schema);
        if (migrate.renamed > 0 || migrate.deleted > 0) {
          migratedReport.push(sheetName + ' (rename ' + migrate.renamed + ', xoá ' + migrate.deleted + ' cột)');
        }
        // ⭐ MIGRATE alias tiếng Việt cũ → mới (vd "Mã KH" → "Mã", "SĐT" → "Số điện thoại")
        if (schema.aliases) {
          var aliasMig = _migrateAliasHeaders(sheet, schema);
          if (aliasMig.renamed > 0 || aliasMig.merged > 0 || aliasMig.deleted > 0) {
            migratedReport.push(sheetName + ' (alias rename ' + aliasMig.renamed + ', merge ' + aliasMig.merged + ', xoá ' + aliasMig.deleted + ' cột thừa)');
          }
        }
        // ⭐ MIGRATE valueMaps cho 1 số cột enum (vd Hạng VIP normal→Thường)
        if (schema.valueMaps) {
          var valMig = _migrateColumnValues(sheet, schema);
          if (valMig.updated > 0) migratedReport.push(sheetName + ' (chuẩn hoá ' + valMig.updated + ' giá trị)');
        }
        var added = _ensureHeaders(sheet, schema);
        if (added > 0) report.headers_extended.push(sheetName + ' (+' + added + ' cột)');
      }

      if (schema.seedRows && schema.seedRows.length > 0) {
        var inserted = _seedDataIdempotent(sheet, schema);
        report.inserted_seed += inserted;
        if (inserted === 0 && schema.seedRows.length > 0) {
          report.skipped_seed_existed.push(sheetName);
        }
      }
    });

    report.migrated = migratedReport;
    return {
      success: true,
      message: '✅ ' + report.created.length + ' sheet mới + giữ ' +
               report.existed_kept.length + ' sheet cũ + ' + report.inserted_seed + ' row seed' +
               (migratedReport.length > 0 ? ' + migrate ' + migratedReport.length + ' sheet' : ''),
      report: report
    };
  } catch (e) {
    return { success: false, message: 'Lỗi khởi tạo sheet: ' + e.message };
  }
}

// =====================================================================
// MIGRATE alias header tiếng Việt CŨ → MỚI (rename + merge data)
// =====================================================================

/**
 * Sheet cũ có header tiếng Việt khác (vd "Mã KH" thay vì "Mã", "SĐT" thay vì
 * "Số điện thoại") + sheet ALSO đã được _ensureHeaders thêm header MỚI ở cuối
 * → kết quả là 2 schema gộp song song, data NẰM Ở CỘT CŨ, cột mới rỗng.
 *
 * Function này:
 * 1. Rename header cũ → mới (vd "Mã KH" → "Mã").
 * 2. Detect duplicate sau rename: nếu cột mới rỗng còn cột cũ (đã rename) có
 *    data → đó là cột chuẩn, xoá cột mới rỗng.
 * 3. Nếu cột mới có data, cột cũ (sau rename) cũng có data → MERGE: copy giá
 *    trị cột cũ sang cột mới khi cột mới empty, sau đó xoá cột cũ.
 *
 * @returns {{ renamed: number, merged: number, deleted: number }}
 */
function _migrateAliasHeaders(sheet, schema) {
  var aliases = schema.aliases || {};
  var aliasKeys = Object.keys(aliases);
  if (aliasKeys.length === 0) return { renamed: 0, merged: 0, deleted: 0 };

  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return { renamed: 0, merged: 0, deleted: 0 };

  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var renamed = 0;

  // Bước 1: rename in-place các header cũ → mới
  for (var i = 0; i < existing.length; i++) {
    var hStr = String(existing[i] || '').trim();
    if (aliases[hStr]) {
      existing[i] = aliases[hStr];
      sheet.getRange(1, i + 1).setValue(aliases[hStr])
        .setFontWeight('bold').setBackground('#4CAF50').setFontColor('white').setHorizontalAlignment('center');
      renamed++;
    }
  }
  if (renamed === 0) return { renamed: 0, merged: 0, deleted: 0 };

  // Bước 2: tìm header trùng (sau rename) → merge data + xoá cột rỗng
  var lastRow = sheet.getLastRow();
  var seen = {};
  var toMerge = [];   // [{ keepCol, dropCol }]
  var toDelete = [];  // 1-based

  existing.forEach(function (h, idx) {
    var hStr = String(h || '').trim();
    if (!hStr) return;
    if (seen[hStr] !== undefined) {
      // Duplicate phát hiện — quyết định cột nào keep
      var prev = seen[hStr] + 1;
      var curr = idx + 1;
      var prevHasData = false, currHasData = false;
      if (lastRow >= 2) {
        var prevCol = sheet.getRange(2, prev, lastRow - 1, 1).getValues();
        var currCol = sheet.getRange(2, curr, lastRow - 1, 1).getValues();
        prevHasData = prevCol.some(function (r) { return r[0] !== '' && r[0] !== null && r[0] !== undefined; });
        currHasData = currCol.some(function (r) { return r[0] !== '' && r[0] !== null && r[0] !== undefined; });
      }
      if (prevHasData && currHasData) {
        // Cả 2 đều có data → merge: cột prev (cũ-renamed) sang curr (đã có nhưng có thể empty cell)
        toMerge.push({ keepCol: prev, dropCol: curr, keepData: 'prev' });
        toDelete.push(curr);
      } else if (prevHasData && !currHasData) {
        toDelete.push(curr);  // Xoá cột mới rỗng, giữ cột cũ-renamed
      } else if (!prevHasData && currHasData) {
        toDelete.push(prev);  // Xoá cột cũ rỗng, giữ cột mới
        seen[hStr] = idx;
      } else {
        toDelete.push(curr);  // Cả 2 rỗng → xoá 1
      }
    } else {
      seen[hStr] = idx;
    }
  });

  // Bước 3: thực hiện merge data trước khi xoá cột
  var merged = 0;
  toMerge.forEach(function (m) {
    if (lastRow < 2) return;
    var keepRange = sheet.getRange(2, m.keepCol, lastRow - 1, 1);
    var dropRange = sheet.getRange(2, m.dropCol, lastRow - 1, 1);
    var keepVals = keepRange.getValues();
    var dropVals = dropRange.getValues();
    for (var r = 0; r < keepVals.length; r++) {
      var k = keepVals[r][0], d = dropVals[r][0];
      var kEmpty = (k === '' || k === null || k === undefined);
      var dEmpty = (d === '' || d === null || d === undefined);
      if (kEmpty && !dEmpty) { keepVals[r][0] = d; merged++; }
    }
    keepRange.setValues(keepVals);
  });

  // Bước 4: xoá cột (từ phải sang trái để index không thay đổi)
  toDelete.sort(function (a, b) { return b - a; });
  toDelete.forEach(function (col) { sheet.deleteColumn(col); });

  return { renamed: renamed, merged: merged, deleted: toDelete.length };
}

/**
 * Map giá trị cột enum cũ → mới (vd Hạng VIP: normal → Thường).
 * @returns {{ updated: number }}
 */
function _migrateColumnValues(sheet, schema) {
  var valueMaps = schema.valueMaps || {};
  var lastCol = sheet.getLastColumn();
  var lastRow = sheet.getLastRow();
  if (lastCol === 0 || lastRow < 2) return { updated: 0 };

  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });
  var updated = 0;

  Object.keys(valueMaps).forEach(function (colName) {
    var idx = headers.indexOf(colName);
    if (idx < 0) return;
    var range = sheet.getRange(2, idx + 1, lastRow - 1, 1);
    var vals = range.getValues();
    var changed = false;
    var map = valueMaps[colName];
    for (var r = 0; r < vals.length; r++) {
      var v = String(vals[r][0] || '').trim();
      if (map[v] !== undefined && map[v] !== v) {
        vals[r][0] = map[v];
        changed = true;
        updated++;
      }
    }
    if (changed) range.setValues(vals);
  });

  return { updated: updated };
}

// =====================================================================
// MIGRATE legacy English headers → tiếng Việt (in-place rename + xoá thừa)
// =====================================================================

/**
 * Sheet cũ có header English (id, ten, phone, created_at) → rename thành tiếng Việt.
 * Sau rename, nếu có cột Việt RỖNG (đã add thừa lần trước) → xoá để tránh duplicate header.
 *
 * Idempotent: chạy lại không phá data.
 *
 * @param {Sheet} sheet
 * @param {Object} schema - { headers, keys }
 * @returns {{ renamed: number, deleted: number }}
 */
function _migrateLegacyHeaders(sheet, schema) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return { renamed: 0, deleted: 0 };

  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var renamed = 0;

  // Map English key → Vietnamese header
  var keyToVi = {};
  schema.keys.forEach(function (k, i) { keyToVi[k] = schema.headers[i]; });

  // Bước 1: rename English header → tiếng Việt in-place
  existing.forEach(function (h, idx) {
    var hStr = String(h || '').trim();
    if (keyToVi[hStr] && hStr !== keyToVi[hStr]) {
      sheet.getRange(1, idx + 1)
        .setValue(keyToVi[hStr])
        .setFontWeight('bold')
        .setBackground('#4CAF50')
        .setFontColor('white')
        .setHorizontalAlignment('center');
      renamed++;
    }
  });

  // Bước 2: detect cột Việt RỖNG đã add thừa lần trước → xoá
  if (renamed === 0) return { renamed: 0, deleted: 0 };

  var lastRow = sheet.getLastRow();
  var newHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var seen = {};
  var toDelete = [];

  newHeaders.forEach(function (h, idx) {
    var hStr = String(h || '').trim();
    if (!hStr) return;
    if (seen[hStr] !== undefined) {
      // Duplicate header — kiểm tra cột này có data không
      var hasData = false;
      if (lastRow >= 2) {
        var col = sheet.getRange(2, idx + 1, lastRow - 1, 1).getValues();
        hasData = col.some(function (r) {
          return r[0] !== '' && r[0] !== null && r[0] !== undefined;
        });
      }
      if (!hasData) {
        toDelete.push(idx + 1);  // 1-based column index
      }
    } else {
      seen[hStr] = idx;
    }
  });

  // Xoá từ phải sang trái để index không thay đổi
  toDelete.sort(function (a, b) { return b - a; });
  toDelete.forEach(function (col) { sheet.deleteColumn(col); });

  return { renamed: renamed, deleted: toDelete.length };
}

/**
 * Wrapper Letri gọi từ menu (chạy lại bất kỳ lúc nào — an toàn).
 */
function moKhoiTaoLaiSheet() {
  var result = khoiTao_initAllSheets();
  var ui = SpreadsheetApp.getUi();
  ui.alert(
    result.success ? '✅ Khởi tạo sheet' : '❌ Lỗi',
    result.message + '\n\n' +
    'Tạo mới (' + result.report.created.length + '): ' + (result.report.created.join(', ') || '(không)') + '\n\n' +
    'Giữ nguyên (' + result.report.existed_kept.length + '): ' + (result.report.existed_kept.join(', ') || '(không)') + '\n\n' +
    'Header mở rộng: ' + (result.report.headers_extended.join(', ') || '(không)'),
    ui.ButtonSet.OK
  );
}

// =====================================================================
// INTERNAL HELPERS
// =====================================================================

/**
 * Ghi header tiếng Việt (schema.headers) vào row 1 — dùng khi tạo sheet mới.
 */
function _writeHeaders(sheet, schema) {
  var headers = schema.headers;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#4CAF50')
    .setFontColor('white')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // Default column width 120 (override nếu schema có columnWidths)
  var widths = schema.columnWidths || headers.map(function () { return 120; });
  widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });

  sheet.setFrozenRows(1);

  // Cleanup excess rows (limit 100 cho sheet trống)
  var maxRows = sheet.getMaxRows();
  if (maxRows > 100) sheet.deleteRows(101, maxRows - 100);
}

/**
 * Bổ sung cột thiếu vào sheet đã tồn tại (so sánh bằng header tiếng Việt).
 * KHÔNG xoá cột thừa — giữ data cũ.
 * @returns {number} số cột được thêm
 */
function _ensureHeaders(sheet, schema) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    // Sheet trống chưa có header → ghi luôn
    _writeHeaders(sheet, schema);
    return schema.headers.length;
  }
  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) {
    return String(h).trim();
  });
  var headers = schema.headers;
  var added = 0;

  headers.forEach(function (h) {
    if (existing.indexOf(h) < 0) {
      var newCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, newCol)
        .setValue(h)
        .setFontWeight('bold')
        .setBackground('#4CAF50')
        .setFontColor('white')
        .setHorizontalAlignment('center');
      added++;
    }
  });
  return added;
}

/**
 * Insert seed rows idempotent theo uniqueColumn (index trong schema.keys).
 * seedRows[][i] tương ứng schema.keys[i] — KHÔNG phải headers[i].
 */
function _seedDataIdempotent(sheet, schema) {
  var seedRows = schema.seedRows || [];
  if (seedRows.length === 0) return 0;

  var uCol = schema.uniqueColumn;

  // Không có uniqueColumn → chỉ insert nếu sheet hoàn toàn trống (ngoài header)
  if (uCol === undefined || uCol < 0) {
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) return 0;
    sheet.getRange(2, 1, seedRows.length, seedRows[0].length).setValues(seedRows);
    return seedRows.length;
  }

  // Đọc danh sách giá trị unique đang có trong sheet (cột uniqueColumn + 1, 1-based)
  var lastRow = sheet.getLastRow();
  var existingKeys = [];
  if (lastRow >= 2) {
    var keyValues = sheet.getRange(2, uCol + 1, lastRow - 1, 1).getValues();
    keyValues.forEach(function (row) {
      if (row[0] !== '' && row[0] !== null) existingKeys.push(String(row[0]));
    });
  }

  var newRows = seedRows.filter(function (r) {
    return existingKeys.indexOf(String(r[uCol])) < 0;
  });

  if (newRows.length === 0) return 0;

  var startRow = lastRow + 1;
  sheet.getRange(startRow, 1, newRows.length, newRows[0].length).setValues(newRows);
  return newRows.length;
}
