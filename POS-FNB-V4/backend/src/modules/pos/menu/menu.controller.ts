import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import {
  CreateMenuItemDto,
  UpdateMenuItemDto,
  OptionDto,
  RecipeEntryDto,
  MenuFilterDto,
} from './menu.dto';

@ApiTags('POS - Menu')
@Controller('pos/menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Danh sách danh mục' })
  listCategories() {
    return this.menuService.listCategories();
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách món menu với filter' })
  listMenuItems(@Query() filter: MenuFilterDto) {
    return this.menuService.listMenuItems(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết món bao gồm options + choices' })
  getMenuItem(@Param('id', ParseUUIDPipe) id: string) {
    return this.menuService.getMenuItem(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo món mới' })
  createMenuItem(@Body() dto: CreateMenuItemDto) {
    return this.menuService.createMenuItem(dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft delete món (isActive=false, isAvailable=false)' })
  deleteMenuItem(@Param('id', ParseUUIDPipe) id: string) {
    return this.menuService.deleteMenuItem(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật món' })
  updateMenuItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.menuService.updateMenuItem(id, dto);
  }

  @Patch(':id/options')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set options cho món (đường/đá/topping/size) — replace toàn bộ' })
  setMenuOptions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { options: OptionDto[] },
  ) {
    return this.menuService.setMenuOptions(id, body.options);
  }

  @Get(':id/options')
  @ApiOperation({ summary: 'Lấy options của món (kèm global options)' })
  getMenuOptions(@Param('id', ParseUUIDPipe) id: string) {
    return this.menuService.getMenuOptions(id);
  }

  @Patch(':id/recipe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lưu công thức nguyên liệu — interface đến CostService Sprint 4' })
  setRecipe(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { recipe: RecipeEntryDto[] },
  ) {
    return this.menuService.setRecipe(id, body.recipe);
  }
}
