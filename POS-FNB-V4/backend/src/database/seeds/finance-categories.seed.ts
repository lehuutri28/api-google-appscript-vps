import { DataSource } from 'typeorm';
import {
  ApiposFinanceCategories,
  LoaiThuChi,
  ThueLoai,
} from '../../modules/finance/entities/apipos-finance-categories.entity';

/**
 * Seed danh mục thu/chi theo chuẩn kế toán VAS + TT 200/2014.
 * 6 thu chịu thuế + 6 thu không chịu thuế + 19 chi.
 * Mở rộng 2026-05-01 theo yêu cầu Letri.
 */
export async function seedFinanceCategories(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposFinanceCategories);

  const categories: Partial<ApiposFinanceCategories>[] = [
    // === THU CHỊU THUẾ ===
    { code: 'BAN_HANG', name: 'Doanh thu bán hàng', icon: '🛒', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.GTGT_TNCN_KINH_DOANH, sortOrder: 1, isDefault: true },
    { code: 'BAN_PHE_LIEU', name: 'Bán phế liệu / tài sản cũ', icon: '♻️', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.GTGT_TNCN_KINH_DOANH, sortOrder: 2, isDefault: true },
    { code: 'THU_DV_PHU', name: 'Thu dịch vụ phụ (giao hàng, đóng gói...)', icon: '📦', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.GTGT_TNCN_KINH_DOANH, sortOrder: 3, isDefault: true },
    { code: 'LAI_NH', name: 'Lãi tiền gửi ngân hàng', icon: '🏦', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.TNCN_LAI_NH, sortOrder: 4, isDefault: true },
    { code: 'CHO_THUE_TS', name: 'Cho thuê tài sản phụ', icon: '🏢', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.TNCN_CHO_THUE, sortOrder: 5, isDefault: true },
    { code: 'THU_KHAC_BT', name: 'Thu khác (chịu thuế)', icon: '💵', loai: LoaiThuChi.THU, chiuThue: true, thueLoai: ThueLoai.GTGT_TNCN_KINH_DOANH, sortOrder: 6, isDefault: true },

    // === THU KHÔNG CHỊU THUẾ ===
    { code: 'VON_GOP', name: 'Vốn góp / vốn vay', icon: '💼', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 10, isDefault: true },
    { code: 'HOAN_NCC', name: 'Hoàn tiền nhà cung cấp', icon: '↩️', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 11, isDefault: true },
    { code: 'HOAN_THUE', name: 'Hoàn thuế từ cơ quan thuế', icon: '📨', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 12, isDefault: true },
    { code: 'THU_NOI_BO', name: 'Thu nội bộ (chuyển giữa chi nhánh)', icon: '🔄', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 13, isDefault: true },
    { code: 'BOI_THUONG_BH', name: 'Bồi thường bảo hiểm', icon: '🛡️', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 14, isDefault: true },
    { code: 'THU_KHAC_KHONG', name: 'Thu khác (không chịu thuế)', icon: '📥', loai: LoaiThuChi.THU, chiuThue: false, sortOrder: 15, isDefault: true },

    // === CHI — Nhóm A: Giá vốn & Vận hành ===
    { code: 'NGUYEN_LIEU', name: 'Nguyên liệu', icon: '🍱', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 20, isDefault: true },
    { code: 'BAO_BI', name: 'Bao bì đóng gói', icon: '📦', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 21, isDefault: true },
    { code: 'CONG_CU_DUNG_CU', name: 'Công cụ dụng cụ', icon: '🔪', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 22, isDefault: true },
    { code: 'KHAU_HAO_TSCD', name: 'Khấu hao tài sản cố định', icon: '🏗️', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 23, isDefault: true },

    // === CHI — Nhóm B: Nhân sự ===
    { code: 'LUONG', name: 'Lương nhân viên', icon: '👥', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 30, isDefault: true },
    { code: 'BHXH_BHYT', name: 'BHXH / BHYT / BHTN', icon: '🏥', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 31, isDefault: true },
    { code: 'THUONG_NV', name: 'Thưởng / phụ cấp nhân viên', icon: '🎁', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 32, isDefault: true },
    { code: 'DAO_TAO', name: 'Đào tạo nhân viên', icon: '🎓', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 33, isDefault: true },
    { code: 'DONG_PHUC_BHO', name: 'Đồng phục / bảo hộ', icon: '👕', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 34, isDefault: true },

    // === CHI — Nhóm C: Mặt bằng & Tiện ích ===
    { code: 'MAT_BANG', name: 'Thuê mặt bằng', icon: '🏠', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 40, isDefault: true },
    { code: 'DIEN_NUOC', name: 'Điện nước', icon: '⚡', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 41, isDefault: true },
    { code: 'INTERNET_DT', name: 'Internet / Điện thoại', icon: '📞', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 42, isDefault: true },
    { code: 'BAO_TRI', name: 'Bảo trì sửa chữa', icon: '🔧', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 43, isDefault: true },
    { code: 'VE_SINH', name: 'Vệ sinh môi trường', icon: '🧹', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 44, isDefault: true },

    // === CHI — Nhóm D: Bán hàng & Marketing ===
    { code: 'MARKETING', name: 'Marketing & quảng cáo', icon: '📣', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 50, isDefault: true },
    { code: 'PHI_NEN_TANG', name: 'Phí sàn TMĐT (Shopee/Grab/Go...)', icon: '📲', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 51, isDefault: true },
    { code: 'PHI_GIAO_HANG_BAN', name: 'Phí giao hàng mình chịu', icon: '🛵', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 52, isDefault: true },
    { code: 'HOA_HONG', name: 'Hoa hồng giới thiệu', icon: '🤝', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 53, isDefault: true },
    { code: 'KHUYEN_MAI_GIA_TRI', name: 'Quà tặng khuyến mãi (bằng tiền)', icon: '🎟️', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 54, isDefault: true },

    // === CHI — Nhóm E: Tài chính & Quản lý ===
    { code: 'PHI_NGAN_HANG', name: 'Phí ngân hàng', icon: '🏦', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 60, isDefault: true },
    { code: 'LAI_VAY', name: 'Lãi vay ngân hàng', icon: '💳', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 61, isDefault: true },
    { code: 'THUE_NOP', name: 'Thuế đã nộp (môn bài, GTGT, TNCN)', icon: '📋', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 62, isDefault: true },
    { code: 'DICH_VU_THUE_NGOAI', name: 'Thuê dịch vụ ngoài (kế toán, IT, luật sư)', icon: '💼', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 63, isDefault: true },
    { code: 'VAN_PHONG_PHAM', name: 'Văn phòng phẩm', icon: '📎', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 64, isDefault: true },
    { code: 'CHI_PHI_QUAN_LY', name: 'Chi phí quản lý chung', icon: '🗂️', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 65, isDefault: true },

    // === CHI — Nhóm F: Vận chuyển & Khác ===
    { code: 'VAN_CHUYEN', name: 'Vận chuyển hàng nhập', icon: '🚚', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 70, isDefault: true },
    { code: 'CHI_KHAC', name: 'Chi khác', icon: '📦', loai: LoaiThuChi.CHI, chiuThue: false, sortOrder: 71, isDefault: true },
  ];

  for (const c of categories) {
    const existing = await repo.findOne({ where: { code: c.code } });
    if (!existing) {
      await repo.save(repo.create({ ...c, isActive: true }));
      console.log(`  [seed] Tạo danh mục ${c.loai} ${c.code}: ${c.name}`);
    }
  }
}
