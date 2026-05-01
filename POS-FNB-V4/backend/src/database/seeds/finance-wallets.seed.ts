import { DataSource } from 'typeorm';
import { ApiposFinanceWallets, WalletLoai } from '../../modules/finance/entities/apipos-finance-wallets.entity';

/** Seed 7 ví mặc định cho khách F&B Việt Nam */
export async function seedFinanceWallets(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposFinanceWallets);

  const wallets: Partial<ApiposFinanceWallets>[] = [
    { code: 'TIEN_MAT', name: 'Tiền mặt két', icon: '💵', loai: WalletLoai.CASH, soDuBanDau: '0', isActive: true },
    { code: 'NH_CHINH', name: 'Ngân hàng chính', icon: '🏦', loai: WalletLoai.BANK, soDuBanDau: '0', isActive: true },
    { code: 'MOMO', name: 'MoMo', icon: '📱', loai: WalletLoai.EWALLET, soDuBanDau: '0', isActive: true },
    { code: 'ZALOPAY', name: 'ZaloPay', icon: '💙', loai: WalletLoai.EWALLET, soDuBanDau: '0', isActive: true },
    { code: 'SHOPEEPAY', name: 'ShopeePay', icon: '🛒', loai: WalletLoai.EWALLET, soDuBanDau: '0', isActive: true },
    { code: 'GRABPAY', name: 'GrabPay', icon: '🟢', loai: WalletLoai.EWALLET, soDuBanDau: '0', isActive: true },
    { code: 'VNPAY', name: 'VNPay QR', icon: '🔷', loai: WalletLoai.EWALLET, soDuBanDau: '0', isActive: true },
  ];

  for (const w of wallets) {
    const existing = await repo.findOne({ where: { code: w.code } });
    if (!existing) {
      await repo.save(repo.create(w));
      console.log(`  [seed] Tạo ví ${w.code}: ${w.name}`);
    }
  }
}
