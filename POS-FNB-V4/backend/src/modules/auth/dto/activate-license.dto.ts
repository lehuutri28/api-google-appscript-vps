import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class ActivateLicenseDto {
  @ApiProperty({
    description: 'License key do admin cấp',
    example: 'PHACHE-2026-XXXX-YYYY',
  })
  @IsString()
  @Length(10, 100)
  licenseKey!: string;

  /**
   * Google Spreadsheet ID từ URL:
   * https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit
   */
  @ApiProperty({
    description: 'Google Spreadsheet ID',
    example: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms',
  })
  @IsString()
  @Length(20, 200)
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: 'sheet_id chứa ký tự không hợp lệ' })
  sheetId!: string;
}
