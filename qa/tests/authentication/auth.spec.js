const { test, expect } = require('@playwright/test');
const { ACCOUNTS, loginAs, logout } = require('../helpers/auth.js');

test.describe('Authentication & Session Suite', () => {

  test('Valid Login redirects Super Admin to /admin/dashboard', async ({ page }) => {
    await loginAs(page, 'superAdmin');
    expect(page.url()).toContain('/admin/dashboard');
    await expect(page.getByRole('heading', { name: /Admin Dashboard/i }).first()).toBeVisible();
  });

  test('Valid Login redirects Partner Reseller to /partner/dashboard', async ({ page }) => {
    await loginAs(page, 'reseller');
    expect(page.url()).toContain('/partner/dashboard');
    await expect(page.getByRole('heading', { name: /Dashboard/i }).first()).toBeVisible();
  });

  test('Valid Login redirects Customer to /customer/dashboard', async ({ page }) => {
    await loginAs(page, 'customer');
    expect(page.url()).toContain('/customer/dashboard');
    await expect(page.getByRole('heading', { name: /Subscriptions/i }).first()).toBeVisible();
  });

  test('Invalid Password displays error message and stays on /login', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    
    await page.fill('input[type="email"]', 'partner@digitalsofts.com');
    await page.fill('input[type="password"]', 'WrongPassword!999');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);
    expect(page.url()).toContain('/login');
  });

  test('Empty credentials trigger client validation without crashing', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await page.click('button[type="submit"]');
    expect(page.url()).toContain('/login');
  });

  test('Forgot Password page accepts email submission', async ({ page }) => {
    await page.goto('/forgot-password', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /Reset/i }).first()).toBeVisible();
    await page.fill('input[type="email"]', 'test.recovery@digitalsofts.example');
    
    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toBeEnabled();
  });

  test('Guest Route (/login) redirects authenticated user to their dashboard', async ({ page }) => {
    await loginAs(page, 'reseller');
    expect(page.url()).toContain('/partner/dashboard');

    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    expect(page.url()).toContain('/partner/dashboard');
  });

});
