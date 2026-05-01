import { DataSource } from 'typeorm';
import { ApiposTaxConfig } from '../../modules/tax/entities/apipos-tax-config.entity';

/**
 * Seed cấu hình thuế theo NĐ 141/2026/NĐ-CP — Letri chốt 2026-05-01.
 *
 * QUAN TRỌNG: Không sửa giá trị này mà không có xác nhận từ kế toán thuế.
 * Mốc thuế NĐ 141 — không sửa hardcode, đọc từ apipos_tax_config.
 */
export async function seedTaxConfig(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposTaxConfig);

  const configs = [
    {
      key: 'MOC_1',
      value: '999999999',
      unit: 'dong',
      description: 'Ngưỡng An Toàn: DT < 1 tỷ → miễn hoàn toàn (NĐ 141). Max = 999.999.999 đ.',
      isEditable: false,
    },
    {
      key: 'MOC_2',
      value: '3000000000',
      unit: 'dong',
      description: 'Ngưỡng Linh Hoạt: DT 1-3 tỷ → GTGT + TNCN Cách 1. DT=3 tỷ tròn vẫn ở Mốc 2.',
      isEditable: false,
    },
    {
      key: 'MOC_3',
      value: '50000000000',
      unit: 'dong',
      description: 'Ngưỡng Cảnh Báo: DT 3-50 tỷ → bắt buộc Cách 2 (lợi nhuận). Sổ sách bắt buộc.',
      isEditable: false,
    },
    {
      key: 'MOC_4',
      value: '999999999999',
      unit: 'dong',
      description: 'Ngưỡng Nguy Hiểm: DT > 50 tỷ → tạm nộp TNCN theo tháng. Nên chuyển lên DN.',
      isEditable: false,
    },
    {
      key: 'VAT_RATE',
      value: '0.03',
      unit: 'ty_le',
      description: 'Tỷ lệ VAT Nhóm III F&B (mã ngành 56 — quán cafe/trà sữa/nhà hàng). TT 40.',
      isEditable: false,
    },
    {
      key: 'TNCN_PCT_REV',
      value: '0.015',
      unit: 'ty_le',
      description: 'TNCN Cách 1: % trên phần DT vượt 1 tỷ. Nhóm III F&B. TT 40.',
      isEditable: false,
    },
    {
      key: 'TNCN_PCT_PROFIT',
      value: '0.20',
      unit: 'ty_le',
      description: 'TNCN Cách 2: % lợi nhuận (bắt buộc Mốc 3+4). 20% theo Luật TNCN.',
      isEditable: false,
    },
    {
      key: 'NGUONG_CANH_BAO_PCT',
      value: '0.80',
      unit: 'ty_le',
      description: 'Cảnh báo sớm khi DT đạt 80% ngưỡng (tuỳ chỉnh được). Vd: 800tr → cảnh báo sắp sang Mốc 2.',
      isEditable: true,
    },
  ];

  for (const c of configs) {
    const existing = await repo.findOne({ where: { key: c.key } });
    if (!existing) {
      await repo.save(repo.create(c));
      console.log(`  [seed] Tạo tax config ${c.key} = ${c.value}`);
    }
  }
}
