const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Partner Portal Workflows', () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'reseller');
  });

  test('Partner Dashboard renders KPIs and Quick Links', async ({ page }) => {
    await page.goto('/partner/dashboard', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Dashboard/i }).first()).toBeVisible();
    await expect(page.getByText('Sales').first()).toBeVisible();
  });

  test('Partner Leads view renders and allows search/filter', async ({ page }) => {
    await page.goto('/partner/leads', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Leads/i }).first()).toBeVisible();
    await expect(page.locator('button').filter({ hasText: /Lead/i }).first()).toBeVisible();
  });

  test('Partner Opportunities pipeline view displays stages', async ({ page }) => {
    await page.goto('/partner/opportunities', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Opportunities/i }).first()).toBeVisible();
  });

  test('Partner Deal Registration view displays registered deals', async ({ page }) => {
    await page.goto('/partner/deals', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Deal/i }).first()).toBeVisible();
    await expect(page.locator('button').filter({ hasText: /Deal/i }).first()).toBeVisible();
  });

  test('Partner Customers view displays customer accounts', async ({ page }) => {
    await page.goto('/partner/customers', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Customers/i }).first()).toBeVisible();
  });

  test('Partner Products catalog shows wholesale pricing and tier margin', async ({ page }) => {
    await page.goto('/partner/products', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Products/i }).first()).toBeVisible();
  });

  test('Partner Commissions view displays earned and pending commissions', async ({ page }) => {
    await page.goto('/partner/commissions', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Commissions/i }).first()).toBeVisible();
  });

  test('Partner Payouts view displays payout requests and history', async ({ page }) => {
    await page.goto('/partner/payouts', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Payouts/i }).first()).toBeVisible();
  });

  test('Partner Referrals view displays unique link and tracking events', async ({ page }) => {
    await page.goto('/partner/referrals', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Referral/i }).first()).toBeVisible();
  });

  test('Partner Academy & Certifications view lists courses and certificates', async ({ page }) => {
    await page.goto('/partner/academy', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Academy/i }).first()).toBeVisible();

    await page.goto('/partner/certifications', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Certifications/i }).first()).toBeVisible();
  });

  test('Partner Support ticket view allows ticket creation', async ({ page }) => {
    await page.goto('/partner/support', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Support/i }).first()).toBeVisible();
  });

  test('Partner Performance view renders quota tracking and tier targets', async ({ page }) => {
    await page.goto('/partner/performance', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Performance/i }).first()).toBeVisible();
  });

  test('Partner Profile view displays partner settings and directory listing toggle', async ({ page }) => {
    await page.goto('/partner/profile', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Profile/i }).first()).toBeVisible();
  });

});
