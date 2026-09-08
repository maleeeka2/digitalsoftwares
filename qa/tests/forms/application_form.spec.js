const { test, expect } = require('@playwright/test');

test.describe('Partner Application Form Validation Suite', () => {

  test('Required fields trigger validation errors on empty submission', async ({ page }) => {
    await page.goto('/apply', { waitUntil: 'domcontentloaded' });

    // Click submit with empty form
    await page.click('button[type="submit"]');

    // Verify validation errors are shown on required fields
    const requiredErrors = page.getByText('Required');
    const errorCount = await requiredErrors.count();
    expect(errorCount).toBeGreaterThanOrEqual(3);
  });

  test('Invalid email address shows specific validation error', async ({ page }) => {
    await page.goto('/apply', { waitUntil: 'domcontentloaded' });

    await page.fill('input[placeholder="Ayesha Khan"]', 'Test Applicant');
    await page.fill('input[placeholder="you@company.com"]', 'invalid-email-no-domain');
    await page.fill('input[placeholder="••••••••"]', 'Secret123!');
    await page.fill('input[placeholder="+92 3XX XXXXXXX"]', '+923001234567');
    await page.fill('input[placeholder="Optional if you\'re independent"]', 'Test Org');
    await page.fill('input[placeholder="Pakistan"]', 'Pakistan');
    await page.selectOption('select:has(option:has-text("Select a vertical"))', 'Retail');
    await page.click('button[type="submit"]');

    await expect(page.getByText('Enter a valid email address').first()).toBeVisible();
  });

  test('Short password (< 8 chars) shows password requirement error', async ({ page }) => {
    await page.goto('/apply', { waitUntil: 'domcontentloaded' });

    await page.fill('input[type="password"]', '12345');
    await page.click('button[type="submit"]');

    await expect(page.getByText('At least 8 characters').first()).toBeVisible();
  });

  test('URL query parameter (?tier=certified) pre-selects tier badge', async ({ page }) => {
    await page.goto('/apply?tier=certified', { waitUntil: 'domcontentloaded' });

    await expect(page.getByText('Applying as').first()).toBeVisible();
  });

});
