import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const ROUTES = [
  '/',
  '/login',
  '/admin/products',
  '/admin/categories',
  '/admin/orders',
  '/admin/pos',
  '/admin/customers',
  '/admin/inventory',
  '/admin/suppliers',
  '/admin/purchase-orders',
  '/admin/finance',
  '/admin/hr',
  '/admin/hr/employees',
  '/admin/hr/attendance',
  '/admin/hr/kpi',
  '/admin/hr/salary',
  '/admin/hr/okr',
  '/admin/hr/tasks',
  '/admin/dms',
  '/admin/assets',
  '/admin/lms',
  '/admin/knowledge',
  '/admin/wiki',
  '/admin/reports/online',
];

const PUBLIC_ROUTES = ['/', '/login'];

async function loginIfNeeded(page: Page, route: string): Promise<void> {
  if (PUBLIC_ROUTES.includes(route)) {
    return;
  }

  const email = process.env.ERP_QA_EMAIL || '';
  const password = process.env.ERP_QA_PASSWORD || '';

  if (!email || !password) {
    throw new Error('ERP_QA_EMAIL and ERP_QA_PASSWORD env vars not set');
  }

  // Check if already logged in
  try {
    const currentUrl = page.url();
    if (currentUrl.includes('/admin')) {
      return;
    }
  } catch {}

  // Navigate to login
  await page.goto('/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);

  const submitBtn = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
  await submitBtn.click();

  // Wait for redirect to admin
  await page.waitForURL(/\/admin/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
}

async function maskPII(page: Page): Promise<void> {
  try {
    await page.locator('[data-testid*="user-email"], [data-testid*="email"], [data-pii]').evaluateAll((els: Element[]) => {
      els.forEach((el) => {
        el.textContent = 'MASKED';
      });
    });
  } catch {
    // No PII elements found, continue
  }
}

const screenshotDir = path.join(__dirname, '..', 'screenshots', 'baseline');

test.beforeAll(async () => {
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }
});

for (const route of ROUTES) {
  test(`screenshot ${route}`, async ({ page }) => {
    await loginIfNeeded(page, route);

    await page.goto(route, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForLoadState('networkidle');

    // Wait a bit for animations
    await page.waitForTimeout(500);

    // Mask PII
    await maskPII(page);

    const slug = route === '/' ? 'root' : route.replace(/\//g, '_').replace(/^_/, '');
    const filePath = path.join(screenshotDir, `${slug}.png`);

    await page.screenshot({ path: filePath, fullPage: true });
    console.log(`✓ Screenshot saved: ${filePath}`);
  });
}
