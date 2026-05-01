import { ValidationPipe as NestValidationPipe } from '@nestjs/common';

/**
 * ValidationPipe cấu hình chuẩn cho dự án.
 * Dùng tại main.ts qua app.useGlobalPipes().
 */
export const AppValidationPipe = new NestValidationPipe({
  whitelist: true,              // Bỏ fields không có trong DTO
  forbidNonWhitelisted: true,   // Throw lỗi nếu gửi field lạ
  transform: true,              // Auto convert kiểu (string → number)
  transformOptions: {
    enableImplicitConversion: true,
  },
});
