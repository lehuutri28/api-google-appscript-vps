import { DataSource } from 'typeorm';
import { ApiposTaxThresholds } from '../../modules/tax/entities/apipos-tax-thresholds.entity';

/**
 * Seed 4 mốc cảnh báo thuế theo NĐ 141 — Letri chốt 2026-05-01.
 * Dữ liệu CHÍNH THỨC từ MOC_CANH_BAO_v141 đã được Letri review.
 */
export async function seedTaxThresholds(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposTaxThresholds);

  const thresholds = [
    {
      mocId: 1,
      nguongMin: '0',
      nguongMax: '999999999',
      ten: 'Vùng An Toàn',
      mau: 'green',
      icon: '✅',
      mo_ta: 'DT năm < 1 tỷ: Miễn GTGT + TNCN. Chỉ thông báo doanh thu năm cho cơ quan thuế.',
      ke_khai: 'Báo cáo năm',
      ke_khai_chu_ky: 'nam',
      hddt: 'KHÔNG',
      so_sach: 'KHÔNG',
      phat: 'Phạt 2-5tr nếu không thông báo doanh thu',
      isActive: true,
    },
    {
      mocId: 2,
      nguongMin: '1000000000',
      nguongMax: '3000000000',
      ten: 'Vùng Linh Hoạt',
      mau: 'yellow',
      icon: '⚠️',
      mo_ta: 'DT 1-3 tỷ: Đóng GTGT 3% (toàn bộ DT) + TNCN 1.5% (phần vượt 1 tỷ). Bắt buộc HĐĐT từ máy tính tiền.',
      ke_khai: 'Theo Quý',
      ke_khai_chu_ky: 'quy',
      hddt: 'BẮT BUỘC',
      so_sach: 'Tùy chọn',
      phat: 'Phạt 10-20tr nếu không HĐĐT',
      isActive: true,
    },
    {
      mocId: 3,
      nguongMin: '3000000001',
      nguongMax: '50000000000',
      ten: 'Vùng Cảnh Báo',
      mau: 'orange',
      icon: '🚨',
      mo_ta: 'DT 3-50 tỷ: Bắt buộc kê khai theo lợi nhuận. Cần sổ sách kế toán đầy đủ. Cân nhắc chuyển lên Doanh nghiệp.',
      ke_khai: 'Theo Quý',
      ke_khai_chu_ky: 'quy',
      hddt: 'BẮT BUỘC',
      so_sach: 'BẮT BUỘC',
      phat: 'Phạt 10-30tr + truy thu',
      isActive: true,
    },
    {
      mocId: 4,
      nguongMin: '50000000001',
      nguongMax: '999999999999',
      ten: 'Vùng Nguy Hiểm',
      mau: 'red',
      icon: '🔴',
      mo_ta: 'DT > 50 tỷ: Tạm nộp TNCN theo tháng (thay vì quý). Nên chuyển lên Doanh nghiệp ngay.',
      ke_khai: 'Theo Tháng',
      ke_khai_chu_ky: 'thang',
      hddt: 'BẮT BUỘC',
      so_sach: 'BẮT BUỘC',
      phat: 'Phạt theo NĐ 125, có thể bị thanh tra',
      isActive: true,
    },
  ];

  for (const t of thresholds) {
    const existing = await repo.findOne({ where: { mocId: t.mocId } });
    if (!existing) {
      await repo.save(repo.create(t));
      console.log(`  [seed] Tạo mốc thuế ${t.mocId}: ${t.ten}`);
    }
  }
}
