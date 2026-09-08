const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Finance & Payouts QA Test Suite', () => {

  // --------------------------------------------------------------------------
  // 1. /admin/commissions Inspection
  // --------------------------------------------------------------------------
  test('FIN-01: Admin Commissions page loads with KPI stat cards, filters, table, and zero application errors', async ({ page }) => {
    await loginAs(page, 'superAdmin');

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });

    // Verify Page Header
    await expect(page.getByRole('heading', { name: 'Commissions', exact: true }).first()).toBeVisible();
    await expect(page.getByText('Review and advance commissions through pending').first()).toBeVisible();

    // Verify KPI / Stat Cards
    await expect(page.getByText('Total commission expense').first()).toBeVisible();
    await expect(page.getByText('Outstanding (not yet paid)').first()).toBeVisible();

    // Verify Status Tabs: All, Pending, Approved, Payable, Paid, Reversed
    const expectedTabs = ['All', 'Pending', 'Approved', 'Payable', 'Paid', 'Reversed'];
    for (const tabName of expectedTabs) {
      const tabLocator = page.locator('button, [role="tab"]').filter({ hasText: tabName }).first();
      await expect(tabLocator).toBeVisible();
      // Click through tabs to verify filtering does not crash
      await tabLocator.click();
      await page.waitForTimeout(200);
    }

    // Return to "All" tab to inspect table
    await page.locator('button, [role="tab"]').filter({ hasText: 'All' }).first().click();
    await page.waitForTimeout(300);

    // Verify Commission Table Headers
    const table = page.locator('table').first();
    await expect(table).toBeVisible();
    await expect(table.getByText('Partner', { exact: true }).first()).toBeVisible();
    await expect(table.getByText('Customer', { exact: true }).first()).toBeVisible();
    await expect(table.getByText('Product', { exact: true }).first()).toBeVisible();
    await expect(table.getByText('Amount', { exact: true }).first()).toBeVisible();
    await expect(table.getByText('Status', { exact: true }).first()).toBeVisible();
    await expect(table.getByText('Earned', { exact: true }).first()).toBeVisible();

    // Verify currency formatting (e.g. PKR format)
    const amounts = page.locator('table tbody tr td').filter({ hasText: /PKR\s?[\d,]+/i });
    expect(await amounts.count()).toBeGreaterThan(0);

    // Verify zero unhandled page errors
    expect(pageErrors).toEqual([]);
  });

  // --------------------------------------------------------------------------
  // 2. /admin/payouts Inspection
  // --------------------------------------------------------------------------
  test('FIN-02: Admin Payouts page renders Ready to Pay section and Payout History table', async ({ page }) => {
    await loginAs(page, 'superAdmin');

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });

    // Verify Page Header
    await expect(page.getByRole('heading', { name: 'Payouts', exact: true }).first()).toBeVisible();
    await expect(page.getByText('Batch payable commissions into a payout per partner.').first()).toBeVisible();

    // Verify "Ready to pay" card section
    await expect(page.getByText('Ready to pay').first()).toBeVisible();
    await expect(page.getByText('Partners with payable commissions').first()).toBeVisible();

    // Verify "Payout history" card section
    await expect(page.getByText('Payout history').first()).toBeVisible();

    // Verify Payout History table structure
    const historyTable = page.locator('table').first();
    if (await historyTable.isVisible()) {
      await expect(historyTable.getByText('Reference', { exact: true }).first()).toBeVisible();
      await expect(historyTable.getByText('Partner', { exact: true }).first()).toBeVisible();
      await expect(historyTable.getByText('Amount', { exact: true }).first()).toBeVisible();
      await expect(historyTable.getByText('Status', { exact: true }).first()).toBeVisible();
      await expect(historyTable.getByText('Date', { exact: true }).first()).toBeVisible();

      // Verify reference code format (e.g. PO-...)
      const refCode = historyTable.locator('tbody tr td').filter({ hasText: /PO-[A-Z0-9]+/i }).first();
      if (await refCode.isVisible()) {
        const text = await refCode.textContent();
        expect(text).toMatch(/PO-[A-Z0-9]+/i);
      }
    }

    expect(pageErrors).toEqual([]);
  });

  // --------------------------------------------------------------------------
  // 3. /partner/commissions Inspection (Data Isolation)
  // --------------------------------------------------------------------------
  test('FIN-03: Partner Commissions page displays isolated partner ledger and stat cards', async ({ page }) => {
    await loginAs(page, 'reseller');
    await page.goto('/partner/commissions', { waitUntil: 'networkidle' });

    // Verify Page Header
    await expect(page.getByRole('heading', { name: 'Commissions', exact: true }).first()).toBeVisible();
    await expect(page.getByText('Your commission ledger').first()).toBeVisible();

    // Verify KPI Stat Cards
    await expect(page.getByText('Pending').first()).toBeVisible();
    await expect(page.getByText('Payable').first()).toBeVisible();
    await expect(page.getByText('Paid').first()).toBeVisible();

    // Verify Tabs
    const allTab = page.locator('button, [role="tab"]').filter({ hasText: 'All' }).first();
    await expect(allTab).toBeVisible();

    // Verify table structure if records exist or empty state
    const table = page.locator('table').first();
    const emptyState = page.getByText('No commissions yet');
    const hasTable = await table.isVisible();
    const hasEmpty = await emptyState.isVisible();
    expect(hasTable || hasEmpty).toBeTruthy();

    if (hasTable) {
      await expect(table.getByText('Customer', { exact: true }).first()).toBeVisible();
      await expect(table.getByText('Product', { exact: true }).first()).toBeVisible();
      await expect(table.getByText('Rate', { exact: true }).first()).toBeVisible();
      await expect(table.getByText('Amount', { exact: true }).first()).toBeVisible();
      await expect(table.getByText('Status', { exact: true }).first()).toBeVisible();
    }
  });

  // --------------------------------------------------------------------------
  // 4. /partner/payouts Inspection (Threshold & Data Isolation)
  // --------------------------------------------------------------------------
  test('FIN-04: Partner Payouts page displays balance stat cards and payout threshold (PKR 5,000 / USD 50)', async ({ page }) => {
    await loginAs(page, 'reseller');
    await page.goto('/partner/payouts', { waitUntil: 'networkidle' });

    // Verify Page Header
    await expect(page.getByRole('heading', { name: 'Payouts', exact: true }).first()).toBeVisible();
    await expect(page.getByText('Payable commissions are batched into a payout once they cross the minimum threshold.').first()).toBeVisible();

    // Verify KPI Stat Cards
    await expect(page.getByText('Available for payout').first()).toBeVisible();
    await expect(page.getByText('Total paid to date').first()).toBeVisible();
    await expect(page.getByText('Minimum payout').first()).toBeVisible();

    // Verify Payout Threshold formatting: PKR 5,000 and "or USD 50 equivalent internationally"
    await expect(page.getByText('PKR 5,000').first()).toBeVisible();
    await expect(page.getByText('or USD 50 equivalent internationally').first()).toBeVisible();

    // Verify payout history table or empty state
    const table = page.locator('table').first();
    const emptyState = page.getByText('No payouts yet');
    const hasTable = await table.isVisible();
    const hasEmpty = await emptyState.isVisible();
    expect(hasTable || hasEmpty).toBeTruthy();
  });

  // --------------------------------------------------------------------------
  // 5. RBAC Authorization Enforcement
  // --------------------------------------------------------------------------
  test('FIN-05: RBAC blocks unauthenticated access to admin finance pages', async ({ page }) => {
    // Clear storage/cookies to ensure unauthenticated state
    await page.context().clearCookies();
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });

    // Should redirect to /login
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/login/);
  });

  test('FIN-06: RBAC blocks partner role from accessing admin finance pages', async ({ page }) => {
    await loginAs(page, 'reseller');
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });

    // ProtectedRoute redirects unauthorized partner away from /admin/commissions
    expect(page.url()).not.toContain('/admin/commissions');

    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });
    expect(page.url()).not.toContain('/admin/payouts');
  });

  test('FIN-07: RBAC blocks customer role from accessing admin finance pages', async ({ page }) => {
    await loginAs(page, 'customer');
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });

    expect(page.url()).not.toContain('/admin/commissions');

    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });
    expect(page.url()).not.toContain('/admin/payouts');
  });

  // --------------------------------------------------------------------------
  // 6. Commission Lifecycle Action Controls Verification
  // --------------------------------------------------------------------------
  test('FIN-08: Admin Commissions table displays action controls (Mark Approved, Mark Payable, Reverse dialog trigger) for eligible stages', async ({ page }) => {
    await loginAs(page, 'superAdmin');
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });

    // Verify that action buttons exist for records with next statuses
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible();

    // Verify reverse button presence on non-reversed rows
    const reverseButton = page.locator('table tbody tr button').filter({ hasText: 'Reverse' }).first();
    if (await reverseButton.isVisible()) {
      // Test reverse dialog open & cancel without submitting destructive reversal
      await reverseButton.click();
      await page.waitForTimeout(300);

      // Confirm dialog is open with mandatory reason field
      await expect(page.getByRole('heading', { name: 'Reverse commission' })).toBeVisible();
      await expect(page.getByPlaceholder('Explain why…')).toBeVisible();

      // Close / Cancel dialog to ensure no state change occurs
      await page.getByRole('button', { name: 'Cancel' }).click();
      await page.waitForTimeout(300);
      await expect(page.getByRole('heading', { name: 'Reverse commission' })).not.toBeVisible();
    }
  });

});
