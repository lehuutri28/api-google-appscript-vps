import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Kích hoạt license và bind sheet_id.
   * Apps Script gọi lần đầu để lấy JWT token.
   * Route này @Public() — không cần token trước.
   */
  @Public()
  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Kích hoạt license',
    description: 'Bind Google Sheet ID với license key, trả về JWT token',
  })
  @ApiResponse({ status: 200, description: 'Kích hoạt thành công, trả về token' })
  @ApiResponse({ status: 404, description: 'License không tồn tại' })
  @ApiResponse({ status: 401, description: 'License hết hạn' })
  @ApiResponse({ status: 400, description: 'Sheet ID đã bind license khác' })
  async activate(
    @Body() dto: ActivateLicenseDto,
  ): Promise<{ token: string; expiresIn: string }> {
    return this.authService.activate(dto);
  }
}
