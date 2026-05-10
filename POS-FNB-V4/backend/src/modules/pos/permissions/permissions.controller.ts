import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsBoolean, ArrayUnique, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PermissionsService } from './permissions.service';
import { HmacGuard } from '../../../common/guards/hmac.guard';

class UpdateRolePermissionsDto {
  @ApiProperty({ type: [String], example: ['pos.view', 'pos.checkout', 'menu.view'] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  allowed_keys!: string[];
}

class UserOverrideItem {
  @ApiProperty({ example: 'admin.users' })
  @IsString()
  permission_key!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  allowed!: boolean;
}

class UpdateUserOverridesDto {
  @ApiProperty({ type: [UserOverrideItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserOverrideItem)
  overrides!: UserOverrideItem[];
}

@ApiTags('Admin — Permissions (RBAC matrix)')
@Controller('admin/permissions')
@UseGuards(HmacGuard)
export class PermissionsController {
  constructor(private readonly permsService: PermissionsService) {}

  @Get('matrix')
  @ApiOperation({ summary: 'Lấy ma trận role × permission đầy đủ' })
  getMatrix() {
    return this.permsService.getMatrix();
  }

  @Put('role/:role')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật toàn bộ permission cho 1 role' })
  updateRole(
    @Param('role') role: string,
    @Body() dto: UpdateRolePermissionsDto,
  ) {
    return this.permsService.updateRolePermissions(role, dto.allowed_keys);
  }

  @Get('user/:id')
  @ApiOperation({ summary: 'Lấy resolved permission của 1 user (role + override)' })
  getUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.permsService.getUserPermissions(id);
  }

  @Put('user/:id/override')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật override permission cho 1 user' })
  updateUserOverrides(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserOverridesDto,
  ) {
    return this.permsService.updateUserOverrides(id, dto.overrides);
  }
}
