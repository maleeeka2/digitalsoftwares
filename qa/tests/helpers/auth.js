// Reusable authentication helper for Playwright QA suite
// Reads credentials from process.env with fallback to standard demo accounts
require('dotenv').config();

const ACCOUNTS = {
  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || 'superadmin@digitalsofts.com',
    password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
    role: 'super_admin',
    dashboardUrl: '/admin/dashboard'
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@digitalsofts.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    role: 'admin',
    dashboardUrl: '/admin/dashboard'
  },
  reseller: {
    email: (process.env.PARTNER_EMAIL && !process.env.PARTNER_EMAIL.includes('PUT_THE')) 
      ? process.env.PARTNER_EMAIL 
      : 'partner@digitalsofts.com',
    password: (process.env.PARTNER_PASSWORD && !process.env.PARTNER_PASSWORD.includes('PUT_THE')) 
      ? process.env.PARTNER_PASSWORD 
      : 'Partner@123',
    role: 'partner',
    tier: 'reseller',
    dashboardUrl: '/partner/dashboard'
  },
  certified: {
    email: process.env.CERTIFIED_PARTNER_EMAIL || 'certified.partner@digitalsofts.com',
    password: process.env.CERTIFIED_PARTNER_PASSWORD || 'Partner@123',
    role: 'partner',
    tier: 'certified',
    dashboardUrl: '/partner/dashboard'
  },
  affiliate: {
    email: process.env.AFFILIATE_EMAIL || 'affiliate@digitalsofts.com',
    password: process.env.AFFILIATE_PASSWORD || 'Affiliate@123',
    role: 'partner',
    tier: 'affiliate',
    dashboardUrl: '/partner/dashboard'
  },
  customer: {
    email: process.env.CUSTOMER_EMAIL || 'customer@digitalsofts.com',
    password: process.env.CUSTOMER_PASSWORD || 'Customer@123',
    role: 'customer',
    dashboardUrl: '/customer/dashboard'
  }
};

/**
 * Perform a clean login for a specified role account
 * @param {import('@playwright/test').Page} page
 * @param {keyof typeof ACCOUNTS} accountKey
 */
async function loginAs(page, accountKey) {
  const acc = ACCOUNTS[accountKey];
  if (!acc) throw new Error(`Unknown account key: ${accountKey}`);

  // Navigate to login page
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // If already logged in to the correct dashboard, return
  if (page.url().includes(acc.dashboardUrl)) {
    return;
  }

  // If already logged in to a different account, clear storage/cookies and reload /login
  const emailInput = page.locator('input[type="email"]');
  const isInputVisible = await emailInput.isVisible();

  if (!isInputVisible) {
    // We are on another dashboard due to session redirect
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.context().clearCookies();
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
  }

  await page.waitForSelector('input[type="email"]', { timeout: 10000 });
  await page.fill('input[type="email"]', acc.email);
  await page.fill('input[type="password"]', acc.password);
  await page.click('button[type="submit"]');

  // Wait for destination URL
  await page.waitForURL(`**${acc.dashboardUrl}*`, { timeout: 15000 });
}

/**
 * Safely logout
 * @param {import('@playwright/test').Page} page
 */
async function logout(page) {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.context().clearCookies();
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
}

module.exports = {
  ACCOUNTS,
  loginAs,
  logout,
};
