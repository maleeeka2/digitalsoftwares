const { test, expect } = require('@playwright/test');
const { loginAs } = require('../helpers/auth.js');

test.describe('Reporting Functionality QA Suite (Live Production Verification)', () => {

  // --------------------------------------------------------------------------
  // 1. ADMIN REPORTS PAGE (/admin/reports)
  // --------------------------------------------------------------------------

  test('TC-REP-01: Admin Reports page loads correctly with headers, KPI StatCards, and charts', async ({ page }) => {
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText}`);
    });

    await loginAs(page, 'superAdmin');
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });

    // Page Header & Subtitle
    await expect(page.getByRole('heading', { name: /^Reports$/i }).first()).toBeVisible();
    await expect(page.getByText(/Revenue by partner and vertical/i).first()).toBeVisible();

    // StatCards
    const revPerPartnerCard = page.locator('div').filter({ hasText: /Revenue per Active Partner/i }).first();
    const activePartnersCard = page.locator('div').filter({ hasText: /Active Partners/i }).first();
    const totalRevCard = page.locator('div').filter({ hasText: /Total Commission Revenue/i }).first();

    await expect(revPerPartnerCard).toBeVisible();
    await expect(activePartnersCard).toBeVisible();
    await expect(totalRevCard).toBeVisible();

    // Top Partners Leaderboard Card
    const topPartnersHeading = page.getByRole('heading', { name: /Top partners/i }).first();
    await expect(topPartnersHeading).toBeVisible();

    // Revenue by Vertical Chart Card
    const verticalHeading = page.getByRole('heading', { name: /Revenue by vertical/i }).first();
    await expect(verticalHeading).toBeVisible();

    console.log(`[QA REPORTING] TC-REP-01 Console Errors: ${consoleErrors.length}`);
    console.log(`[QA REPORTING] TC-REP-01 Failed Requests: ${failedRequests.length}`);
    expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    expect(failedRequests).toHaveLength(0);
  });

  test('TC-REP-02: Admin Reports figures are non-empty and mathematically consistent', async ({ page }) => {
    await loginAs(page, 'superAdmin');
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });

    // Extract text from cards
    const mainText = await page.locator('main').innerText();
    console.log('[QA REPORTING] Admin Reports Main Content:\n', mainText);

    // Extract StatCard values
    const totalRevMatch = mainText.match(/TOTAL COMMISSION REVENUE\s*\n\s*PKR\s*([0-9,]+)/i);
    const activePartnersMatch = mainText.match(/ACTIVE PARTNERS\s*\n\s*([0-9]+)/i);
    const revPerActiveMatch = mainText.match(/REVENUE PER ACTIVE PARTNER\s*\n\s*PKR\s*([0-9,]+)/i);

    expect(totalRevMatch, 'Total Commission Revenue should be present and formatted as PKR').toBeTruthy();
    expect(activePartnersMatch, 'Active Partners count should be present').toBeTruthy();
    expect(revPerActiveMatch, 'Revenue per active partner should be present').toBeTruthy();

    const totalRevenue = parseInt(totalRevMatch[1].replace(/,/g, ''), 10);
    const activePartners = parseInt(activePartnersMatch[1], 10);
    const revPerActive = parseInt(revPerActiveMatch[1].replace(/,/g, ''), 10);

    console.log(`[QA REPORTING] Extracted Total Revenue: PKR ${totalRevenue}`);
    console.log(`[QA REPORTING] Extracted Active Partners: ${activePartners}`);
    console.log(`[QA REPORTING] Extracted Revenue per Active Partner: PKR ${revPerActive}`);

    expect(totalRevenue).toBeGreaterThan(0);
    expect(activePartners).toBeGreaterThan(0);

    // Check mathematical consistency: Total Revenue / Active Partners ≈ Revenue per Active Partner
    const calculatedPerPartner = Math.round(totalRevenue / activePartners);
    const diff = Math.abs(calculatedPerPartner - revPerActive);
    console.log(`[QA REPORTING] Math Check: Total (${totalRevenue}) / Active (${activePartners}) = ${calculatedPerPartner} vs Displayed (${revPerActive}), diff: ${diff}`);
    expect(diff).toBeLessThanOrEqual(2); // allow small rounding diff

    // Check leaderboard rows
    const leaderboardRows = page.locator('main div.rounded-xl.border.border-line');
    const count = await leaderboardRows.count();
    console.log(`[QA REPORTING] Leaderboard row count: ${count}`);
    expect(count).toBeGreaterThan(0);

    // Check that known active partners appear
    const leaderboardText = await page.locator('main').innerText();
    const hasKnownPartner = /Sana Khan|Omar Farooq|Hina Malik/i.test(leaderboardText);
    expect(hasKnownPartner, 'Leaderboard should list verified active partners').toBe(true);
  });

  // --------------------------------------------------------------------------
  // 2. ADMIN DASHBOARD REPORTING & FILTERS (/admin/dashboard)
  // --------------------------------------------------------------------------

  test('TC-REP-03: Admin Dashboard renders comprehensive KPI reports and interactive filters', async ({ page }) => {
    await loginAs(page, 'superAdmin');
    await page.goto('/admin/dashboard', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: /Admin Dashboard/i }).first()).toBeVisible();

    // Check Filter dropdowns
    const selects = page.locator('select');
    const selectCount = await selects.count();
    expect(selectCount).toBeGreaterThanOrEqual(2);

    // Select Period Filter: "This month", "This quarter", "This year", "All time"
    const periodSelect = selects.nth(0);
    await periodSelect.selectOption({ value: 'month' });
    await page.waitForTimeout(500);

    await periodSelect.selectOption({ value: 'all' });
    await page.waitForTimeout(500);

    // Select Tier Filter
    const tierSelect = selects.nth(1);
    const tierOptions = await tierSelect.locator('option').allInnerTexts();
    if (tierOptions.length > 1) {
      await tierSelect.selectOption({ index: 1 });
      await page.waitForTimeout(500);
      await tierSelect.selectOption({ value: 'all' });
      await page.waitForTimeout(500);
    }

    // Verify presence of core KPI sections
    await expect(page.getByRole('heading', { name: /Partner KPIs/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Revenue KPIs/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Commission KPIs/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Sales KPIs/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Customer KPIs/i }).first()).toBeVisible();

    // Verify Recharts Tier Distribution container is rendered
    const pieChartContainer = page.locator('.recharts-responsive-container').first();
    await expect(pieChartContainer).toBeVisible();
  });

  // --------------------------------------------------------------------------
  // 3. PARTNER PERFORMANCE REPORTING (/partner/performance)
  // --------------------------------------------------------------------------

  test('TC-REP-04: Partner Performance page renders funnel, activation, and churn metrics', async ({ page }) => {
    await loginAs(page, 'reseller');
    await page.goto('/partner/performance', { waitUntil: 'networkidle' });

    // Page Header
    await expect(page.getByRole('heading', { name: /^Performance$/i }).first()).toBeVisible();
    await expect(page.getByText(/Your funnel, activation and retention metrics/i).first()).toBeVisible();

    // StatCards
    await expect(page.getByText(/Total Leads/i).first()).toBeVisible();
    await expect(page.getByText(/Days Since First Lead/i).first()).toBeVisible();
    await expect(page.getByText(/Customer Churn/i).first()).toBeVisible();

    // Lead Funnel Chart Card
    await expect(page.getByRole('heading', { name: /Lead funnel/i }).first()).toBeVisible();
    const funnelChart = page.locator('.recharts-responsive-container').first();
    await expect(funnelChart).toBeVisible();

    const perfText = await page.locator('main').innerText();
    console.log('[QA REPORTING] Partner Performance Content:\n', perfText);
  });

  // --------------------------------------------------------------------------
  // 4. RBAC & SECURITY ISOLATION FOR REPORTING ROUTES
  // --------------------------------------------------------------------------

  test('TC-REP-05: Unauthenticated access to /admin/reports is blocked and redirected to /login', async ({ page }) => {
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/.*\/login.*/);
  });

  test('TC-REP-06: Partner role cannot access /admin/reports (bounced to /partner/dashboard)', async ({ page }) => {
    await loginAs(page, 'reseller');
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    expect(page.url()).not.toContain('/admin/reports');
    expect(page.url()).toContain('/partner/dashboard');
  });

  test('TC-REP-07: Customer role cannot access /admin/reports or /partner/performance', async ({ page }) => {
    await loginAs(page, 'customer');

    // Attempt /admin/reports
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('/admin/reports');
    expect(page.url()).toContain('/customer/dashboard');

    // Attempt /partner/performance
    await page.goto('/partner/performance', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('/partner/performance');
    expect(page.url()).toContain('/customer/dashboard');
  });

  test('TC-REP-08: Unauthenticated access to /partner/performance is blocked and redirected to /login', async ({ page }) => {
    await page.goto('/partner/performance', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/.*\/login.*/);
  });

  // --------------------------------------------------------------------------
  // 5. FUNCTIONAL BOUNDARY & GAP CHECKS (EXPORT / DATE RANGE FILTERS)
  // --------------------------------------------------------------------------

  test('TC-REP-09: Functional gap check for Export / CSV download and date range filters on /admin/reports', async ({ page }) => {
    await loginAs(page, 'superAdmin');
    await page.goto('/admin/reports', { waitUntil: 'networkidle' });

    // Check if Export / Download button exists on /admin/reports
    const exportBtn = page.locator('button, a').filter({ hasText: /export|download|csv|pdf/i });
    const hasExportBtn = (await exportBtn.count()) > 0;
    console.log(`[QA REPORTING GAP CHECK] Export/CSV button present on /admin/reports: ${hasExportBtn ? 'YES' : 'NO'}`);

    // Check if Date Range / Period filter exists on /admin/reports
    const dateSelect = page.locator('select, input[type="date"], [role="combobox"]');
    const hasDateFilter = (await dateSelect.count()) > 0;
    console.log(`[QA REPORTING GAP CHECK] Date Range / Filter select present on /admin/reports: ${hasDateFilter ? 'YES' : 'NO'}`);

    // Document as expected implementation findings: /admin/reports currently renders all-time aggregates without export or date picker
    expect(hasExportBtn, 'Documented Feature Boundary: Export CSV is not implemented on /admin/reports').toBe(false);
    expect(hasDateFilter, 'Documented Feature Boundary: Custom Date Range picker is not implemented on /admin/reports (present on /admin/dashboard)').toBe(false);
  });

});
