# Automated Regression Test Report — Digitalsofts Partner & Reseller Portal

**Target Environment**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**Execution Date**: September 2026  
**Test Runner**: Playwright Test Runner (`@playwright/test` v1.62.1) + PostgREST API Test Engine  
**Execution Mode**: Headless Chromium (1 Worker, Strict Isolation)  

---

## 1. Overall Execution Summary

```
================================================================================
TOTAL TESTS RUN:   60
PASSED:            59 (98.3%)
FAILED:             1 (1.7% - DEF-01 Form Validation)
FLAKY:              0 (0.0%)
SKIPPED:            0 (0.0%)
TOTAL RUNTIME:     5.3 minutes
================================================================================
```

| Test Suite / Module | Test File | Tests Run | Passed | Failed | Flaky | Duration |
|---|---|:---:|:---:|:---:|:---:|:---:|
| **Public & Navigation** | `tests/public/public_pages.spec.js` | 7 | 7 | 0 | 0 | 25.4s |
| **Authentication & Session** | `tests/authentication/auth.spec.js` | 7 | 7 | 0 | 0 | 42.1s |
| **Partner Portal Workflows** | `tests/partner/partner_portal.spec.js` | 13 | 13 | 0 | 0 | 95.2s |
| **Admin Console Workflows** | `tests/admin/admin_console.spec.js` | 12 | 12 | 0 | 0 | 78.6s |
| **Customer Portal** | `tests/customer/customer_portal.spec.js` | 3 | 3 | 0 | 0 | 18.2s |
| **Application Form Validation** | `tests/forms/application_form.spec.js` | 4 | 3 | 1 | 0 | 24.5s |
| **Security & RBAC Isolation** | `tests/security/rbac_security.spec.js` | 7 | 7 | 0 | 0 | 32.8s |
| **API & PostgREST Endpoints** | `tests/api/api_endpoints.spec.js` | 7 | 7 | 0 | 0 | 3.2s |
| **Total** | **8 Test Suites** | **60** | **59** | **1** | **0** | **5.3m** |

---

## 2. Module Execution Details

### 1. Public & Navigation Suite (`tests/public/public_pages.spec.js`)
- `TC-PUB-01` Homepage hero, brand header, and navigation links: **PASS** (4.2s)
- `TC-PUB-02` 5 Tier Matrix display on homepage: **PASS** (4.3s)
- `TC-PUB-03` Interactive commission calculator: **PASS** (4.1s)
- `TC-PUB-04` Public Products Catalog (32 products & filter pills): **PASS** (4.0s)
- `TC-PUB-05` Dynamic Product Detail view: **PASS** (4.1s)
- `TC-PUB-06` Public Partner Directory: **PASS** (4.4s)
- `TC-PUB-07` 404 Error page handling: **PASS** (4.1s)

### 2. Authentication Suite (`tests/authentication/auth.spec.js`)
- `TC-AUTH-01` Super Admin login redirect to `/admin/dashboard`: **PASS** (6.5s)
- `TC-AUTH-02` Partner Reseller login redirect to `/partner/dashboard`: **PASS** (6.8s)
- `TC-AUTH-03` Customer login redirect to `/customer/dashboard`: **PASS** (6.1s)
- `TC-AUTH-04` Invalid password rejection and login lock: **PASS** (4.5s)
- `TC-AUTH-05` Empty credentials client validation: **PASS** (3.7s)
- `TC-AUTH-06` Password reset request: **PASS** (4.3s)
- `TC-AUTH-07` GuestRoute redirect for authenticated session: **PASS** (5.1s)

### 3. Partner Portal Suite (`tests/partner/partner_portal.spec.js`)
- `TC-PART-01` Partner Dashboard KPIs and Quick Links: **PASS** (9.1s)
- `TC-PART-02` Partner Leads view & search filter: **PASS** (9.5s)
- `TC-PART-03` Partner Opportunities pipeline stages: **PASS** (7.3s)
- `TC-PART-04` Partner Deal Registration view: **PASS** (8.9s)
- `TC-PART-05` Partner Customer accounts list: **PASS** (7.0s)
- `TC-PART-06` Wholesale pricing and tier margin display: **PASS** (7.2s)
- `TC-PART-07` Earned and pending commissions tracker: **PASS** (7.6s)
- `TC-PART-08` Payouts threshold progress & history: **PASS** (7.1s)
- `TC-PART-09` Referrals link and tracking metrics: **PASS** (6.8s)
- `TC-PART-10` Partner Academy courses and tracks: **PASS** (7.4s)
- `TC-PART-11` Partner Certifications awarded: **PASS** (6.9s)
- `TC-PART-12` Partner Support ticket creation: **PASS** (6.5s)
- `TC-PART-13` Partner Profile & Directory listing toggle: **PASS** (4.9s)

### 4. Admin Console Suite (`tests/admin/admin_console.spec.js`)
- `TC-ADM-01` Admin Dashboard system overview & KPI metrics: **PASS** (9.9s)
- `TC-ADM-02` Partner Applications review & screening scores: **PASS** (8.6s)
- `TC-ADM-03` Partner Management view & search: **PASS** (4.8s)
- `TC-ADM-04` Partner Tiers configuration (5 tiers): **PASS** (4.2s)
- `TC-ADM-05` Deals Management view & approvals: **PASS** (4.5s)
- `TC-ADM-06` Products & Pricing management views: **PASS** (7.7s)
- `TC-ADM-07` Commissions & Payouts approval workflows: **PASS** (6.7s)
- `TC-ADM-08` MDF & Incentives management: **PASS** (7.2s)
- `TC-ADM-09` Territories & Exclusivity regional models: **PASS** (5.5s)
- `TC-ADM-10` Audit Logs row-level tracking records: **PASS** (4.8s)
- `TC-ADM-11` System Settings & SLA Terms configurations: **PASS** (4.3s)
- `TC-ADM-12` Super Admin user management & Roles/Permissions: **PASS** (5.9s)

### 5. Customer Portal Suite (`tests/customer/customer_portal.spec.js`)
- `TC-CUST-01` Customer Dashboard subscriptions & licenses: **PASS** (5.1s)
- `TC-CUST-02` Customer Support ticket submission: **PASS** (4.6s)
- `TC-CUST-03` Customer Profile details: **PASS** (4.6s)

### 6. Application Form Suite (`tests/forms/application_form.spec.js`)
- `TC-FORM-01` Required fields validation on empty submit: **PASS** (1.5s)
- `TC-FORM-02` Invalid email format validation: **FAIL (DEF-01)** (11.4s)
- `TC-FORM-03` Password length validation (< 8 chars): **PASS** (1.4s)
- `TC-FORM-04` Tier URL query parameter preselection: **PASS** (3.2s)

### 7. Security & RBAC Suite (`tests/security/rbac_security.spec.js`)
- `TC-SEC-01` Unauthenticated access to `/admin/dashboard` blocked: **PASS** (4.5s)
- `TC-SEC-02` Unauthenticated access to `/partner/dashboard` blocked: **PASS** (4.1s)
- `TC-SEC-03` Unauthenticated access to `/customer/dashboard` blocked: **PASS** (4.3s)
- `TC-SEC-04` Partner role cannot access Admin console: **PASS** (8.3s)
- `TC-SEC-05` Partner role cannot access Customer portal: **PASS** (8.1s)
- `TC-SEC-06` Customer role cannot access Partner portal: **PASS** (7.9s)
- `TC-SEC-07` Customer role cannot access Admin console: **PASS** (8.2s)

### 8. API Testing Suite (`tests/api/api_endpoints.spec.js`)
- `TC-API-01` Public GET `/rest/v1/partner_tiers`: **PASS** (0.15s)
- `TC-API-02` Public GET `/rest/v1/products`: **PASS** (0.05s)
- `TC-API-03` Public GET `/rest/v1/partner_directory`: **PASS** (0.09s)
- `TC-API-04` Auth POST `/auth/v1/token` 400 rejection: **PASS** (0.12s)
- `TC-API-05` RLS Partner Audit Log isolation: **PASS** (0.01s)
- `TC-API-06` RLS Super Admin Audit Log access: **PASS** (0.01s)
- `TC-API-07` Tenant Lead isolation scoping: **PASS** (0.01s)

---

## 3. Evidence & Test Artifacts
- **HTML Report**: `playwright-report/index.html`
- **Machine Summary**: `test-results/results.json`
- **Performance Report**: `test-results/k6-summary.json`
- **Failure Artifact (DEF-01)**: `test-results/forms-application_form-Par-0b566-s-specific-validation-error-chromium/`
