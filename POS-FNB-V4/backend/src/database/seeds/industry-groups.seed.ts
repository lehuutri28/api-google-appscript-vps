import { DataSource } from 'typeorm';
import { ApiposTaxIndustryGroups } from '../../modules/tax/entities/apipos-tax-industry-groups.entity';

/**
 * Seed 5 nhóm ngành theo TT 40/2021/TT-BTC.
 * Nguồn: Phụ lục I Thông tư 40 (verified thuvienphapluat.vn).
 * KHÔNG sửa VAT/TNCN rate tại đây — phải verify với kế toán thuế.
 */
export async function seedIndustryGroups(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposTaxIndustryGroups);

  const groups = [
    {
      code: 'I',
      name: 'Phân phối, cung cấp hàng hoá',
      description: 'Hoạt động thương mại bán lẻ, bán buôn hàng hoá',
      examples: 'Tạp hoá, quần áo, mỹ phẩm, điện tử, nội thất, thực phẩm bán lẻ',
      vatRate: 0.01,
      tncnRate: 0.005,
      vsicCodes: ['45', '46', '47'],
    },
    {
      code: 'II',
      name: 'Dịch vụ, xây dựng KHÔNG bao thầu nguyên vật liệu',
      description: 'Dịch vụ thuần tuý không gắn hàng hoá',
      examples: 'Khách sạn, homestay, spa, đào tạo, quảng cáo, tư vấn',
      vatRate: 0.05,
      tncnRate: 0.02,
      vsicCodes: ['55', '68', '69', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '80', '81', '82', '85', '86', '87', '88', '89', '90', '91', '92', '93', '94', '95', '96'],
    },
    {
      code: 'III',
      name: 'Sản xuất, vận tải, dịch vụ có gắn hàng hoá, xây dựng có bao thầu NVL',
      description: 'Nhóm F&B (mã 56) + SX + vận chuyển',
      examples: 'Nhà hàng, quán cafe, trà sữa, quán ăn (mã 56), vận chuyển, sản xuất nội thất',
      vatRate: 0.03,
      tncnRate: 0.015,
      // Mã 56 = Dịch vụ ăn uống — F&B thuộc Nhóm III, KHÔNG phải Nhóm II
      vsicCodes: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '41', '42', '43', '49', '50', '56'],
    },
    {
      code: 'IV',
      name: 'Hoạt động kinh doanh khác',
      description: 'Tài chính cá nhân, trò chơi điện tử, sổ xố',
      examples: 'Hoạt động tài chính cá nhân, sổ xố, cá cược',
      vatRate: 0.02,
      tncnRate: 0.01,
      vsicCodes: ['64', '65', '66', '92'],
    },
    {
      code: 'V',
      name: 'Cho thuê tài sản',
      description: 'Cho thuê nhà, mặt bằng, thiết bị — tỷ lệ cao nhất',
      examples: 'Cho thuê nhà, mặt bằng, thiết bị',
      vatRate: 0.05,
      tncnRate: 0.05,
      vsicCodes: ['68'],
    },
  ];

  for (const g of groups) {
    const existing = await repo.findOne({ where: { code: g.code } });
    if (!existing) {
      await repo.save(repo.create(g));
      console.log(`  [seed] Tạo nhóm ngành ${g.code}: ${g.name}`);
    }
  }
}
