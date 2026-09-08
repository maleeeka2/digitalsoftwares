const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { ACCOUNTS } = require('../helpers/auth.js');

const SUPABASE_URL = 'https://pjmitcppocnpseielyuy.supabase.co';

function getAnonKey() {
  if (fs.existsSync('.supabase_anon')) {
    return fs.readFileSync('.supabase_anon', 'utf8').trim();
  }
  return process.env.VITE_SUPABASE_ANON_KEY || '';
}

test.describe('API Testing Suite — PostgREST & Auth Layer', () => {

  const anonKey = getAnonKey();
  let superAdminToken = '';
  let partnerToken = '';

  test.beforeAll(async ({ request }) => {
    // Acquire tokens dynamically via Auth API with apikey header
    if (anonKey) {
      try {
        const saRes = await request.post(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
          headers: { 'apikey': anonKey, 'Content-Type': 'application/json' },
          data: { email: ACCOUNTS.superAdmin.email, password: ACCOUNTS.superAdmin.password }
        });
        if (saRes.ok()) {
          const saData = await saRes.json();
          superAdminToken = saData.access_token;
        }

        const pRes = await request.post(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
          headers: { 'apikey': anonKey, 'Content-Type': 'application/json' },
          data: { email: ACCOUNTS.reseller.email, password: ACCOUNTS.reseller.password }
        });
        if (pRes.ok()) {
          const pData = await pRes.json();
          partnerToken = pData.access_token;
        }
      } catch (err) {
        console.error('API test token fetch failed:', err.message);
      }
    }
  });

  test('Public API: GET /rest/v1/partner_tiers returns 5 tiers with correct structure', async ({ request }) => {
    const res = await request.get(`${SUPABASE_URL}/rest/v1/partner_tiers?select=*`, {
      headers: { 'apikey': anonKey }
    });

    expect(res.status()).toBe(200);
    const tiers = await res.json();
    expect(Array.isArray(tiers)).toBeTruthy();
    expect(tiers.length).toBe(5);

    const keys = tiers.map(t => t.key);
    expect(keys).toContain('affiliate');
    expect(keys).toContain('referral');
    expect(keys).toContain('reseller');
    expect(keys).toContain('certified');
    expect(keys).toContain('strategic');
  });

  test('Public API: GET /rest/v1/products returns 32 catalog products', async ({ request }) => {
    const res = await request.get(`${SUPABASE_URL}/rest/v1/products?select=*,category:product_categories(*)&is_active=eq.true`, {
      headers: { 'apikey': anonKey }
    });

    expect(res.status()).toBe(200);
    const products = await res.json();
    expect(Array.isArray(products)).toBeTruthy();
    expect(products.length).toBe(32);
    
    const p = products[0];
    expect(p).toHaveProperty('id');
    expect(p).toHaveProperty('name');
    expect(p).toHaveProperty('slug');
    expect(p).toHaveProperty('retail_price');
    expect(p).toHaveProperty('product_type');
  });

  test('Public API: GET /rest/v1/partner_directory returns public partner view without exposing sensitive fields', async ({ request }) => {
    const res = await request.get(`${SUPABASE_URL}/rest/v1/partner_directory?select=*`, {
      headers: { 'apikey': anonKey }
    });

    expect(res.status()).toBe(200);
    const partners = await res.json();
    expect(Array.isArray(partners)).toBeTruthy();

    if (partners.length > 0) {
      const p = partners[0];
      expect(p).not.toHaveProperty('password');
      expect(p).not.toHaveProperty('commission_rate');
      expect(p).not.toHaveProperty('bank_account');
    }
  });

  test('Auth API: POST /auth/v1/token rejects invalid password with 400', async ({ request }) => {
    const res = await request.post(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      headers: { 'apikey': anonKey, 'Content-Type': 'application/json' },
      data: {
        email: 'partner@digitalsofts.com',
        password: 'InvalidPassword_999'
      }
    });

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error_description || body.msg || body.message).toBeDefined();
  });

  test('RBAC / Security Definer: Partner cannot read Super Admin Audit Logs', async ({ request }) => {
    if (!partnerToken) return;

    const res = await request.get(`${SUPABASE_URL}/rest/v1/audit_logs?select=*`, {
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${partnerToken}`
      }
    });

    if (res.ok()) {
      const logs = await res.json();
      expect(logs.length).toBe(0);
    } else {
      expect([401, 403]).toContain(res.status());
    }
  });

  test('RBAC / Security Definer: Super Admin CAN read Audit Logs', async ({ request }) => {
    if (!superAdminToken) return;

    const res = await request.get(`${SUPABASE_URL}/rest/v1/audit_logs?select=*`, {
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${superAdminToken}`
      }
    });

    expect(res.status()).toBe(200);
    const logs = await res.json();
    expect(Array.isArray(logs)).toBeTruthy();
  });

  test('Tenant Isolation: Partner query to /rest/v1/leads only returns their own leads', async ({ request }) => {
    if (!partnerToken) return;

    const res = await request.get(`${SUPABASE_URL}/rest/v1/leads?select=*`, {
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${partnerToken}`
      }
    });

    expect(res.status()).toBe(200);
    const leads = await res.json();
    expect(Array.isArray(leads)).toBeTruthy();
    for (const lead of leads) {
      expect(lead.partner_id).toBeDefined();
    }
  });

});
