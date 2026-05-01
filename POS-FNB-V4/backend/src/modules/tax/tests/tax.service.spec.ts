import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';

import { TaxService } from '../tax.service';
import { ApiposTaxConfig } from '../entities/apipos-tax-config.entity';
import { ApiposTaxThresholds } from '../entities/apipos-tax-thresholds.entity';
import { ApiposTaxIndustryGroups } from '../entities/apipos-tax-industry-groups.entity';
import { ApiposTaxCalcHistory } from '../entities/apipos-tax-calc-history.entity';
import { D, toBigInt } from '../../../common/helpers/decimal.helper';

/**
 * TaxService unit tests — 14+ test cases bắt buộc theo ND141-DELTA mục 5.
 *
 * Các case quan trọng tập trung vào BIÊN MỐC (1 tỷ tròn vs +1đ, 3 tỷ tròn vs +1đ, 50 tỷ ...)
 * vì đây là điểm pháp luật phân loại sai sẽ làm khách bị phạt.
 */

// ===== Fake repos in-memory =====
const FAKE_CONFIGS: Array<{ key: string; value: string }> = [
  { key: 'MOC_1', value: '999999999' },
  { key: 'MOC_2', value: '3000000000' },
  { key: 'MOC_3', value: '50000000000' },
  { key: 'MOC_4', value: '999999999999' },
  { key: 'VAT_RATE', value: '0.03' },
  { key: 'TNCN_PCT_REV', value: '0.015' },
  { key: 'TNCN_PCT_PROFIT', value: '0.20' },
  { key: 'NGUONG_CANH_BAO_PCT', value: '0.80' },
];

const FAKE_THRESHOLDS = [
  {
    mocId: 1, nguongMin: '0', nguongMax: '999999999',
    ten: 'Vùng An Toàn', mau: 'green', icon: '✅',
    mo_ta: 'Miễn thuế', ke_khai: 'Báo cáo năm', ke_khai_chu_ky: 'nam',
    hddt: 'KHÔNG', so_sach: 'KHÔNG', phat: '2-5tr', isActive: true,
  },
  {
    mocId: 2, nguongMin: '1000000000', nguongMax: '3000000000',
    ten: 'Vùng Linh Hoạt', mau: 'yellow', icon: '⚠️',
    mo_ta: 'GTGT+TNCN', ke_khai: 'Theo Quý', ke_khai_chu_ky: 'quy',
    hddt: 'BẮT BUỘC', so_sach: 'Tùy chọn', phat: '10-20tr', isActive: true,
  },
  {
    mocId: 3, nguongMin: '3000000001', nguongMax: '50000000000',
    ten: 'Vùng Cảnh Báo', mau: 'orange', icon: '🚨',
    mo_ta: 'Cách 2 LN', ke_khai: 'Theo Quý', ke_khai_chu_ky: 'quy',
    hddt: 'BẮT BUỘC', so_sach: 'BẮT BUỘC', phat: '10-30tr', isActive: true,
  },
  {
    mocId: 4, nguongMin: '50000000001', nguongMax: '999999999999',
    ten: 'Vùng Nguy Hiểm', mau: 'red', icon: '🔴',
    mo_ta: 'Tạm nộp tháng', ke_khai: 'Theo Tháng', ke_khai_chu_ky: 'thang',
    hddt: 'BẮT BUỘC', so_sach: 'BẮT BUỘC', phat: 'NĐ 125', isActive: true,
  },
];

const FAKE_INDUSTRIES = [
  { code: 'I',   name: 'Phân phối', vatRate: 0.01, tncnRate: 0.005, vsicCodes: ['45','46','47'], isActive: true },
  { code: 'II',  name: 'Dịch vụ',   vatRate: 0.05, tncnRate: 0.02,  vsicCodes: ['55'], isActive: true },
  { code: 'III', name: 'F&B + SX',  vatRate: 0.03, tncnRate: 0.015, vsicCodes: ['56'], isActive: true },
  { code: 'IV',  name: 'Khác',      vatRate: 0.02, tncnRate: 0.01,  vsicCodes: ['64'], isActive: true },
  { code: 'V',   name: 'Cho thuê',  vatRate: 0.05, tncnRate: 0.05,  vsicCodes: ['68'], isActive: true },
];

function makeMockRepo<T extends { isActive?: boolean }>(data: T[]): Partial<Repository<T>> {
  return {
    find: jest.fn(async (opts?: any) => {
      if (opts?.where?.isActive !== undefined) {
        return data.filter((d) => d.isActive === opts.where.isActive) as T[];
      }
      return [...data] as T[];
    }) as any,
    findOne: jest.fn(async (opts: any) => {
      const where = opts?.where ?? {};
      return (data.find((d) =>
        Object.entries(where).every(([k, v]) => (d as any)[k] === v),
      ) ?? null) as T | null;
    }) as any,
  };
}

describe('TaxService', () => {
  let service: TaxService;
  let saveCalcSpy: jest.Mock;

  beforeEach(async () => {
    saveCalcSpy = jest.fn(async (entity) => entity);
    const moduleRef = await Test.createTestingModule({
      providers: [
        TaxService,
        { provide: getRepositoryToken(ApiposTaxConfig),         useValue: makeMockRepo(FAKE_CONFIGS as any) },
        { provide: getRepositoryToken(ApiposTaxThresholds),     useValue: makeMockRepo(FAKE_THRESHOLDS as any) },
        { provide: getRepositoryToken(ApiposTaxIndustryGroups), useValue: makeMockRepo(FAKE_INDUSTRIES as any) },
        { provide: getRepositoryToken(ApiposTaxCalcHistory),    useValue: { create: (x: any) => x, save: saveCalcSpy } },
      ],
    }).compile();

    service = moduleRef.get(TaxService);
    await service.onModuleInit();
  });

  // =====================================================================
  // CONFIG / GETTERS
  // =====================================================================

  it('getTaxConfig — đọc đúng MOC_1..MOC_4 từ cache', async () => {
    const cfg = await service.getTaxConfig();
    expect(cfg.MOC_1).toBe(999999999n);
    expect(cfg.MOC_2).toBe(3000000000n);
    expect(cfg.MOC_3).toBe(50000000000n);
    expect(cfg.MOC_4).toBe(999999999999n);
    expect(cfg.VAT_RATE).toBe(0.03);
    expect(cfg.TNCN_PCT_REV).toBe(0.015);
    expect(cfg.TNCN_PCT_PROFIT).toBe(0.2);
  });

  it('getThresholds — trả 4 mốc theo thứ tự', async () => {
    const ts = await service.getThresholds();
    expect(ts).toHaveLength(4);
    expect(ts[0].mocId).toBe(1);
    expect(ts[3].mocId).toBe(4);
  });

  it('getIndustryGroups — trả 5 nhóm', async () => {
    const ig = await service.getIndustryGroups();
    expect(ig).toHaveLength(5);
  });

  // =====================================================================
  // CLASSIFY THRESHOLD — biên cẩn thận
  // =====================================================================

  describe('classifyThreshold — biên mốc', () => {
    it('DT 999.999.999 → Mốc 1', async () => {
      const m = await service.classifyThreshold(999_999_999);
      expect(m.mocId).toBe(1);
    });

    it('DT 1.000.000.000 (1 tỷ tròn) → Mốc 2', async () => {
      const m = await service.classifyThreshold(1_000_000_000);
      expect(m.mocId).toBe(2);
    });

    it('DT 3.000.000.000 (3 tỷ tròn) → Mốc 2 (max=3 tỷ tròn)', async () => {
      const m = await service.classifyThreshold(3_000_000_000);
      expect(m.mocId).toBe(2);
    });

    it('DT 3.000.000.001 → Mốc 3 (vượt 3 tỷ +1đ)', async () => {
      const m = await service.classifyThreshold(BigInt(3_000_000_001));
      expect(m.mocId).toBe(3);
    });

    it('DT 50.000.000.000 (50 tỷ tròn) → Mốc 3 (max=50 tỷ)', async () => {
      const m = await service.classifyThreshold(BigInt(50_000_000_000));
      expect(m.mocId).toBe(3);
    });

    it('DT 50.000.000.001 → Mốc 4', async () => {
      const m = await service.classifyThreshold(BigInt('50000000001'));
      expect(m.mocId).toBe(4);
    });

    it('DT âm → throw BadRequest', async () => {
      await expect(service.classifyThreshold(-1)).rejects.toThrow(BadRequestException);
    });

    it('DT vượt cận trên Mốc 4 (>1000 tỷ) → vẫn fall back Mốc 4', async () => {
      const m = await service.classifyThreshold(BigInt('5000000000000')); // 5000 tỷ
      expect(m.mocId).toBe(4);
    });
  });

  // =====================================================================
  // 14 CASE BẮT BUỘC
  // =====================================================================

  describe('14 test case BẮT BUỘC theo ND141-DELTA mục 5', () => {
    // Case 1
    it('#1 DT 999.999.999 III → Miễn thuế (Mốc 1)', async () => {
      const r = await service.calculateByRevenue(999_999_999, 'III');
      expect(r.vat).toBe(0n);
      expect(r.tncn).toBe(0n);
      expect(r.total).toBe(0n);
    });

    // Case 2 — đúng 1 tỷ tròn
    it('#2 DT 1.000.000.000 III → GTGT 30tr + TNCN 0', async () => {
      const r = await service.calculateByRevenue(1_000_000_000, 'III');
      // VAT = 1.000.000.000 × 0.03 = 30.000.000
      expect(r.vat).toBe(30_000_000n);
      // TNCN = (1.000.000.000 - 999.999.999) × 0.015 = 1 × 0.015 = 0 (rounded)
      // Lưu ý: MOC_1 = 999.999.999 nên phần vượt = 1đ → TNCN ≈ 0
      expect(r.tncn).toBe(0n);
      expect(r.total).toBe(30_000_000n);
    });

    // Case 3
    it('#3 DT 1.5 tỷ III → GTGT 45tr + TNCN 7.5tr', async () => {
      const r = await service.calculateByRevenue(1_500_000_000, 'III');
      // VAT = 1.5 tỷ × 3% = 45tr
      expect(r.vat).toBe(45_000_000n);
      // TNCN = (1.500.000.000 - 999.999.999) × 0.015 = 500.000.001 × 0.015 = 7.500.000.015 → round 7.500.000
      expect(r.tncn).toBe(7_500_000n);
      expect(r.total).toBe(52_500_000n);
    });

    // Case 4 — đúng 3 tỷ tròn (vẫn Mốc 2)
    it('#4 DT 3 tỷ III → Mốc 2, GTGT 90tr + TNCN 30tr', async () => {
      const moc = await service.classifyThreshold(3_000_000_000);
      expect(moc.mocId).toBe(2);
      const r = await service.calculateByRevenue(3_000_000_000, 'III');
      // VAT = 3 tỷ × 3% = 90tr
      expect(r.vat).toBe(90_000_000n);
      // TNCN = (3.000.000.000 - 999.999.999) × 0.015 = 2.000.000.001 × 0.015 = 30.000.000.015 → 30tr
      expect(r.tncn).toBe(30_000_000n);
      expect(r.total).toBe(120_000_000n);
    });

    // Case 5
    it('#5 DT 3.000.000.001 III → Mốc 3, bắt buộc Cách 2', async () => {
      const moc = await service.classifyThreshold(BigInt(3_000_000_001));
      expect(moc.mocId).toBe(3);

      const rec = await service.recommendMethod(3_000_000_001, 500_000_000, 'III');
      expect(rec.bat_buoc_cach_2).toBe(true);
      expect(rec.method).toBe('loi_nhuan');
    });

    // Case 6
    it('#6 DT 25 tỷ III → Mốc 3, dùng Cách 2 LN', async () => {
      const moc = await service.classifyThreshold(BigInt(25_000_000_000));
      expect(moc.mocId).toBe(3);

      const r = await service.calculateByProfit(25_000_000_000, 5_000_000_000, 'III');
      // VAT = 25 tỷ × 3% = 750tr
      expect(r.vat).toBe(750_000_000n);
      // TNCN = 5 tỷ × 20% = 1 tỷ
      expect(r.tncn).toBe(1_000_000_000n);
    });

    // Case 7 — sát biên 50 tỷ (Mốc 3)
    it('#7 DT 50 tỷ III → Mốc 3 (sát biên)', async () => {
      const moc = await service.classifyThreshold(BigInt(50_000_000_000));
      expect(moc.mocId).toBe(3);
    });

    // Case 8 — vượt 50 tỷ +1đ → Mốc 4
    it('#8 DT 50.000.000.001 III → Mốc 4, tạm nộp THÁNG', async () => {
      const moc = await service.classifyThreshold(BigInt('50000000001'));
      expect(moc.mocId).toBe(4);
      expect(moc.ke_khai_chu_ky).toBe('thang');
    });

    // Case 9 — Nhóm I (phân phối) tỷ lệ thấp
    it('#9 DT 1.5 tỷ I (phân phối) → GTGT 15tr + TNCN 2.5tr', async () => {
      const r = await service.calculateByRevenue(1_500_000_000, 'I');
      // VAT = 1.5 tỷ × 1% = 15tr
      expect(r.vat).toBe(15_000_000n);
      // TNCN = 500.000.001 × 0.5% = 2.500.000.005 → 2.5tr
      expect(r.tncn).toBe(2_500_000n);
    });

    // Case 10 — Nhóm II (dịch vụ)
    it('#10 DT 1.5 tỷ II (dịch vụ) → GTGT 75tr + TNCN 10tr', async () => {
      const r = await service.calculateByRevenue(1_500_000_000, 'II');
      // VAT = 1.5 tỷ × 5% = 75tr
      expect(r.vat).toBe(75_000_000n);
      // TNCN = 500.000.001 × 2% = 10.000.000.02 → 10tr
      expect(r.tncn).toBe(10_000_000n);
    });

    // Case 11 — Nhóm V (cho thuê)
    it('#11 DT 1.5 tỷ V (cho thuê) → GTGT 75tr + TNCN 25tr', async () => {
      const r = await service.calculateByRevenue(1_500_000_000, 'V');
      // VAT = 1.5 tỷ × 5% = 75tr
      expect(r.vat).toBe(75_000_000n);
      // TNCN = 500.000.001 × 5% = 25.000.000.05 → 25tr
      expect(r.tncn).toBe(25_000_000n);
    });

    // Case 12 — Hỗn hợp ngành
    it('#12 Hỗn hợp III=1.2 tỷ + II=400tr (tổng 1.6 tỷ → Mốc 2)', async () => {
      const r = await service.multiIndustry([
        { industry: 'III', revenue: 1_200_000_000 },
        { industry: 'II',  revenue: 400_000_000   },
      ]);
      // Tổng DT = 1.6 tỷ → Mốc 2, vượt 1 tỷ = 600.000.001
      // VAT III = 1.2 tỷ × 3% = 36.000.000
      // VAT II  = 400tr × 5%  = 20.000.000
      const breakdownIII = r.breakdown.find((b) => b.industry === 'III')!;
      const breakdownII  = r.breakdown.find((b) => b.industry === 'II')!;

      expect(breakdownIII.vat).toBe(36_000_000n);
      expect(breakdownII.vat).toBe(20_000_000n);

      // TNCN tỷ lệ phân bổ:
      // partOver = 1.600.000.000 - 999.999.999 = 600.000.001
      // tỷ lệ III = 1.2/1.6 = 0.75 → 600.000.001 × 0.75 × 0.015 = 6.750.000.011 → 6.750.000
      // tỷ lệ II  = 0.4/1.6 = 0.25 → 600.000.001 × 0.25 × 0.02  = 3.000.000.005 → 3.000.000
      expect(breakdownIII.tncn).toBe(6_750_000n);
      expect(breakdownII.tncn).toBe(3_000_000n);

      expect(r.moc.mocId).toBe(2);
      expect(r.grandTotal.vat).toBe(56_000_000n);
      expect(r.grandTotal.tncn).toBe(9_750_000n);
    });

    // Case 13 — DT = 0
    it('#13 DT = 0 III → tất cả 0', async () => {
      const r = await service.calculateByRevenue(0, 'III');
      expect(r.vat).toBe(0n);
      expect(r.tncn).toBe(0n);
      expect(r.total).toBe(0n);
    });

    // Case 14 — DT âm → ValidationError
    it('#14 DT = -1.000.000 → throw BadRequest "DT không thể âm"', async () => {
      await expect(service.calculateByRevenue(-1_000_000, 'III')).rejects.toThrow(/âm/);
    });
  });

  // =====================================================================
  // PROJECTION
  // =====================================================================

  describe('projectAnnual — dự phóng năm', () => {
    it('day mode: today=2tr, ngayDaQua=121, revYTD=200tr → 688tr (244 ngày còn lại)', async () => {
      const r = await service.projectAnnual({
        khoang: 'day',
        revYTD: 200_000_000,
        revKy: 2_000_000,
        ngayDaQua: 121,
      });
      // 200tr + 2tr × 244 = 688tr (giả định 365 ngày — có thể 366 nếu năm nhuận)
      // Để test ổn định: chấp nhận 688tr hoặc 690tr (366-121=245)
      const expected365 = 200_000_000n + 2_000_000n * 244n;
      const expected366 = 200_000_000n + 2_000_000n * 245n;
      expect([expected365, expected366]).toContain(r.duPhongNam);
      expect(r.moc.mocId).toBe(1); // < 1 tỷ → An Toàn
    });

    it('week mode: revKy=14tr, tuanDaQua=18, revYTD=198tr → 198 + 14×34 = 674tr', async () => {
      const r = await service.projectAnnual({
        khoang: 'week',
        revYTD: 198_000_000,
        revKy: 14_000_000,
        tuanDaQua: 18,
      });
      expect(r.duPhongNam).toBe(674_000_000n);
      expect(r.moc.mocId).toBe(1);
    });

    it('month mode: revKy=60tr, thangDaQua=4, revYTD=200tr → 200 + 60×8 = 680tr', async () => {
      const r = await service.projectAnnual({
        khoang: 'month',
        revYTD: 200_000_000,
        revKy: 60_000_000,
        thangDaQua: 4,
      });
      expect(r.duPhongNam).toBe(680_000_000n);
    });

    it('quarter mode: revKy=80tr, quyDaQua=1, revYTD=240tr → 240 + 80×3 = 480tr', async () => {
      const r = await service.projectAnnual({
        khoang: 'quarter',
        revYTD: 240_000_000,
        revKy: 80_000_000,
        quyDaQua: 1,
      });
      expect(r.duPhongNam).toBe(480_000_000n);
    });

    it('year mode: revYTD=900tr → giữ nguyên (kỳ còn lại = 0)', async () => {
      const r = await service.projectAnnual({
        khoang: 'year',
        revYTD: 900_000_000,
        revKy: 0,
      });
      expect(r.duPhongNam).toBe(900_000_000n);
    });

    it('Validate: revYTD âm → throw', async () => {
      await expect(
        service.projectAnnual({ khoang: 'day', revYTD: -1, revKy: 0, ngayDaQua: 100 }),
      ).rejects.toThrow(/âm/);
    });
  });

  // =====================================================================
  // VELOCITY
  // =====================================================================

  describe('velocityCheck', () => {
    it('W17=11tr → W18=14tr → +27% tang_nhanh', () => {
      const r = service.velocityCheck(14_000_000, 11_000_000);
      expect(r.level).toBe('tang_nhanh');
      expect(r.pct).toBeCloseTo(27.27, 1);
    });

    it('Tăng 10% → tang_nhe', () => {
      const r = service.velocityCheck(11_000_000, 10_000_000);
      expect(r.level).toBe('tang_nhe');
    });

    it('Ổn định 0% → on_dinh', () => {
      const r = service.velocityCheck(10_000_000, 10_000_000);
      expect(r.level).toBe('on_dinh');
      expect(r.pct).toBe(0);
    });

    it('Giảm 30% → giam_nhanh', () => {
      const r = service.velocityCheck(7_000_000, 10_000_000);
      expect(r.level).toBe('giam_nhanh');
    });

    it('Kỳ trước = 0, kỳ này > 0 → tang_nhanh (100%)', () => {
      const r = service.velocityCheck(5_000_000, 0);
      expect(r.level).toBe('tang_nhanh');
    });

    it('Cả 2 kỳ = 0 → on_dinh 0%', () => {
      const r = service.velocityCheck(0, 0);
      expect(r.level).toBe('on_dinh');
    });
  });

  // =====================================================================
  // RECOMMEND METHOD
  // =====================================================================

  describe('recommendMethod', () => {
    it('Mốc 2 + LN cao → Cách 1 lợi hơn', async () => {
      // DT 1.5 tỷ, LN 800tr
      // C1: VAT 45tr + TNCN 7.5tr = 52.5tr
      // C2: VAT 45tr + TNCN 800tr × 20% = 160tr → 205tr
      // → C1 thấp hơn 152.5tr
      const r = await service.recommendMethod(1_500_000_000, 800_000_000, 'III');
      expect(r.method).toBe('doanh_thu');
      expect(r.saving).toBe(152_500_000n);
      expect(r.bat_buoc_cach_2).toBe(false);
    });

    it('Mốc 2 + LN cực thấp → Cách 2 lợi hơn', async () => {
      // DT 1.5 tỷ, LN 50tr
      // C1: 52.5tr
      // C2: 45tr + 10tr = 55tr
      // → C1 vẫn thấp hơn (lý do: TNCN c1 chỉ tính trên phần vượt 1 tỷ, rate thấp 1.5%)
      // Test với LN âm (lỗ) → C2 chỉ còn VAT 45tr → C2 lợi
      const r = await service.recommendMethod(1_500_000_000, -100_000_000, 'III');
      expect(r.method).toBe('loi_nhuan');
      // C1 = 52.5tr, C2 = 45tr + 0 (LN âm → maxZero) = 45tr
      expect(r.saving).toBe(7_500_000n);
    });

    it('Mốc 3 → bat_buoc_cach_2 = true', async () => {
      const r = await service.recommendMethod(10_000_000_000, 1_000_000_000, 'III');
      expect(r.bat_buoc_cach_2).toBe(true);
      expect(r.method).toBe('loi_nhuan');
    });
  });

  // =====================================================================
  // DECIMAL PRECISION
  // =====================================================================

  describe('decimal precision (no float drift)', () => {
    it('14tr × 0.03 = 420.000 chính xác', () => {
      const r = D(14_000_000).times(0.03);
      expect(toBigInt(r)).toBe(420_000n);
    });

    it('Cộng 0.1 + 0.2 dùng Decimal (không lệch)', () => {
      const r = D('0.1').plus('0.2');
      expect(r.toString()).toBe('0.3');
    });

    it('multiIndustry — sum không lệch sau nhiều phép nhân chia', async () => {
      const r = await service.multiIndustry([
        { industry: 'III', revenue: 1_234_567_890 },
        { industry: 'II',  revenue: 987_654_321 },
        { industry: 'I',   revenue: 100_000_000 },
      ]);
      // grandTotal phải bằng sum từng nhóm exact
      const sumVat = r.breakdown.reduce((acc, b) => acc + b.vat, 0n);
      const sumTncn = r.breakdown.reduce((acc, b) => acc + b.tncn, 0n);
      expect(r.grandTotal.vat).toBe(sumVat);
      expect(r.grandTotal.tncn).toBe(sumTncn);
    });
  });

  // =====================================================================
  // MULTI-INDUSTRY edge cases
  // =====================================================================

  describe('multiIndustry edge cases', () => {
    it('Tổng ≤ 1 tỷ → tất cả 0 (miễn thuế)', async () => {
      const r = await service.multiIndustry([
        { industry: 'III', revenue: 500_000_000 },
        { industry: 'II',  revenue: 400_000_000 },
      ]);
      expect(r.grandTotal.vat).toBe(0n);
      expect(r.grandTotal.tncn).toBe(0n);
      expect(r.moc.mocId).toBe(1);
    });

    it('Empty items → throw', async () => {
      await expect(service.multiIndustry([])).rejects.toThrow();
    });

    it('Item revenue âm → throw', async () => {
      await expect(
        service.multiIndustry([{ industry: 'III', revenue: -1 }]),
      ).rejects.toThrow(/âm/);
    });
  });

  // =====================================================================
  // UPCOMING DEADLINES
  // =====================================================================

  describe('upcomingDeadlines', () => {
    it('Ngày 23/7 → Q2 hạn 30/7 còn 7 ngày', () => {
      const today = new Date(2026, 6, 23); // 23/7/2026
      const r = service.upcomingDeadlines('ALL', 14, today);
      const q2 = r.find((d) => d.ky === 'Q2-2026');
      expect(q2).toBeDefined();
      expect(q2!.con_lai_ngay).toBeLessThanOrEqual(7);
      expect(q2!.con_lai_ngay).toBeGreaterThanOrEqual(6);
    });

    it('days=0 → empty', () => {
      const today = new Date(2026, 5, 1);
      const r = service.upcomingDeadlines('ALL', 0, today);
      expect(r.length).toBeLessThanOrEqual(1); // có thể có 1 deadline đúng hôm đó
    });

    it('days âm → throw', () => {
      expect(() => service.upcomingDeadlines('ALL', -1)).toThrow();
    });
  });

  // =====================================================================
  // INVALIDATE CACHE
  // =====================================================================

  it('invalidateCache → reload lần kế', async () => {
    await service.invalidateCache();
    const cfg = await service.getTaxConfig();
    expect(cfg.MOC_1).toBe(999999999n);
  });
});
