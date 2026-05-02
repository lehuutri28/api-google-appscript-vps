import { IsString, IsNumber, IsOptional, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO validate payload webhook từ Sepay.
 * Ref: §6 plan — payload Sepay mẫu.
 */
export class SepayWebhookDto {
  /** ID giao dịch nội bộ Sepay — dùng làm idempotent key cùng gateway */
  @IsNumber()
  id!: number;

  /** Mã ngân hàng / gateway: 'VPB', 'VCB', 'MB'... */
  @IsString()
  gateway!: string;

  /** Thời gian giao dịch: "2026-05-02 10:30:00" */
  @IsString()
  transactionDate!: string;

  /** Số tài khoản nhận */
  @IsOptional()
  @IsString()
  accountNumber?: string;

  /** Số tiền giao dịch (VND) */
  @IsNumber()
  @Transform(({ value }) => Number(value))
  amount!: number;

  /** Nội dung chuyển khoản — parse để lấy WECHA <token> */
  @IsOptional()
  @IsString()
  content?: string;

  /** Chiều giao dịch: 'in' = tiền vào, 'out' = tiền ra */
  @IsString()
  @IsIn(['in', 'out'])
  transferType!: 'in' | 'out';

  /** Mã tham chiếu ngân hàng (FT26...) */
  @IsOptional()
  @IsString()
  referenceCode?: string;
}
