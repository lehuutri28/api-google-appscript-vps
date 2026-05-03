/** DTOs cho Dashboard module */

export class DashboardQueryDto {
  /** 'today' | 'week' | 'month' */
  period?: string;
  branchId?: string;
}

export class TopCustomersQueryDto {
  limit?: number;
  period?: string;
  branchId?: string;
}

export class RevenueByHourQueryDto {
  /** 'today' | 'week' | 'month' */
  period?: string;
  branchId?: string;
}

export interface HourlyRevenue {
  gio: number;
  doanhThu: number;
  soDon: number;
}

export interface TopCustomer {
  customerId: string;
  ten: string;
  phone: string | null;
  hangVip: string;
  soDon: number;
  tongChiTieu: number;
  tbDon: number;
}

export interface TopItem {
  menuItemId: string;
  tenSnapshot: string;
  soLuong: number;
  doanhThu: number;
}

export interface DailyRevenue {
  ngay: string;
  doanhThu: number;
  soDon: number;
}

export interface DashboardKpi {
  tongDon: number;
  tongTien: number;
  tongGiam: number;
  soKhachMoi: number;
  soDonHuy: number;
  tbDon: number;
  top5Mon: TopItem[];
  doanhThuTheoGio: HourlyRevenue[];
  chart: DailyRevenue[];
}
