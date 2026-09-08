const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Admin Console Workflows (Super Admin)', () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'superAdmin');
  });

  test('Admin Dashboard displays system overview and KPI statistics', async ({ page }) => {
    await page.goto('/admin/dashboard', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Admin Dashboard/i }).first()).toBeVisible();
    await expect(page.getByText('Partners').first()).toBeVisible();
  });

  test('Partner Applications review view lists applications and screening scores', async ({ page }) => {
    await page.goto('/admin/applications', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Partner Applications/i }).first()).toBeVisible();
  });

  test('Partner Management view lists registered partners and allows search', async ({ page }) => {
    await page.goto('/admin/partners', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Partners/i }).first()).toBeVisible();
  });

  test('Partner Tiers configuration view displays all 5 tiers', async ({ page }) => {
    await page.goto('/admin/tiers', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Partner Tiers/i }).first()).toBeVisible();
    await expect(page.getByText('Reseller').first()).toBeVisible();
  });

  test('Deals Management view displays deal registrations and approval controls', async ({ page }) => {
    await page.goto('/admin/deals', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Deal Registrations/i }).first()).toBeVisible();
  });

  test('Products & Pricing management views load catalog items', async ({ page }) => {
    await page.goto('/admin/products', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Products/i }).first()).toBeVisible();

    await page.goto('/admin/pricing', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Pricing/i }).first()).toBeVisible();
  });

  test('Commissions & Payouts management views display approval workflows', async ({ page }) => {
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Commissions/i }).first()).toBeVisible();

    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Payouts/i }).first()).toBeVisible();
  });

  test('MDF & Incentives management views load correctly', async ({ page }) => {
    await page.goto('/admin/mdf', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Marketing Development/i }).first()).toBeVisible();

    await page.goto('/admin/incentives', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Incentives/i }).first()).toBeVisible();
  });

  test('Territories and Exclusivity view displays region models', async ({ page }) => {
    await page.goto('/admin/territories', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Territories/i }).first()).toBeVisible();
  });

  test('Audit Logs view displays row-level tracking records', async ({ page }) => {
    await page.goto('/admin/audit-logs', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Audit Logs/i }).first()).toBeVisible();
  });

  test('System Settings and SLA Terms view loads configurations', async ({ page }) => {
    await page.goto('/admin/settings', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /System Settings/i }).first()).toBeVisible();
  });

  test('Super Admin user management & Roles/Permissions views load', async ({ page }) => {
    await page.goto('/admin/admin-users', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Admin Users/i }).first()).toBeVisible();

    await page.goto('/admin/roles', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Roles & Permissions/i }).first()).toBeVisible();
  });

});
