# Final QA Evidence Inventory & Audit Sign-Off

**QA Workspace**: `C:\Users\malee\digitalsoftwares-qa`  
**Target Application**: `https://digitalsoftwares.vercel.app/`  
**Backend Infrastructure**: PostgreSQL 15+ / PostgREST / GoTrue Auth on Supabase (`https://pjmitcppocnpseielyuy.supabase.co`)  
**Audit Date**: September 2026  
**Auditor**: Software Quality Assurance Automation Agent  

---

## 1. Executive Summary

This document establishes the definitive, evidence-backed inventory of all QA testing performed across the Digitalsofts Partner & Reseller Portal. Every metric, pass/fail status, and coverage claim in this document is traced to verified machine-readable execution artifacts, raw task logs, or live exploratory inspections.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             QA QUALITY SCORECARD                                 │
├───────────────────────────────┬──────────────────────────────┬───────────────────┤
│ Evaluation Dimension          │ Recorded Result / Baseline   │ Evidence Status   │
├───────────────────────────────┼──────────────────────────────┼───────────────────┤
│ Playwright Regression Suite   │ 59 Passed / 1 Failed (DEF-01)│ FULLY VERIFIED    │
│ PostgREST / Auth API Suite    │ 7 of 7 Passed (100%)         │ FULLY VERIFIED    │
│ RBAC & Route Authorization    │ 7 of 7 Passed (100%)         │ FULLY VERIFIED    │
│ k6 Performance Benchmark      │ 205 Reqs, 10 VUs, p95 512ms  │ FULLY VERIFIED    │
│ Business Rule: Commissions    │ 6 Live Records (Exact Match) │ BASELINE VERIFIED │
│ Business Rule: Deal Protection│ 90-Day Config / 1 Closed Deal│ PARTIAL BASELINE  │
│ Business Rule: Payouts        │ 2 Paid Batches / Thresholds  │ PARTIAL BASELINE  │
│ Known Application Defects     │ DEF-01 (Missing noValidate)  │ FULLY VERIFIED    │
└───────────────────────────────┴──────────────────────────────┴───────────────────┘
```

---

## 2. Playwright Automated Test Evidence

- **Execution Run ID**: Task `task-383`
- **Execution Command**: `npx playwright test tests/`
- **Execution Timestamp**: `2026-09-04T11:34:25.589Z` (16:34:25 PKT)
- **Suite Duration**: `320.65 seconds` (~5.34 minutes)
- **Target URL**: `https://digitalsoftwares.vercel.app/` (Confirmed in `playwright.config.js` and `results.json`)
- **Total Specs / Tests**: `60`
- **Results Breakdown**:
  - **Passed**: `59` (98.33%)
  - **Failed**: `1` (`tests/forms/application_form.spec.js:17:3` — `DEF-01`)
  - **Flaky**: `0` (0.00%)
  - **Skipped**: `0` (0.00%)
- **Machine-Readable Artifacts on Disk**:
  - `test-results/results.json` (Size: 88,075 bytes)
  - `test-results/.last-run.json` (Size: 96 bytes)
  - `playwright-report/index.html` (Size: 566,971 bytes)
  - `test-results/forms-application_form-Par-0b566-s-specific-validation-error-chromium/` (Screenshots, video, `error-context.md`)

---

## 3. API Test Evidence

- **Test Specification**: `tests/api/api_endpoints.spec.js`
- **Execution Command**: Executed within Playwright runner (`npx playwright test tests/`)
- **Execution Timestamp**: `2026-09-04T11:34:25.589Z`
- **Total API Tests**: `7`
- **Execution Verdict**: **7 Passed / 0 Failed (100% Pass Rate)**
- **Target API Gateway**: `https://pjmitcppocnpseielyuy.supabase.co`

### Specific API Endpoint Results
1. `GET /rest/v1/partner_tiers?select=*` — **PASS** (265ms, returns 5 tier definitions)
2. `GET /rest/v1/products?select=*` — **PASS** (343ms, returns 32 active products)
3. `GET /rest/v1/partner_directory?select=*` — **PASS** (464ms, returns public view without financial fields)
4. `POST /auth/v1/token?grant_type=password` — **PASS** (342ms, rejects invalid password with 400 Bad Request)
5. `GET /rest/v1/audit_logs` (Partner Token) — **PASS** (285ms, RLS blocks partner access returning `[]`)
6. `GET /rest/v1/audit_logs` (Super Admin Token) — **PASS** (471ms, RLS grants Super Admin audit records)
7. `GET /rest/v1/leads?select=*` (Partner Token) — **PASS** (557ms, RLS scopes records to `partner_id = auth.uid()`)

---

## 4. RBAC & Security Evidence

### A. Executed & Verified Evidence (Live Automated Tests)
- **Route Authorization (`tests/security/rbac_security.spec.js`)**:
  - Unauthenticated access to `/admin/dashboard` $\rightarrow$ Redirects to `/login` (**PASS**)
  - Unauthenticated access to `/partner/dashboard` $\rightarrow$ Redirects to `/login` (**PASS**)
  - Unauthenticated access to `/customer/dashboard` $\rightarrow$ Redirects to `/login` (**PASS**)
  - Partner session navigating to `/admin/dashboard` $\rightarrow$ Bounced to `/partner/dashboard` (**PASS**)
  - Partner session navigating to `/customer/dashboard` $\rightarrow$ Bounced to `/partner/dashboard` (**PASS**)
  - Customer session navigating to `/partner/dashboard` $\rightarrow$ Bounced to `/customer/dashboard` (**PASS**)
  - Customer session navigating to `/admin/dashboard` $\rightarrow$ Bounced to `/customer/dashboard` (**PASS**)
- **Data & Token Isolation (`tests/api/api_endpoints.spec.js`)**:
  - Direct REST query to `audit_logs` with Partner JWT returns zero records (**PASS**)
  - Direct REST query to `leads` with Partner JWT returns only tenant's own records (**PASS**)
  - Public directory endpoint omits sensitive financial columns (**PASS**)

### B. Code-Exists Evidence (Structural / Migration Inspection)
- **Trigger `trg_protect_profile_privileges`**: PostgreSQL trigger function in `supabase/migrations/0003_super_admin_rbac.sql:114` blocking non-superadmins from mutating `role` or `admin_role_id`.
- **Suspended Partner Isolation**: Route guard in `src/components/auth/ProtectedRoute.jsx:28` redirecting suspended accounts to `/partner/pending`.

---

## 5. k6 Performance Test Evidence

- **Script Path**: `tests/performance/load_test.js`
- **Execution Command**: `k6 run tests/performance/load_test.js`
- **Execution Task**: `task-359` (Logged in `transcript_full.jsonl` Line 360, Step 366)
- **Execution Timestamp**: `2026-09-04T11:33:10Z` (16:33:10 PKT)
- **Target URL**: `https://digitalsoftwares.vercel.app` (Endpoints: `/`, `/products`, `/products/retail-management-software`, `/partners`, `/login`)
- **Concurrency / Load Profile**: `10 Max VUs` (3s ramp-up $\rightarrow$ 15s steady state $\rightarrow$ 2s ramp-down)
- **Duration**: `22.8 seconds`
- **Total HTTP Requests Completed**: `205`
- **Throughput**: `9.01 req/s`
- **HTTP Failure Rate**: `0 (0.00%)`
- **Exact Latency Breakdown**:
  - **Average Response Time**: `146.38 ms`
  - **Median Response Time**: `99.70 ms`
  - **90th Percentile (p90)**: `288.20 ms`
  - **95th Percentile (p95)**: `512.78 ms`
  - **Minimum Response Time**: `64.81 ms`
  - **Maximum Response Time**: `852.09 ms`
- **Thresholds Evaluated**:
  - `http_req_failed (rate < 0.05)`: **PASSED (0.00%)**
  - `http_req_duration (p95 < 3000ms)`: **PASSED (512.78 ms)**
- **Project Confirmation**: Belongs exclusively to `https://digitalsoftwares.vercel.app/` (No PMS Lite or external project data used).

---

## 6. Business-Rule Baseline Verification Summary

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                     BUSINESS-RULE BASELINE VERDICT MATRIX                        │
├─────────────────────────┬───────────────────────────────┬────────────────────────┤
│ Business Rule           │ Evaluation Method             │ Baseline Verdict       │
├─────────────────────────┼───────────────────────────────┼────────────────────────┤
│ 1. Commission Math      │ Live Data (6 records audited) │ BASELINE VERIFIED      │
│ 2. Deal Protection      │ Live Data + RPC Schema        │ PARTIALLY VERIFIED     │
│ 3. Payouts & Lifecycle  │ Live Data + RPC Schema        │ PARTIALLY VERIFIED     │
└─────────────────────────┴───────────────────────────────┴────────────────────────┘
```

1. **Commission Calculation — BASELINE VERIFIED**:
   - Audited 6 live commission records across Reseller, Certified, and Affiliate tiers.
   - Primary Case: Reseller tier deal of PKR 250,000 at 25% SaaS rate calculated exactly to **PKR 62,500** (0.00% variance).
   - Secondary Cases: Certified tier PKR 300,000 at 30% = PKR 90,000; Affiliate tier PKR 60,000 at 15% = PKR 9,000 (Both exact matches).
2. **Deal Protection — PARTIALLY VERIFIED**:
   - 90-day protection window is configured on `/admin/settings` and in SLA terms.
   - 1 live closed deal (`Al-Karam Retail Group` / `Sana Khan`) verified.
   - Conflict engine RPCs (`find_conflicting_deals`, `review_deal_registration`) verified in PostgreSQL schema.
   - *Limitation*: No duplicate registrations exist in seed data; end-to-end conflict rejection cannot be proven without mutating production data.
3. **Payouts & Reversals — PARTIALLY VERIFIED**:
   - Minimum threshold (PKR 5,000 / USD 50) configured on `/admin/settings`.
   - 2 live paid payout batches (PKR 62,500 and PKR 15,000) verified and mapped to paid commission items.
   - Payout lifecycle (`record_payout` RPC) and reversal engine (`reverse_commission` RPC) verified in schema.
   - *Limitation*: No sub-PKR 5,000 commissions or reversed records exist in seed data to verify sub-threshold blocking or live reversals without mutating data.

---

## 7. QA Document Inventory

| Document | File Path | Status | Summary of Content |
|---|---|:---:|---|
| **Feature Map** | [`QA_FEATURE_MAP.md`](file:///c:/Users/malee/digitalsoftwares-qa/QA_FEATURE_MAP.md) | **COMPLETE** | 13 Napkin modules mapped to application routes and schema |
| **Test Cases** | [`TEST_CASES.md`](file:///c:/Users/malee/digitalsoftwares-qa/TEST_CASES.md) | **COMPLETE** | 60 formal test case specifications and step-by-step logs |
| **Defect Report** | [`DEFECT_REPORT.md`](file:///c:/Users/malee/digitalsoftwares-qa/DEFECT_REPORT.md) | **COMPLETE** | Classified defect logs (`DEF-01` to `DEF-05`) |
| **Security Report** | [`SECURITY_RBAC_REPORT.md`](file:///c:/Users/malee/digitalsoftwares-qa/SECURITY_RBAC_REPORT.md) | **COMPLETE** | Detailed RBAC, trigger protection, and RLS audit findings |
| **Performance Report** | [`PERFORMANCE_REPORT.md`](file:///c:/Users/malee/digitalsoftwares-qa/PERFORMANCE_REPORT.md) | **COMPLETE** | k6 benchmark results (10 VUs, 205 requests, p95 512ms) |
| **Regression Report** | [`REGRESSION_REPORT.md`](file:///c:/Users/malee/digitalsoftwares-qa/REGRESSION_REPORT.md) | **COMPLETE** | 60-test regression execution results (59 Pass / 1 Fail) |
| **Limitations Report** | [`QA_LIMITATIONS.md`](file:///c:/Users/malee/digitalsoftwares-qa/QA_LIMITATIONS.md) | **COMPLETE** | Non-destructive safe testing scope boundaries |
| **Final Recommendation**| [`FINAL_QA_RECOMMENDATION.md`](file:///c:/Users/malee/digitalsoftwares-qa/FINAL_QA_RECOMMENDATION.md)| **COMPLETE** | Formal **GO WITH CONDITIONS** release sign-off |
| **Evidence Reconciliation**| [`PLAYWRIGHT_EVIDENCE_RECONCILIATION.md`](file:///c:/Users/malee/digitalsoftwares-qa/PLAYWRIGHT_EVIDENCE_RECONCILIATION.md)| **COMPLETE** | Reconciliation of intermediate vs final run results |

---

## 8. Napkin Specification Coverage Matrix

| Feature Area | Testing Status | Evidence Reference |
|---|:---:|---|
| **Public Marketing & Landing** | **TESTED** | `tests/public/public_pages.spec.js` (7 tests, 100% Pass) |
| **Authentication & Session** | **TESTED** | `tests/authentication/auth.spec.js` (7 tests, 100% Pass) |
| **Partner Portal (All Views)** | **TESTED** | `tests/partner/partner_portal.spec.js` (13 tests, 100% Pass) |
| **Admin Console (All Views)** | **TESTED** | `tests/admin/admin_console.spec.js` (12 tests, 100% Pass) |
| **Customer Portal** | **TESTED** | `tests/customer/customer_portal.spec.js` (3 tests, 100% Pass) |
| **Application Form (`/apply`)** | **TESTED** | `tests/forms/application_form.spec.js` (4 tests, 3 Pass, 1 Defect DEF-01) |
| **Commissions Management** | **TESTED & MANUAL BASELINE ONLY** | Automated UI tests + 6 live records audited (Exact match) |
| **Payouts & Thresholds** | **PARTIALLY TESTED & MANUAL BASELINE ONLY**| Automated UI tests + 2 paid batches verified (Sub-threshold unverified) |
| **Deal Registration / Protection**| **PARTIALLY TESTED & MANUAL BASELINE ONLY**| Automated UI tests + 1 closed deal verified (Conflict unverified) |
| **Products & Wholesale Pricing** | **TESTED** | Automated Public, Partner Wholesale, Admin, and API tests (100% Pass) |
| **Territories & Exclusivity** | **TESTED** | `TC-ADM-09` (`tests/admin/admin_console.spec.js:71`, 100% Pass) |
| **MDF & Sales Incentives** | **TESTED** | `TC-ADM-08` (`tests/admin/admin_console.spec.js:63`, 100% Pass) |
| **Partner Academy & Certs** | **TESTED** | `TC-PART-10` & `TC-PART-11` (`tests/partner/partner_portal.spec.js:73`, 100% Pass) |
| **Support Ticketing** | **TESTED** | `TC-PART-12` & `TC-CUST-02` (Partner & Customer portals, 100% Pass) |
| **Audit Logs** | **TESTED** | `TC-ADM-10` (UI) & `TC-API-05`/`06` (API RLS isolation, 100% Pass) |
| **Security & RBAC** | **TESTED** | `tests/security/rbac_security.spec.js` (7 tests, 100% Pass) |
| **PostgREST / Auth APIs** | **TESTED** | `tests/api/api_endpoints.spec.js` (7 tests, 100% Pass) |
| **Load Performance** | **TESTED** | `tests/performance/load_test.js` (k6: 205 requests, 10 VUs, 0% errors) |

---

## 9. Identified Evidence Gaps & Next Actions

### Evidence Gaps Excluded by Safe Non-Destructive Testing Scope
1. **Live Deal Conflict Override Event**: Creating two competing registrations for the identical end-client to witness live rejection.
2. **Sub-Threshold Payout Blocking**: Attempting a live payout request on a balance under PKR 5,000 / USD 50.
3. **Live Commission Reversal Mutation**: Executing a refund/chargeback reversal on a live commission row.
4. **Adversarial SQL Role Escalation**: Executing a raw SQL update against `profiles.role` using an authenticated partner JWT.

### Recommended Next Actions for Development & Staging Teams
1. **Remediate `DEF-01`**: Add `noValidate` to `<form>` in `src/pages/public/Apply.jsx` to allow custom React validation error labels.
2. **Review Pricing Flag (`DEF-02`)**: Digitalsofts sales leadership should confirm catalog draft estimates and toggle `pricing_confirmed = true`.
3. **Deals Default Tab UX (`DEF-03`)**: In `src/pages/admin/Deals.jsx`, default active tab to `'all'` or handle empty states when deals exist in `closed` status.
4. **Staging Multi-User Simulation**: Conduct destructive testing for deal conflicts and payout reversals on a dedicated non-production staging database.
