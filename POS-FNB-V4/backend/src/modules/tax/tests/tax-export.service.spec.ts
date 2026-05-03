import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { TaxExportService } from '../tax-export.service';
import { ApiposTaxThresholds } from '../entities/apipos-tax-thresholds.entity';
import { ApiposPosOrders } from '../../pos/entities/apipos-pos-orders.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';

// ──────────────────────────────────────────────────────────────────────────
// Fake threshold data
// ──────────────────────────────────────────────────────────────────────────

const FAKE_THRESHOLDS = [
  {
    mocId: 1, nguongMin: '0', nguongMax: '999999999',
    ten: 'Vùng An Toàn', mau: 'green', icon: '✅', isActive: true,
  },
  {
    mocId: 2, nguongMin: '1000000000', nguongMax: '3000000000',
    ten: 'Vùng Linh Hoạt', mau: 'yellow', icon: '⚠️', isActive: true,
  },
  {
    mocId: 3, nguongMin: '3000000001', nguongMax: '50000000000',
    ten: 'Vùng Cảnh Báo', mau: 'orange', icon: '🚨', isActive: true,
  },
  {
    mocId: 4, nguongMin: '50000000001', nguongMax: '999999999999',
    ten: 'Vùng Nguy Hiểm', mau: 'red', icon: '🔴', isActive: true,
  },
];

function makeThresholdsRepo() {
  return {
    find: jest.fn().mockResolvedValue(FAKE_THRESHOLDS),
  };
}

function makeOrderRepo() {
  return { createQueryBuilder: jest.fn() };
}

function makeThuChiRepo() {
  return { createQueryBuilder: jest.fn() };
}

function makeDataSource(queryResults: any[][] = []) {
  let call = 0;
  return {
    query: jest.fn(() => {
      const r = queryResults[call] ?? [];
      call++;
      return Promise.resolve(r);
    }),
  };
}

async function buildService(rawQueryResults: any[][] = []) {
  const moduleRef = await Test.createTestingModule({
    providers: [
      TaxExportService,
      { provide: getRepositoryToken(ApiposTaxThresholds), useValue: makeThresholdsRepo() },
      { provide: getRepositoryToken(ApiposPosOrders),     useValue: makeOrderRepo() },
      { provide: getRepositoryToken(ApiposFinanceThuChi), useValue: makeThuChiRepo() },
      { provide: DataSource,                              useValue: makeDataSource(rawQueryResults) },
    ],
  }).compile();
  return moduleRef.get(TaxExportService);
}

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('TaxExportService', () => {
  // ────────────────────────────────────────────────────────────────────────
  // getWarningLevel
  // ────────────────────────────────────────────────────────────────────────

  describe('getWarningLevel', () => {
    it('DT 500tr → Mốc 1 (An Toàn, green)', async () => {
      const svc = await buildService([[{ total: '500000000' }]]);
      const r = await svc.getWarningLevel();

      expect(r.currentLevel).toBe(1);
      expect(r.color).toBe('green');
      expect(r.totalRevenueYtd).toBe(500_000_000);
      expect(r.percentToNext).toBeGreaterThan(0);
    });

    it('DT 1 tỷ tròn → Mốc 2 (biên chính xác)', async () => {
      const svc = await buildService([[{ total: '1000000000' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(2);
      expect(r.color).toBe('yellow');
    });

    it('DT 3 tỷ tròn → Mốc 2 (max Mốc 2)', async () => {
      const svc = await buildService([[{ total: '3000000000' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(2);
    });

    it('DT 3.000.000.001 → Mốc 3 (vượt biên +1đ)', async () => {
      const svc = await buildService([[{ total: '3000000001' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(3);
      expect(r.color).toBe('orange');
    });

    it('DT 60 tỷ → Mốc 4 (Nguy Hiểm, red)', async () => {
      const svc = await buildService([[{ total: '60000000000' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(4);
      expect(r.color).toBe('red');
      expect(r.percentToNext).toBeNull(); // Mốc 4 = cuối, không có next
    });

    it('DT 0 → Mốc 1, percentToNext=0', async () => {
      const svc = await buildService([[{ total: '0' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(1);
      expect(r.totalRevenueYtd).toBe(0);
    });

    it('conThanhNguong đúng: DT 800tr → còn 200tr đến Mốc 2', async () => {
      const svc = await buildService([[{ total: '800000000' }]]);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBe(1);
      // nguongMin mốc 2 = 1.000.000.000, còn = 1.000.000.000 - 800.000.000 = 200.000.000
      expect(r.conThanhNguong).toBe(200_000_000);
    });

    it('thresholds empty → fallback warning trả về kết quả hợp lệ', async () => {
      const moduleRef = await Test.createTestingModule({
        providers: [
          TaxExportService,
          {
            provide: getRepositoryToken(ApiposTaxThresholds),
            useValue: { find: jest.fn().mockResolvedValue([]) }, // empty thresholds
          },
          { provide: getRepositoryToken(ApiposPosOrders),     useValue: makeOrderRepo() },
          { provide: getRepositoryToken(ApiposFinanceThuChi), useValue: makeThuChiRepo() },
          { provide: DataSource, useValue: makeDataSource([[{ total: '700000000' }]]) },
        ],
      }).compile();
      const svc = moduleRef.get(TaxExportService);
      const r = await svc.getWarningLevel();
      expect(r.currentLevel).toBeGreaterThan(0);
      expect(r.color).toBeDefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // getMonthlyData
  // ────────────────────────────────────────────────────────────────────────

  describe('getMonthlyData', () => {
    it('12 tháng được trả về', async () => {
      // 12 months × 2 queries each = 24 raw calls (rev + chi)
      const revenueRow = { total: '10000000', cnt: '5' };
      const chiRow = { total: '3000000' };
      const queryResults: any[][] = [];
      for (let i = 0; i < 12; i++) {
        queryResults.push([revenueRow]); // revenue
        queryResults.push([chiRow]);     // chi phi
      }

      const svc = await buildService(queryResults);
      const report = await svc.getMonthlyData(2026, 'ALL');

      expect(report.thangList).toHaveLength(12);
      expect(report.year).toBe(2026);
      expect(report.branchId).toBe('ALL');
    });

    it('tongNam doanh thu = sum các tháng', async () => {
      const queryResults: any[][] = [];
      for (let m = 0; m < 12; m++) {
        queryResults.push([{ total: '1000000', cnt: '1' }]);
        queryResults.push([{ total: '500000' }]);
      }

      const svc = await buildService(queryResults);
      const report = await svc.getMonthlyData(2026, 'ALL');

      expect(report.tongNam.doanhThu).toBe(12_000_000);
      expect(report.tongNam.chiPhi).toBe(6_000_000);
      expect(report.tongNam.loiNhuan).toBe(6_000_000);
    });

    it('thueVatUoc = round(doanhThu × 3%)', async () => {
      const queryResults: any[][] = [];
      for (let m = 0; m < 12; m++) {
        queryResults.push([{ total: '10000000', cnt: '10' }]);
        queryResults.push([{ total: '0' }]);
      }

      const svc = await buildService(queryResults);
      const report = await svc.getMonthlyData(2026, 'ALL');
      // 10.000.000 × 3% = 300.000 mỗi tháng
      expect(report.thangList[0].thueVatUoc).toBe(300_000);
      expect(report.tongNam.thueVatUoc).toBe(3_600_000); // 12 × 300.000
    });

    it('tháng không phát sinh → doanhThu=0, soDon=0', async () => {
      const queryResults: any[][] = [];
      // tháng 1: zero revenue
      queryResults.push([{ total: '0', cnt: '0' }]);
      queryResults.push([{ total: '0' }]);
      // tháng 2-12: 1tr each
      for (let m = 1; m < 12; m++) {
        queryResults.push([{ total: '1000000', cnt: '1' }]);
        queryResults.push([{ total: '0' }]);
      }

      const svc = await buildService(queryResults);
      const report = await svc.getMonthlyData(2026, 'ALL');

      expect(report.thangList[0].doanhThu).toBe(0);
      expect(report.thangList[0].soDon).toBe(0);
    });

    it('loiNhuan = doanhThu - chiPhi (có thể âm)', async () => {
      const queryResults: any[][] = [];
      queryResults.push([{ total: '1000000', cnt: '1' }]);
      queryResults.push([{ total: '5000000' }]); // chi > thu → lỗ
      for (let m = 1; m < 12; m++) {
        queryResults.push([{ total: '0', cnt: '0' }]);
        queryResults.push([{ total: '0' }]);
      }

      const svc = await buildService(queryResults);
      const report = await svc.getMonthlyData(2026, 'ALL');
      expect(report.thangList[0].loiNhuan).toBe(-4_000_000);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // buildExcel
  // ────────────────────────────────────────────────────────────────────────

  describe('buildExcel', () => {
    it('trả về Buffer không rỗng', async () => {
      const svc = await buildService();
      const report = {
        year: 2026,
        branchId: 'ALL',
        thangList: Array.from({ length: 12 }, (_, i) => ({
          thang: i + 1,
          tuNgay: `2026-${String(i + 1).padStart(2, '0')}-01`,
          denNgay: `2026-${String(i + 1).padStart(2, '0')}-28`,
          doanhThu: 10_000_000,
          chiPhi: 3_000_000,
          loiNhuan: 7_000_000,
          soDon: 50,
          thueVatUoc: 300_000,
        })),
        tongNam: {
          doanhThu: 120_000_000,
          chiPhi: 36_000_000,
          loiNhuan: 84_000_000,
          soDon: 600,
          thueVatUoc: 3_600_000,
        },
      };

      const buf = await svc.buildExcel(report);

      expect(Buffer.isBuffer(buf)).toBe(true);
      expect(buf.byteLength).toBeGreaterThan(1000); // file xlsx thực tế > 1KB
      // Kiểm tra magic bytes Excel (PK zip header)
      expect(buf[0]).toBe(0x50); // 'P'
      expect(buf[1]).toBe(0x4b); // 'K'
    });
  });
});
