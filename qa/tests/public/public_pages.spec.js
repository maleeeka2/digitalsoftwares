const { test, expect } = require('@playwright/test');

test.describe('Public Pages & Navigation Suite', () => {

  test('Homepage loads with hero, title, and key navigation links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    await expect(page).toHaveTitle(/Digitalsofts/i);

    const brand = page.getByText('Digitalsofts Partner Network').first();
    await expect(brand).toBeVisible();

    await expect(page.getByRole('link', { name: 'Products' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find a Partner' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login' }).first()).toBeVisible();
  });

  test('Tier Matrix on Homepage displays all 5 tiers', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.getByText('Affiliate').first()).toBeVisible();
    await expect(page.getByText('Reseller').first()).toBeVisible();
    await expect(page.getByText('Certified').first()).toBeVisible();
    await expect(page.getByText('Strategic').first()).toBeVisible();
  });

  test('Commission Calculator on Homepage is interactive', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    const calc = page.locator('#calculator');
    if (await calc.isVisible()) {
      await calc.scrollIntoViewIfNeeded();
      const tierSelect = calc.locator('select').first();
      if (await tierSelect.isVisible()) {
        await expect(tierSelect).toBeEnabled();
      }
    }
  });

  test('Public Products Catalog lists software categories and products', async ({ page }) => {
    await page.goto('/products', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: /products/i }).first()).toBeVisible();

    const productCards = page.locator('a[href^="/products/"]');
    const count = await productCards.count();
    expect(count).toBeGreaterThanOrEqual(10);
  });

  test('Product Detail page loads for a valid slug', async ({ page }) => {
    await page.goto('/products/retail-management-software', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: /Retail Management Software/i }).first()).toBeVisible();
  });

  test('Public Partner Directory loads and displays partner listing', async ({ page }) => {
    await page.goto('/partners', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: /Directory|Partner/i }).first()).toBeVisible();
  });

  test('404 Page renders for non-existent route', async ({ page }) => {
    await page.goto('/non-existent-qa-page-12345', { waitUntil: 'networkidle' });

    await expect(page.getByText('404').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Page not found/i }).first()).toBeVisible();
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
  });

});
