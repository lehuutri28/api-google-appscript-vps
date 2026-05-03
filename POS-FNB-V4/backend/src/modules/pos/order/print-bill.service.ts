import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosPayments } from '../entities/apipos-pos-payments.entity';

/** Format tiền VND không import lib ngoài */
function fmtVnd(n: number): string {
  return n.toLocaleString('vi-VN') + 'đ';
}

function fmtDate(d: Date): string {
  const p = (v: number, len = 2) => String(v).padStart(len, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

@Injectable()
export class PrintBillService {
  constructor(
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposPosOrderItems)
    private readonly itemRepo: Repository<ApiposPosOrderItems>,
    @InjectRepository(ApiposPosPayments)
    private readonly payRepo: Repository<ApiposPosPayments>,
  ) {}

  /**
   * Render HTML hóa đơn 80mm thermal cho orderId.
   * Trả về text/html — browser/GAS in trực tiếp.
   *
   * @param orderId UUID đơn hàng
   * @param shopName Tên cửa hàng (lấy từ customer settings hoặc default)
   * @param shopAddr Địa chỉ cửa hàng
   * @param shopPhone SĐT cửa hàng
   */
  async renderHtml(
    orderId: string,
    shopName = 'Wecha',
    shopAddr = '',
    shopPhone = '',
  ): Promise<string> {
    // Load order với items và payments
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    const items = await this.itemRepo.find({
      where: { orderId },
      order: { createdAt: 'ASC' },
    });

    const payments = await this.payRepo.find({
      where: { orderId },
    });

    // Tính subtotal, discount, tax, total
    const subTotal = items.reduce((s, i) => s + i.tongTien, 0);
    const giamGia = (order as any).giamGia ?? 0;
    const thue = (order as any).thue ?? 0;
    const total = subTotal - giamGia + thue;
    const isPaid = payments.some(
      (p) => (p as any).trangThai === 'success' || (p as any).status === 'success',
    );

    // Tạo QR VietQR nếu chưa thanh toán (placeholder URL)
    const qrSection = !isPaid
      ? `<div class="qr-note">Quét mã QR để thanh toán</div>`
      : '';

    // Danh sách items
    const itemRows = items
      .map(
        (i) => `
      <tr>
        <td class="item-name">${i.tenSnapshot}</td>
        <td class="item-qty">x${i.qty}</td>
        <td class="item-price">${fmtVnd(i.tongTien)}</td>
      </tr>`,
      )
      .join('');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Hóa đơn ${order.maDon}</title>
  <style>
    /* ── Reset ─────────────────────────────────── */
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', Courier, monospace;
      font-size: 12px;
      width: 72mm;
      margin: 0 auto;
      padding: 4mm;
      color: #000;
    }
    /* ── Header ─────────────────────────────────── */
    .shop-name {
      font-size: 16px;
      font-weight: bold;
      text-align: center;
      margin-bottom: 2px;
    }
    .shop-info {
      text-align: center;
      font-size: 10px;
      color: #333;
      margin-bottom: 4px;
    }
    .divider { border-top: 1px dashed #000; margin: 4px 0; }
    /* ── Order meta ─────────────────────────────── */
    .order-meta { font-size: 11px; margin: 4px 0; }
    .order-id { font-weight: bold; font-size: 13px; text-align: center; }
    /* ── Items ──────────────────────────────────── */
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left;
      font-size: 10px;
      border-bottom: 1px solid #000;
      padding: 2px 0;
    }
    td { padding: 2px 0; vertical-align: top; }
    .item-name { width: 55%; word-wrap: break-word; }
    .item-qty  { width: 10%; text-align: center; }
    .item-price { width: 35%; text-align: right; }
    /* ── Totals ─────────────────────────────────── */
    .totals { margin-top: 4px; }
    .totals-row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      padding: 1px 0;
    }
    .totals-row.grand-total {
      font-size: 14px;
      font-weight: bold;
      border-top: 1px solid #000;
      margin-top: 4px;
      padding-top: 4px;
    }
    /* ── Footer ─────────────────────────────────── */
    .footer {
      text-align: center;
      font-size: 10px;
      margin-top: 6px;
      color: #555;
    }
    .qr-note {
      text-align: center;
      background: #f0f0f0;
      padding: 4px;
      font-size: 11px;
      margin: 4px 0;
      border: 1px solid #ccc;
    }
    /* ── Print ──────────────────────────────────── */
    @media print {
      body { width: 72mm; margin: 0; padding: 2mm; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <!-- Header cửa hàng -->
  <div class="shop-name">${shopName}</div>
  ${shopAddr ? `<div class="shop-info">${shopAddr}</div>` : ''}
  ${shopPhone ? `<div class="shop-info">SĐT: ${shopPhone}</div>` : ''}

  <div class="divider"></div>

  <!-- Thông tin đơn hàng -->
  <div class="order-id">${order.maDon}</div>
  <div class="order-meta">Ngày: ${fmtDate(order.createdAt)}</div>

  <div class="divider"></div>

  <!-- Danh sách món -->
  <table>
    <thead>
      <tr>
        <th class="item-name">Món</th>
        <th class="item-qty">SL</th>
        <th class="item-price">Tiền</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <div class="divider"></div>

  <!-- Tổng tiền -->
  <div class="totals">
    <div class="totals-row">
      <span>Tạm tính</span>
      <span>${fmtVnd(subTotal)}</span>
    </div>
    ${giamGia > 0 ? `<div class="totals-row"><span>Giảm giá</span><span>-${fmtVnd(giamGia)}</span></div>` : ''}
    ${thue > 0 ? `<div class="totals-row"><span>Thuế VAT</span><span>${fmtVnd(thue)}</span></div>` : ''}
    <div class="totals-row grand-total">
      <span>TỔNG CỘNG</span>
      <span>${fmtVnd(total)}</span>
    </div>
    ${isPaid ? `<div class="totals-row"><span>Trạng thái</span><span>✅ Đã thanh toán</span></div>` : `<div class="totals-row"><span>Trạng thái</span><span>⏳ Chờ thanh toán</span></div>`}
  </div>

  ${qrSection}

  <div class="divider"></div>
  <div class="footer">
    Cảm ơn quý khách!<br>
    Hẹn gặp lại lần sau.
  </div>

  <!-- Nút in (ẩn khi print) -->
  <div class="no-print" style="text-align:center;margin-top:8px;">
    <button onclick="window.print()" style="padding:6px 16px;cursor:pointer;">
      In hóa đơn
    </button>
  </div>
</body>
</html>`;
  }
}
