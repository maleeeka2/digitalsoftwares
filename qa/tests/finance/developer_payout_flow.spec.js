const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Developer Finance & Payout Flow Verification', () => {

  test('DEV-FIN-01: Partner Payouts view, threshold verification, and route alias inspection', async ({ page }) => {
    console.log('\n--- Step 1: Partner Authentication ---');
    await loginAs(page, 'reseller');
    console.log(`[Partner Auth] Logged in as Reseller Partner. Current URL: ${page.url()}`);

    // Inspect developer's requested route: /wallet
    console.log('\n--- Step 2: Route Probe: /wallet ---');
    await page.goto('/wallet', { waitUntil: 'networkidle' });
    const isWallet404 = await page.getByRole('heading', { name: /404|Page not found/i }).isVisible();
    console.log(`[Route Probe] /wallet loaded. Is 404 / Not Found: ${isWallet404}`);
    expect(isWallet404).toBeTruthy();

    // Navigate to actual implemented Partner Payouts route: /partner/payouts
    console.log('\n--- Step 3: Implemented Route: /partner/payouts ---');
    await page.goto('/partner/payouts', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Payouts', exact: true }).first()).toBeVisible();

    // Verify Configured Minimum Withdrawal / Payout Amount
    console.log('\n--- Step 4: Verify Minimum Payout Threshold ---');
    const minPayoutCard = page.locator('div').filter({ hasText: /Minimum payout/i }).first();
    await expect(minPayoutCard).toBeVisible();
    await expect(page.getByText('PKR 5,000').first()).toBeVisible();
    await expect(page.getByText('or USD 50 equivalent internationally').first()).toBeVisible();
    console.log('[Threshold Verified] Minimum Payout: PKR 5,000 (or USD 50 equivalent internationally).');

    // Verify Balance and Payout History
    const availableBalanceText = await page.locator('div').filter({ hasText: /Available for payout/i }).locator('p, span').last().textContent();
    console.log(`[Balance Inspection] Available for payout: ${availableBalanceText}`);

    const historyTable = page.locator('table').first();
    if (await historyTable.isVisible()) {
      const rowCount = await historyTable.locator('tbody tr').count();
      console.log(`[Payout History] Found ${rowCount} historical payout disbursement record(s).`);
      const firstRef = await historyTable.locator('tbody tr td').first().textContent();
      const firstStatus = await historyTable.locator('tbody tr td').nth(3).textContent();
      console.log(`[Payout Record] Reference: ${firstRef}, Status: ${firstStatus}`);
    } else {
      console.log('[Payout History] No historical payouts recorded for this partner account.');
    }
  });

  test('DEV-FIN-02: Admin Payouts & Commission Workflow Verification', async ({ page }) => {
    console.log('\n--- Step 5: Admin / Finance Authentication ---');
    await loginAs(page, 'superAdmin');
    console.log(`[Admin Auth] Logged in as Super Admin. Current URL: ${page.url()}`);

    // Inspect developer's requested route: /super-admin/withdrawals
    console.log('\n--- Step 6: Route Probe: /super-admin/withdrawals ---');
    await page.goto('/super-admin/withdrawals', { waitUntil: 'networkidle' });
    const isSuperAdmin404 = await page.getByRole('heading', { name: /404|Page not found/i }).isVisible();
    console.log(`[Route Probe] /super-admin/withdrawals loaded. Is 404 / Not Found: ${isSuperAdmin404}`);
    expect(isSuperAdmin404).toBeTruthy();

    // Navigate to actual implemented Admin Payouts route: /admin/payouts
    console.log('\n--- Step 7: Implemented Route: /admin/payouts ---');
    await page.goto('/admin/payouts', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Payouts', exact: true }).first()).toBeVisible();

    // Verify Ready to Pay section
    await expect(page.getByText('Ready to pay').first()).toBeVisible();
    const readyToPayCount = await page.locator('button').filter({ hasText: /Process payout/i }).count();
    console.log(`[Ready to Pay] Found ${readyToPayCount} partner batch(es) available for payout processing.`);

    // Verify Payout History Table
    await expect(page.getByText('Payout history').first()).toBeVisible();
    const adminHistoryTable = page.locator('table').first();
    if (await adminHistoryTable.isVisible()) {
      const historyRows = await adminHistoryTable.locator('tbody tr').count();
      console.log(`[Admin Payout History] Found ${historyRows} payout disbursement record(s).`);
    }

    // Navigate to Admin Commissions to inspect lifecycle transitions (Pending -> Approved -> Payable)
    console.log('\n--- Step 8: Admin Commission Lifecycle: /admin/commissions ---');
    await page.goto('/admin/commissions', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Commissions', exact: true }).first()).toBeVisible();

    // Check status tabs
    for (const tab of ['All', 'Pending', 'Approved', 'Payable', 'Paid', 'Reversed']) {
      const tabEl = page.locator('button, [role="tab"]').filter({ hasText: tab }).first();
      await expect(tabEl).toBeVisible();
    }

    // Verify Reversal / Reject workflow trigger in non-destructive mode
    console.log('\n--- Step 9: Verify Reversal / Reject Safety Dialog ---');
    const reverseBtn = page.locator('table tbody tr button').filter({ hasText: 'Reverse' }).first();
    if (await reverseBtn.isVisible()) {
      await reverseBtn.click();
      await page.waitForTimeout(300);

      // Verify Reverse dialog UI
      await expect(page.getByRole('heading', { name: 'Reverse commission' })).toBeVisible();
      const reasonInput = page.getByPlaceholder('Explain why…');
      await expect(reasonInput).toBeVisible();

      // Verify submit button is disabled without mandatory reason
      const submitBtn = page.getByRole('button', { name: 'Reverse commission' });
      await expect(submitBtn).toBeDisabled();
      console.log('[Safety Enforced] Reversal submit button is disabled until reason is entered.');

      // Safely close dialog without mutating live data
      await page.getByRole('button', { name: 'Cancel' }).click();
      await page.waitForTimeout(300);
      await expect(page.getByRole('heading', { name: 'Reverse commission' })).not.toBeVisible();
      console.log('[Safe Execution] Reversal dialog cancelled without mutating database records.');
    }
  });

});
