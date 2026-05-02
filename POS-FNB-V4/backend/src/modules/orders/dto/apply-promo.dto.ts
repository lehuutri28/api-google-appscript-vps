import { IsString, Length } from 'class-validator';

export class ApplyPromoDto {
  @IsString()
  @Length(3, 50, { message: 'Mã khuyến mãi phải từ 3-50 ký tự' })
  code!: string;
}
