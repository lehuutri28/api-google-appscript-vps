import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminJwtPayload } from '../admin/admin.service';
import { FinanceService } from './finance.service';
import {
  FinanceSummaryQueryDto,
  WalletTransactionQueryDto,
  ThuChiListQueryDto,
  ProfitLossQueryDto,
  CreateThuChiDto,
  UpdateThuChiDto,
  WalletTransferDto,
  CreateAssetDto,
} from './dto/finance.dto';

@ApiTags('Finance — Thu chi & Tài chính')
@ApiBearerAuth('admin-jwt')
@UseGuards(AdminJwtGuard)
@Controller('v1/finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  // ─── Income Summary ──────────────────────────────────────────────────────

  @Get('income-summary')
  @ApiOperation({ summary: 'Tổng thu kỳ + breakdown theo category, tách nhóm chịu thuế' })
  incomeSummary(@Query() q: FinanceSummaryQueryDto) {
    return this.financeService.incomeSummary(q);
  }

  // ─── Expense Summary ─────────────────────────────────────────────────────

  @Get('expense-summary')
  @ApiOperation({ summary: 'Tổng chi + breakdown 19 danh mục theo 6 nhóm' })
  expenseSummary(@Query() q: FinanceSummaryQueryDto) {
    return this.financeService.expenseSummary(q);
  }

  // ─── Profit & Loss ───────────────────────────────────────────────────────

  @Get('profit-loss')
  @ApiOperation({ summary: 'P&L kỳ: DT chịu thuế − COGS − OpEx − Khấu hao = Lợi nhuận thật' })
  profitLoss(@Query() q: ProfitLossQueryDto) {
    return this.financeService.profitLoss(q);
  }

  // ─── Wallets ─────────────────────────────────────────────────────────────

  @Get('wallets')
  @ApiOperation({ summary: 'List 7 ví + số dư hiện tại' })
  listWallets() {
    return this.financeService.listWallets();
  }

  @Get('wallets/:id/transactions')
  @ApiOperation({ summary: 'Lịch sử giao dịch của 1 ví' })
  @ApiParam({ name: 'id', description: 'UUID ví' })
  walletTransactions(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() q: WalletTransactionQueryDto,
  ) {
    return this.financeService.walletTransactions(id, q);
  }

  @Post('wallets/transfer')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Chuyển tiền giữa ví (tạo 2 phiếu cùng transfer_group_id)' })
  walletTransfer(
    @Body() dto: WalletTransferDto,
    @CurrentAdmin() admin: AdminJwtPayload,
  ) {
    return this.financeService.walletTransfer(dto, admin.sub);
  }

  // ─── ThuChi ──────────────────────────────────────────────────────────────

  @Post('thuchi')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo phiếu thu hoặc chi' })
  createThuChi(
    @Body() dto: CreateThuChiDto,
    @CurrentAdmin() admin: AdminJwtPayload,
  ) {
    return this.financeService.createThuChi(dto, admin.sub);
  }

  @Get('thuchi')
  @ApiOperation({ summary: 'List phiếu thu/chi với filter' })
  listThuChi(@Query() q: ThuChiListQueryDto) {
    return this.financeService.listThuChi(q);
  }

  @Patch('thuchi/:id')
  @ApiOperation({ summary: 'Sửa phiếu thu/chi (không cho sửa phiếu auto từ POS)' })
  @ApiParam({ name: 'id', description: 'UUID phiếu' })
  updateThuChi(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateThuChiDto,
  ) {
    return this.financeService.updateThuChi(id, dto);
  }

  // ─── Categories ──────────────────────────────────────────────────────────

  @Get('categories')
  @ApiOperation({ summary: 'Danh mục thu/chi (dropdown)' })
  listCategories(@Query('loai') loai?: string) {
    return this.financeService.listCategories(loai as any);
  }

  // ─── Assets ──────────────────────────────────────────────────────────────

  @Post('assets')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm tài sản cố định (TSCĐ)' })
  createAsset(@Body() dto: CreateAssetDto) {
    return this.financeService.createAsset(dto);
  }

  @Get('assets')
  @ApiOperation({ summary: 'List TSCĐ' })
  listAssets(@Query('branch_id') branchId?: string) {
    return this.financeService.listAssets(branchId);
  }
}
