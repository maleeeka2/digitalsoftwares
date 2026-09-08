const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Security & RBAC Safe Isolation Suite', () => {

  test('Unauthenticated user cannot access /admin/dashboard (Redirects to /login)', async ({ page }) => {
    await page.goto('/admin/dashboard', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/login');
  });

  test('Unauthenticated user cannot access /partner/dashboard (Redirects to /login)', async ({ page }) => {
    await page.goto('/partner/dashboard', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/login');
  });

  test('Unauthenticated user cannot access /customer/dashboard (Redirects to /login)', async ({ page }) => {
    await page.goto('/customer/dashboard', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/login');
  });

  test('Partner role CANNOT access Admin console (/admin/dashboard)', async ({ page }) => {
    await loginAs(page, 'reseller');
    expect(page.url()).toContain('/partner/dashboard');

    // Attempt direct URL navigation to Admin
    await page.goto('/admin/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Verify redirected back to partner home or forbidden
    expect(page.url()).not.toContain('/admin/dashboard');
    expect(page.url()).toContain('/partner/dashboard');
  });

  test('Partner role CANNOT access Customer portal (/customer/dashboard)', async ({ page }) => {
    await loginAs(page, 'reseller');
    expect(page.url()).toContain('/partner/dashboard');

    // Attempt direct URL navigation to Customer portal
    await page.goto('/customer/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    expect(page.url()).not.toContain('/customer/dashboard');
    expect(page.url()).toContain('/partner/dashboard');
  });

  test('Customer role CANNOT access Partner portal (/partner/dashboard)', async ({ page }) => {
    await loginAs(page, 'customer');
    expect(page.url()).toContain('/customer/dashboard');

    // Attempt direct URL navigation to Partner portal
    await page.goto('/partner/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    expect(page.url()).not.toContain('/partner/dashboard');
    expect(page.url()).toContain('/customer/dashboard');
  });

  test('Customer role CANNOT access Admin console (/admin/dashboard)', async ({ page }) => {
    await loginAs(page, 'customer');
    expect(page.url()).toContain('/customer/dashboard');

    // Attempt direct URL navigation to Admin console
    await page.goto('/admin/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    expect(page.url()).not.toContain('/admin/dashboard');
    expect(page.url()).toContain('/customer/dashboard');
  });

});
