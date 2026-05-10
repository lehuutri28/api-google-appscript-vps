import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminJwtPayload } from './admin.service';
import { SkipHmac } from '../../common/decorators/skip-hmac.decorator';

class AdminLoginDto {
  @ApiProperty() @IsString() username!: string;
  @ApiProperty() @IsString() @MinLength(8) password!: string;
}

@ApiTags('Admin — Auth')
@SkipHmac() // Admin tool dùng JWT, không phải Apps Script HMAC
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin login — lấy JWT' })
  login(@Body() dto: AdminLoginDto) {
    return this.adminService.login(dto.username, dto.password);
  }

  @Get('me')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth('admin-jwt')
  @ApiOperation({ summary: 'Lấy thông tin admin hiện tại' })
  me(@CurrentAdmin() admin: AdminJwtPayload) {
    return this.adminService.findById(admin.sub);
  }
}
