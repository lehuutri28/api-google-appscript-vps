/**
 * Interface ILicenseIssuer — Contract chung cho LicenseService.
 * OrdersService (Batch 2) inject qua symbol LICENSE_ISSUER để tránh circular dependency.
 * Implementation: LicenseService (Batch 4).
 *
 * Return shape mở rộng từ placeholder Batch 2:
 *   thêm license_id + duration_type để OrdersService có thể update pos_key_id.
 */
export interface ILicenseIssuer {
  issueFromOrder(orderId: string): Promise<{
    license_key: string;
    license_id: string;
    expire_date: Date | null;
    duration_type: 'time_limited' | 'lifetime';
  }>;
}

export const LICENSE_ISSUER = Symbol('LICENSE_ISSUER');
