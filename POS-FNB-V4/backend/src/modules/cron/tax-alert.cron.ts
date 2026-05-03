import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { TaxExportService } from '../tax/tax-export.service';
import { ZaloOaSendService } from '../notifications/zalo-oa-send.service';
import { TelegramService } from '../notifications/telegram.service';

/**
 * TaxAlertCron — Module 9A
 * Chạy 8:00 hàng ngày. Kiểm tra doanh thu YTD tất cả branch.
 * Nếu vừa vượt mốc thuế mới (khác mốc đã log) → gửi Zalo OA + Telegram.
 * Dedup: unique(customer_id, dedup_key) trong apipos_canh_bao_log.
 */
@Injectable()
export class TaxAlertCron {
  private readonly logger = new Logger(TaxAlertCron.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly taxExportService: TaxExportService,
    private readonly zaloOaSendService: ZaloOaSendService,
    private readonly telegramService: TelegramService,
  ) {}

  @Cron('0 8 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async runTaxAlert(): Promise<void> {
    this.logger.log('[TaxAlert] Bắt đầu quét cảnh báo mốc thuế...');

    try {
      // Lấy tất cả branches đang hoạt động
      const branches = (await this.dataSource.query(
        `SELECT id, ten_chi_nhanh FROM apipos_branches WHERE is_active = true`,
      )) as any[];

      const year = new Date().getFullYear();
      let sent = 0;

      for (const branch of branches) {
        try {
          const warning = await this.taxExportService.getWarningLevel(branch.id);

          // Chỉ cảnh báo từ mốc 2 trở lên
          if (warning.currentLevel < 2) continue;

          const dedupKey = `TAX_MOC${warning.currentLevel}_${year}_${branch.id}`;

          // Kiểm tra dedup (TTL 30 ngày = 720 giờ)
          const isDup = await this.zaloOaSendService.isDuplicate(null, dedupKey, 720);
          if (isDup) {
            this.logger.debug(`[TaxAlert] Skip ${dedupKey} — đã gửi`);
            continue;
          }

          const moTa = `Chi nhánh ${branch.ten_chi_nhanh} đã tích lũy ${warning.totalRevenueYtd.toLocaleString('vi-VN')} đ — ${warning.ten}\n${warning.moTaCanhBao}`;

          // Gửi Telegram (luôn gửi được)
          await this.telegramService.send(
            `*Cảnh báo Thuế*\n${moTa}`,
          );

          // Gửi Zalo OA cho owner branch
          const cfg = await this.zaloOaSendService.getConfig();
          const ownerZaloId = await this.zaloOaSendService.getOwnerZaloId(branch.id);
          if (ownerZaloId && cfg.templateTax) {
            await this.zaloOaSendService.sendOaMessage(
              ownerZaloId,
              cfg.templateTax,
              {
                chi_nhanh: branch.ten_chi_nhanh,
                doanh_thu: warning.totalRevenueYtd.toLocaleString('vi-VN') + ' đ',
                moc: warning.ten,
                mo_ta: warning.moTaCanhBao,
              },
            );
          }

          // Ghi log dedup
          await this.zaloOaSendService.writeLog({
            customerId: null,
            branchId: branch.id,
            loai: 'TAX_THRESHOLD',
            dedupKey,
            sentTo: ownerZaloId ? 'both' : 'telegram',
            payload: { level: warning.currentLevel, totalRevenueYtd: warning.totalRevenueYtd },
          });

          sent++;
        } catch (branchErr) {
          this.logger.error(`[TaxAlert] Lỗi branch ${branch.id}:`, branchErr);
        }
      }

      this.logger.log(`[TaxAlert] Xong — đã gửi ${sent} cảnh báo`);
    } catch (err) {
      this.logger.error('[TaxAlert] Lỗi toàn cục:', err);
    }
  }
}
