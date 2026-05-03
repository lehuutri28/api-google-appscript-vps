import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ApiposTaxThresholds } from './entities/apipos-tax-thresholds.entity';
import { ApiposPosOrders, OrderStatus } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { LoaiThuChi } from '../finance/entities/apipos-finance-categories.entity';

export interface TaxWarningLevelResult {
  currentLevel: number;
  color: string;
  ten: string;
  icon: string | null;
  totalRevenueYtd: number;
  nguongMin: number;
  nguongMax: number;
  percentToNext: number | null;
  conThanhNguong: number;
  moTaCanhBao: string;
}

export interface TaxMonthData {
  thang: number;
  tuNgay: string;
  denNgay: string;
  doanhThu: number;
  chiPhi: number;
  loiNhuan: number;
  soDon: number;
  thueVatUoc: number;
}

export interface TaxMonthlyReport {
  year: number;
  branchId: string;
  thangList: TaxMonthData[];
  tongNam: {
    doanhThu: number;
    chiPhi: number;
    loiNhuan: number;
    soDon: number;
    thueVatUoc: number;
  };
}

/** Helper: raw query trả về mảng object bất kỳ */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawRow = Record<string, any>;

@Injectable()
export class TaxExportService {
  private readonly logger = new Logger(TaxExportService.name);
  // VAT rate mặc định (NĐ 68/2026) — đọc từ config nếu cần override
  private readonly VAT_RATE = 0.03;

  constructor(
    @InjectRepository(ApiposTaxThresholds)
    private readonly thresholdsRepo: Repository<ApiposTaxThresholds>,
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    private readonly dataSource: DataSource,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async rawQuery(sql: string, params: any[]): Promise<RawRow[]> {
    return this.dataSource.query(sql, params) as Promise<RawRow[]>;
  }

  // =========================================================================
  // GET /v1/tax/warning-level
  // =========================================================================

  async getWarningLevel(branchId?: string): Promise<TaxWarningLevelResult> {
    const now = new Date();
    const vnNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
    const year = vnNow.getFullYear();
    const ytdFrom = new Date(`${year}-01-01T00:00:00.000Z`);
    const ytdTo = now;

    // Tính doanh thu YTD từ orders hoàn thành
    const revenueRows = await this.rawQuery(
      `SELECT COALESCE(SUM(tong_thanh_toan), 0)::text AS total
       FROM apipos_pos_orders
       WHERE trang_thai = $1
         AND created_at BETWEEN $2 AND $3
         ${branchId && branchId !== 'ALL' ? 'AND branch_id = $4' : ''}`,
      branchId && branchId !== 'ALL'
        ? [OrderStatus.HOAN_THANH, ytdFrom, ytdTo, branchId]
        : [OrderStatus.HOAN_THANH, ytdFrom, ytdTo],
    );
    const totalRevenueYtd = parseInt(revenueRows[0]?.total ?? '0', 10);

    // Lấy thresholds từ DB
    const thresholds = await this.thresholdsRepo.find({
      where: { isActive: true },
      order: { mocId: 'ASC' },
    });

    if (!thresholds.length) {
      return this.buildFallbackWarning(totalRevenueYtd);
    }

    // Xác định mốc hiện tại
    let currentMoc = thresholds[thresholds.length - 1];
    for (const t of thresholds) {
      const max = parseInt(t.nguongMax, 10);
      if (totalRevenueYtd <= max) {
        currentMoc = t;
        break;
      }
    }

    // Tìm mốc tiếp theo
    const currentIdx = thresholds.findIndex(t => t.mocId === currentMoc.mocId);
    const nextMoc = currentIdx < thresholds.length - 1 ? thresholds[currentIdx + 1] : null;

    let percentToNext: number | null = null;
    let conThanhNguong = 0;
    if (nextMoc) {
      const nguongTiep = parseInt(nextMoc.nguongMin, 10);
      const nguongHien = parseInt(currentMoc.nguongMin, 10);
      const span = nguongTiep - nguongHien;
      conThanhNguong = Math.max(0, nguongTiep - totalRevenueYtd);
      if (span > 0) {
        percentToNext = Math.min(100, Math.round(((totalRevenueYtd - nguongHien) / span) * 100));
      }
    }

    const moTa = this.buildMoTa(currentMoc.mocId, conThanhNguong);

    return {
      currentLevel: currentMoc.mocId,
      color: currentMoc.mau,
      ten: currentMoc.ten,
      icon: currentMoc.icon,
      totalRevenueYtd,
      nguongMin: parseInt(currentMoc.nguongMin, 10),
      nguongMax: parseInt(currentMoc.nguongMax, 10),
      percentToNext,
      conThanhNguong,
      moTaCanhBao: moTa,
    };
  }

  // =========================================================================
  // GET /v1/tax/export/monthly
  // =========================================================================

  async getMonthlyData(year: number, branchId: string): Promise<TaxMonthlyReport> {
    const thangList: TaxMonthData[] = [];

    for (let m = 1; m <= 12; m++) {
      const tuNgay = `${year}-${String(m).padStart(2, '0')}-01`;
      const lastDay = new Date(year, m, 0).getDate();
      const denNgay = `${year}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      const fromDate = new Date(`${tuNgay}T00:00:00.000Z`);
      const toDate = new Date(`${denNgay}T23:59:59.999Z`);

      // Doanh thu tháng từ orders
      const revRows = await this.rawQuery(
        `SELECT COALESCE(SUM(tong_thanh_toan), 0)::text AS total,
                COUNT(*)::text AS cnt
         FROM apipos_pos_orders
         WHERE trang_thai = $1
           AND created_at BETWEEN $2 AND $3
           ${branchId !== 'ALL' ? 'AND branch_id = $4' : ''}`,
        branchId !== 'ALL'
          ? [OrderStatus.HOAN_THANH, fromDate, toDate, branchId]
          : [OrderStatus.HOAN_THANH, fromDate, toDate],
      );
      const doanhThu = parseInt(revRows[0]?.total ?? '0', 10);
      const soDon = parseInt(revRows[0]?.cnt ?? '0', 10);

      // Chi phí tháng từ finance_thuchi (loai = CHI)
      const chiRows = await this.rawQuery(
        `SELECT COALESCE(SUM(so_tien), 0)::text AS total
         FROM apipos_finance_thuchi
         WHERE loai = $1
           AND ngay BETWEEN $2 AND $3
           ${branchId !== 'ALL' ? 'AND branch_id = $4' : ''}`,
        branchId !== 'ALL'
          ? [LoaiThuChi.CHI, tuNgay, denNgay, branchId]
          : [LoaiThuChi.CHI, tuNgay, denNgay],
      );
      const chiPhi = parseInt(chiRows[0]?.total ?? '0', 10);
      const loiNhuan = doanhThu - chiPhi;
      const thueVatUoc = Math.round(doanhThu * this.VAT_RATE);

      thangList.push({ thang: m, tuNgay, denNgay, doanhThu, chiPhi, loiNhuan, soDon, thueVatUoc });
    }

    const tongNam = thangList.reduce(
      (acc, t) => ({
        doanhThu: acc.doanhThu + t.doanhThu,
        chiPhi: acc.chiPhi + t.chiPhi,
        loiNhuan: acc.loiNhuan + t.loiNhuan,
        soDon: acc.soDon + t.soDon,
        thueVatUoc: acc.thueVatUoc + t.thueVatUoc,
      }),
      { doanhThu: 0, chiPhi: 0, loiNhuan: 0, soDon: 0, thueVatUoc: 0 },
    );

    return { year, branchId, thangList, tongNam };
  }

  /**
   * Sinh file Excel .xlsx với 4 sheet
   */
  async buildExcel(report: TaxMonthlyReport): Promise<Buffer> {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ExcelJS = require('exceljs') as typeof import('exceljs');
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Wecha POS';
    wb.created = new Date();

    const fmtVnd = (n: number) => n.toLocaleString('vi-VN') + ' đ';
    const months = report.thangList;

    // ── Sheet 1: Sổ doanh thu ─────────────────────────────────────────────
    const shDT = wb.addWorksheet('So doanh thu');
    shDT.columns = [
      { header: 'Tháng', key: 'thang', width: 10 },
      { header: 'Từ ngày', key: 'tuNgay', width: 14 },
      { header: 'Đến ngày', key: 'denNgay', width: 14 },
      { header: 'Doanh thu (đ)', key: 'doanhThu', width: 18 },
      { header: 'Số đơn', key: 'soDon', width: 10 },
    ];
    months.forEach(t => {
      shDT.addRow({ thang: `Tháng ${t.thang}`, tuNgay: t.tuNgay, denNgay: t.denNgay, doanhThu: t.doanhThu, soDon: t.soDon });
    });
    shDT.addRow({ thang: 'TỔNG NĂM', tuNgay: '', denNgay: '', doanhThu: report.tongNam.doanhThu, soDon: report.tongNam.soDon });

    // ── Sheet 2: Sổ chi phí ──────────────────────────────────────────────
    const shCP = wb.addWorksheet('So chi phi');
    shCP.columns = [
      { header: 'Tháng', key: 'thang', width: 10 },
      { header: 'Từ ngày', key: 'tuNgay', width: 14 },
      { header: 'Đến ngày', key: 'denNgay', width: 14 },
      { header: 'Chi phí (đ)', key: 'chiPhi', width: 18 },
      { header: 'Lợi nhuận (đ)', key: 'loiNhuan', width: 18 },
    ];
    months.forEach(t => {
      shCP.addRow({ thang: `Tháng ${t.thang}`, tuNgay: t.tuNgay, denNgay: t.denNgay, chiPhi: t.chiPhi, loiNhuan: t.loiNhuan });
    });
    shCP.addRow({ thang: 'TỔNG NĂM', tuNgay: '', denNgay: '', chiPhi: report.tongNam.chiPhi, loiNhuan: report.tongNam.loiNhuan });

    // ── Sheet 3: Tờ khai thuế ────────────────────────────────────────────
    const shTK = wb.addWorksheet('To khai thue');
    shTK.columns = [
      { header: 'Tháng', key: 'thang', width: 10 },
      { header: 'Doanh thu (đ)', key: 'doanhThu', width: 18 },
      { header: 'Thuế VAT ước (đ)', key: 'thueVatUoc', width: 18 },
      { header: 'Ghi chú', key: 'ghiChu', width: 30 },
    ];
    months.forEach(t => {
      shTK.addRow({
        thang: `Tháng ${t.thang}`,
        doanhThu: t.doanhThu,
        thueVatUoc: t.thueVatUoc,
        ghiChu: t.doanhThu === 0 ? 'Không phát sinh' : '',
      });
    });
    shTK.addRow({ thang: 'TỔNG', doanhThu: report.tongNam.doanhThu, thueVatUoc: report.tongNam.thueVatUoc, ghiChu: '' });

    // ── Sheet 4: Báo cáo tổng hợp ────────────────────────────────────────
    const shTH = wb.addWorksheet('Bao cao tong hop');
    shTH.addRow(['BÁO CÁO TỔNG HỢP THUẾ HỘ KINH DOANH']);
    shTH.addRow([`Năm: ${report.year}`, `Chi nhánh: ${report.branchId}`]);
    shTH.addRow([]);
    shTH.addRow(['Chỉ tiêu', 'Giá trị']);
    shTH.addRow(['Tổng doanh thu năm', fmtVnd(report.tongNam.doanhThu)]);
    shTH.addRow(['Tổng chi phí năm', fmtVnd(report.tongNam.chiPhi)]);
    shTH.addRow(['Lợi nhuận năm', fmtVnd(report.tongNam.loiNhuan)]);
    shTH.addRow(['Thuế VAT ước (3% × DT)', fmtVnd(report.tongNam.thueVatUoc)]);
    shTH.addRow(['Tổng đơn hàng', report.tongNam.soDon]);
    shTH.addRow([]);
    shTH.addRow(['Ghi chú: Thuế TNCN tính riêng theo phương án chọn (% DT hoặc % Lợi nhuận)']);
    shTH.addRow(['Xuất bởi Wecha POS - ' + new Date().toLocaleDateString('vi-VN')]);

    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private buildMoTa(mocId: number, conThanhNguong: number): string {
    const fmtVnd = (n: number) => n.toLocaleString('vi-VN') + ' đ';
    switch (mocId) {
      case 1:
        return conThanhNguong > 0
          ? `An toàn — Miễn thuế. Còn ${fmtVnd(conThanhNguong)} đến ngưỡng kê khai.`
          : 'An toàn — Miễn thuế hoàn toàn.';
      case 2:
        return `Vùng linh hoạt — Cần kê khai theo Quý. Còn ${fmtVnd(conThanhNguong)} đến ngưỡng bắt buộc HĐĐT.`;
      case 3:
        return `Cảnh báo — Bắt buộc HĐĐT. Còn ${fmtVnd(conThanhNguong)} đến ngưỡng quản lý như doanh nghiệp.`;
      default:
        return 'Nguy hiểm — Kê khai theo Tháng, bắt buộc hạch toán đầy đủ.';
    }
  }

  private buildFallbackWarning(totalRevenueYtd: number): TaxWarningLevelResult {
    const MOC1 = 500_000_000;
    const MOC2 = 1_000_000_000;
    const MOC3 = 3_000_000_000;
    let level = 1, color = 'green', ten = 'Vùng An Toàn', nguongMax = MOC1;
    let conThanhNguong = Math.max(0, MOC1 - totalRevenueYtd);
    if (totalRevenueYtd > MOC3) {
      level = 4; color = 'red'; ten = 'Vùng Nguy Hiểm'; nguongMax = 999_999_999_999; conThanhNguong = 0;
    } else if (totalRevenueYtd > MOC2) {
      level = 3; color = 'orange'; ten = 'Vùng Cảnh Báo'; nguongMax = MOC3; conThanhNguong = Math.max(0, MOC3 - totalRevenueYtd);
    } else if (totalRevenueYtd > MOC1) {
      level = 2; color = 'yellow'; ten = 'Vùng Linh Hoạt'; nguongMax = MOC2; conThanhNguong = Math.max(0, MOC2 - totalRevenueYtd);
    }
    const bases = [0, MOC1, MOC2, MOC3];
    const span = level < 4 ? nguongMax - bases[level - 1] : 0;
    const percentToNext = span > 0 ? Math.min(100, Math.round((totalRevenueYtd / nguongMax) * 100)) : null;
    return {
      currentLevel: level, color, ten, icon: null,
      totalRevenueYtd,
      nguongMin: bases[level - 1], nguongMax,
      percentToNext, conThanhNguong,
      moTaCanhBao: this.buildMoTa(level, conThanhNguong),
    };
  }
}
