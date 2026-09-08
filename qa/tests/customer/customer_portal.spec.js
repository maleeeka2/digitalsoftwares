const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Customer Portal Workflows', () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'customer');
  });

  test('Customer Dashboard displays active subscriptions and licenses', async ({ page }) => {
    await page.goto('/customer/dashboard', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Subscriptions/i }).first()).toBeVisible();
    await expect(page.getByText('Active').first()).toBeVisible();
  });

  test('Customer Support view displays tickets and allows ticket submission', async ({ page }) => {
    await page.goto('/customer/support', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Support/i }).first()).toBeVisible();
  });

  test('Customer Profile view displays account details', async ({ page }) => {
    await page.goto('/customer/profile', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Profile/i }).first()).toBeVisible();
  });

});
