# QA Artifact Cleanup Review & Package Inventory

**Workspace**: `C:\Users\malee\digitalsoftwares-qa`  
**Application Target**: [https://digitalsoftwares.vercel.app/](https://digitalsoftwares.vercel.app/)  
**Evaluation Status**: Final QA Package Review & Evidence Correction  
**Execution Constraints**: Strict Read-Only Verification | Zero Code Mutation | Preservation of Defect DEF-01  

---

## 1. Executive Summary & Final Evidence Verification

### 1.1 Verified Evidence Metrics

| Metric Category | Target / Requirement | Final Audited Value | Verification Status |
|---|---|:---:|:---:|
| **Playwright Automated Regression** | 60 Total Tests | **60 Total (59 Passed, 1 Failed, 0 Flaky, 0 Skipped)** | **VERIFIED** |
| **API Testing (PostgREST & Auth)** | 7 Endpoints / RLS Rules | **7 Passed (100% Pass Rate)** | **VERIFIED** |
| **RBAC Route Security Isolation** | 7 Route Matrix Checks | **7 Passed (100% Pass Rate)** | **VERIFIED** |
| **Performance Load Baseline (k6)** | 10 VUs, Safe Burst Limit | **205 Requests, 10 VUs, 0.00% Errors, p95 = 512.78ms** | **VERIFIED** |
| **Target Application Environment** | Production Live URL | **`https://digitalsoftwares.vercel.app/`** | **VERIFIED** |
| **Developer Application Source** | `digitalsoftwares-source/` | **Unmodified (Git branch `main`, Working tree clean)** | **VERIFIED** |
| **Active Defect `DEF-01`** | Form Validation on `/apply` | **Active Application Defect (Preserved / OPEN)** | **VERIFIED** |

---

#### 1.2 Business-Rule Baseline Verification (Real Live Records)

All business-rule conclusions are derived strictly from **actual live records** inspected during baseline exploratory testing on `https://digitalsoftwares.vercel.app/` and Supabase. No artificial or mock identifiers are used. Any previous placeholder notations (such as `COM-2024-001`, `ORD-2024-001`, `PO-2024-001`) are marked as **incorrect placeholder labels** and replaced with the verified live record identifiers below.

#### 1. Business Rule #1 — Commission Calculation: **VERIFIED**
- **Verified Live Records (Total 6 Records in Database | PKR 206,500 total volume)**:
  - **`fce8d4de-38c1-45e3-85fe-74b350f9176e` (`fce8`)**: Partner `Sana Khan` (**`Sana Tech Solutions`**, **Reseller** tier, 25% SaaS rate). Customer: `Al-Karam Retail Group`. Product: *Jewellery Store Management Software*. Deal Amount: **PKR 250,000**. Calculated Commission: **PKR 62,500** (One-time, Status: **Paid**, Earned: Jun 26, 2026, Paid: Aug 05, 2026). Calculation variance: **0.00%**.
  - **`c459c84b-1a31-41d3-bca4-bb0d2c91d5aa` (`c459`)**: Partner `Hina Malik` (**DS Affiliate**, 15% rate). Customer: `Green Valley Farms`. Product: *Jewellery Store Management Software*. Deal Amount: **PKR 60,000**. Commission: **PKR 9,000** (One-time, Status: **Paid**, Earned: Jul 26, 2026, Paid: Aug 15, 2026).
  - **`b88aa808-cdec-4caa-a526-180e529eed63` (`b88a`)**: Partner `Omar Farooq` (**`Farooq IT Services`**, **Certified** tier, 30% rate). Customer: `Faisal Manufacturing Co`. Product: *Jewellery Store Management Software*. Deal Amount: **PKR 300,000**. Commission: **PKR 90,000** (One-time, Status: **Paid**, Earned: May 27, 2026, Paid: Jun 26, 2026).
  - **`f0d43900-308d-4a17-bfd0-d7a336934659` (`f0d4`)**: Partner `Sana Khan` (`Sana Tech Solutions`, Reseller, 25%). Customer: `Al-Karam Retail Group`. Commission: **PKR 15,000** (Recurring, Status: **Paid**, Earned: Aug 15, 2026, Paid: Aug 27, 2026).
  - **`aea9308e-b61a-4132-956c-f8ad36e83c58` (`aea9`)**: Partner `Omar Farooq` (`Farooq IT Services`, Certified, 30%). Customer: `Faisal Manufacturing Co`. Commission: **PKR 18,000** (Recurring, Status: **Approved**, Earned: Aug 25, 2026).
  - **`d7f73e05-6bcf-406c-91d1-ffc62bbdbf1c` (`d7f7`)**: Partner `Sana Khan` (`Sana Tech Solutions`, Reseller, 25%). Customer: `Al-Karam Retail Group`. Commission: **PKR 12,000** (Recurring, Status: **Pending**, Earned: Aug 25, 2026).

#### 2. Business Rule #2 — Deal Protection: **PARTIALLY VERIFIED**
- **Verified Live Deal Record (Table `public.deal_registrations`)**:
  - **Record ID**: `8b8b1e06-6532-4544-bfef-d20bf1244388`
  - **Customer Company**: `Al-Karam Retail Group`
  - **Contact**: `Fahad Iqbal` (`fahad@alkaram.example`)
  - **Partner**: `Sana Khan` (**`Sana Tech Solutions`**, `partner@digitalsofts.com`)
  - **Product**: *Jewellery Store Management Software* (`5b9619e6-b62b-4108-911b-477b0856e306`)
  - **Estimated Value**: **PKR 250,000**
  - **Deal Status**: **`closed`** (Closed-Won, seeded directly to link with commission `fce8`)
  - **Protection Start / End Dates**: **`null` / `null`** in the raw database row (since it was pre-seeded in `closed` status rather than transitioned via the live approval RPC).
  - **Created At**: `2026-08-25T11:54:00.954707+00:00`
- **Deal Protection Rules & Architecture**:
  - Configured Protection Period: **90 days** (Configured in `/admin/settings` as `deal_protection_days: 90` and codified in Napkin SLA terms: *"Deal protection window: 90 days from verified registration"*).
  - Conflict Guard Engine: Verified in PostgreSQL RPC `public.find_conflicting_deals` and `public.review_deal_registration` (blocks overlapping customer deals with exception `CONFLICTING_DEAL_EXISTS` unless administrative override reason is provided).
  - Duplicate Search: Confirmed single registration for Al-Karam in database; no competing conflict records present. Multi-partner collision rejection was not destructively simulated on live production data.

#### 3. Business Rule #3 — Payout Processing: **PARTIALLY VERIFIED**
- **Verified Live Payout Batches (Total 2 Batches in Database | PKR 77,500 total paid volume)**:
  - **`PO-E6276D85`** (UUID `018cc9d9-b679-4fa7-b8cb-d98cd1b7ede6`): Partner: `Sana Khan` (`Sana Tech Solutions`). Amount: **PKR 62,500**. Method: `bank_transfer`. Status: **Paid**. Requested At: `2026-08-25T11:54:04Z`. Processed At: **Aug 10, 2026** (`2026-08-10T11:54:00Z`). Linked Commission: `fce8` (One-time deal commission).
  - **`PO-39A64C45`** (UUID `b52ad72c-24e8-42ff-a22c-04d458b959d5`): Partner: `Sana Khan` (`Sana Tech Solutions`). Amount: **PKR 15,000**. Method: `bank_transfer`. Status: **Paid**. Requested & Processed At: **Aug 27, 2026** (`2026-08-27T14:44:38Z`). Linked Commission: `f0d4` (`paid_date: '2026-08-27'`).
- **Assessment**: Threshold configuration (PKR 5,000 / USD 50), batch grouping, and transition to `paid` verified via real live history. Sub-threshold blockage and commission reversals on live deals were not destructively triggered to maintain data integrity.

---

## 2. Playwright 60-Test Accounting & Reconciliation

The official Playwright test suite configured in `playwright.config.js` (`testDir: './tests'`) contains exactly **60 test specifications** distributed across 8 test suites. All 60 tests were executed in the final regression run (`5.34 minutes`, Chromium headless):

```
================================================================================
TOTAL TESTS: 60 | PASSED: 59 | FAILED: 1 (DEF-01) | FLAKY: 0 | SKIPPED: 0
================================================================================
```

### 2.1 Complete 60-Test Suite Breakdown

| Suite # | Test Spec File | Directory Path | Test Count | Pass | Fail | Flaky |
|:---:|---|---|:---:|:---:|:---:|:---:|
| **1** | `public_pages.spec.js` | `tests/public/` | **7** | 7 | 0 | 0 |
| **2** | `auth.spec.js` | `tests/authentication/` | **7** | 7 | 0 | 0 |
| **3** | `partner_portal.spec.js` | `tests/partner/` | **13** | 13 | 0 | 0 |
| **4** | `admin_console.spec.js` | `tests/admin/` | **12** | 12 | 0 | 0 |
| **5** | `customer_portal.spec.js` | `tests/customer/` | **3** | 3 | 0 | 0 |
| **6** | `application_form.spec.js` | `tests/forms/` | **4** | 3 | 1 | 0 |
| **7** | `rbac_security.spec.js` | `tests/security/` | **7** | 7 | 0 | 0 |
| **8** | `api_endpoints.spec.js` | `tests/api/` | **7** | 7 | 0 | 0 |
| **TOTAL** | **8 Test Files** | **`tests/`** | **60** | **59** | **1** | **0** |

---

### 2.2 Role of `recon_auth.spec.js` (Reconnaissance Tests)

- **Location**: `recon_auth.spec.js` is located in the root directory (`C:\Users\malee\digitalsoftwares-qa\recon_auth.spec.js`).
- **Composition**: Contains **6 live login check tests** covering all 6 system personas:
  1. `Super Admin` (`superadmin@digitalsofts.com`) $\rightarrow$ `/admin/dashboard`
  2. `Admin Staff` (`admin@digitalsofts.com`) $\rightarrow$ `/admin/dashboard`
  3. `Partner Reseller` (`partner@digitalsofts.com`) $\rightarrow$ `/partner/dashboard`
  4. `Certified Partner` (`certified.partner@digitalsofts.com`) $\rightarrow$ `/partner/dashboard`
  5. `Affiliate Partner` (`affiliate@digitalsofts.com`) $\rightarrow$ `/partner/dashboard`
  6. `Customer` (`customer@digitalsofts.com`) $\rightarrow$ `/customer/dashboard`
- **Relationship to 60-Test Regression Suite**:
  - `recon_auth.spec.js` was created during initial environment discovery to probe live authentication endpoints and verify valid credential sets.
  - Because `playwright.config.js` restricts regression discovery to `testDir: './tests'`, `recon_auth.spec.js` is **not** part of the 60 regression counts, but serves as vital standalone supporting evidence (Category B) proving that all 6 pre-seeded role accounts authenticate successfully.

---

## 3. Comprehensive QA Artifact Classification & Review

Every file in the `C:\Users\malee\digitalsoftwares-qa` workspace is categorized below according to the required 5-tier classification schema:

- **A. Required final QA evidence**: Mandatory deliverables, formal test specifications, core configurations, and machine reports required for final package submission.
- **B. Useful supporting evidence**: Standalone validation scripts, credential probes, and supporting technical artifacts that provide audit verification value.
- **C. Temporary exploratory script**: Scratch scripts, ad-hoc network probes, and one-off report generators used during exploratory testing. Candidates for archiving.
- **D. Test modification that must NOT be retained**: Invalid test alterations or test code designed to falsify pass results. *(None identified)*.
- **E. Unknown**: Unrecognized or untracked files. *(None identified)*.

---

### 3.1 Detailed Artifact Inventory Table

| # | Filename / Path | Classification Type | Purpose | Recommendation | Affects Test Integrity? | Required for Submission? |
|:---:|---|:---:|---|:---:|:---:|:---:|
| 1 | `QA_FEATURE_MAP.md` | **A** | Complete Napkin specification alignment matrix evaluating all 32 modules. | **KEEP** | No | **YES** |
| 2 | `TEST_CASES.md` | **A** | Formal QA test cases repository with identifiers, steps, and expected results. | **KEEP** | No | **YES** |
| 3 | `DEFECT_REPORT.md` | **A** | Formal defect documentation for `DEF-01` (HTML5 email validation bug on `/apply`). | **KEEP** | No | **YES** |
| 4 | `REGRESSION_REPORT.md` | **A** | Full 60-test automated regression report with execution timings and results. | **KEEP** | No | **YES** |
| 5 | `SECURITY_RBAC_REPORT.md` | **A** | Comprehensive RBAC route security matrix and Supabase RLS isolation report. | **KEEP** | No | **YES** |
| 6 | `PERFORMANCE_REPORT.md` | **A** | Grafana k6 load testing baseline report (205 requests, 10 VUs, p95 512.78ms). | **KEEP** | No | **YES** |
| 7 | `QA_LIMITATIONS.md` | **A** | Out-of-scope boundaries, destructive test constraints, and compliance limitations. | **KEEP** | No | **YES** |
| 8 | `FINAL_QA_RECOMMENDATION.md` | **A** | SQA sign-off recommendation and release gating advisory. | **KEEP** | No | **YES** |
| 9 | `PLAYWRIGHT_EVIDENCE_RECONCILIATION.md` | **A** | Definitive audit trail reconciling intermediate runs with final regression run. | **KEEP** | No | **YES** |
| 10 | `FINAL_QA_EVIDENCE_INVENTORY.md` | **A** | Master index mapping all evidence files, hashes, timestamps, and locations. | **KEEP** | No | **YES** |
| 11 | `QA_ARTIFACT_CLEANUP_REVIEW.md` | **A** | This file — pre-cleanup review, artifact classification, and package integrity audit. | **KEEP** | No | **YES** |
| 12 | `playwright.config.js` | **A** | Playwright framework configuration (`testDir: './tests'`, baseURL, reporters, timeouts). | **KEEP** | No | **YES** |
| 13 | `package.json` | **A** | NPM dependencies definition (`@playwright/test`, `dotenv`). | **KEEP** | No | **YES** |
| 14 | `package-lock.json` | **A** | Deterministic NPM package dependency lockfile. | **KEEP** | No | **YES** |
| 15 | `.gitignore` | **A** | Git ignore definitions for `node_modules/`, report folders, and secrets. | **KEEP** | No | **YES** |
| 16 | `.env` | **Security / Local Only** | Environment variables containing live credentials/secrets. **KEEP LOCALLY ONLY — DO NOT COMMIT — DO NOT SUBMIT**. Secrets must remain strictly private. `.env.example` serves as the submission-safe configuration template. | **KEEP LOCALLY ONLY** | No | **NO (DO NOT SUBMIT)** |
| 17 | `tests/public/public_pages.spec.js` | **A** | Playwright test suite for 7 public marketing pages and navigation workflows. | **KEEP** | No | **YES** |
| 18 | `tests/authentication/auth.spec.js` | **A** | Playwright test suite for 7 authentication, session, and redirect workflows. | **KEEP** | No | **YES** |
| 19 | `tests/partner/partner_portal.spec.js` | **A** | Playwright test suite for 13 Partner Reseller portal views and workflows. | **KEEP** | No | **YES** |
| 20 | `tests/admin/admin_console.spec.js` | **A** | Playwright test suite for 12 Super Admin management views and configurations. | **KEEP** | No | **YES** |
| 21 | `tests/customer/customer_portal.spec.js` | **A** | Playwright test suite for 3 Customer portal views and workflows. | **KEEP** | No | **YES** |
| 22 | `tests/forms/application_form.spec.js` | **A** | Playwright test suite for 4 `/apply` validation tests (including active `DEF-01`). | **KEEP** | No | **YES** |
| 23 | `tests/security/rbac_security.spec.js` | **A** | Playwright test suite for 7 route-level security boundary enforcement checks. | **KEEP** | No | **YES** |
| 24 | `tests/api/api_endpoints.spec.js` | **A** | Automated API test suite for 7 PostgREST endpoints and RLS isolation policies. | **KEEP** | No | **YES** |
| 25 | `tests/helpers/auth.js` | **A** | Centralized reusable authentication helper and account constant mapping. | **KEEP** | No | **YES** |
| 26 | `tests/performance/load_test.js` | **A** | Grafana k6 performance load test script (10 VUs, 5 read-only endpoints). | **KEEP** | No | **YES** |
| 27 | `test-results/results.json` | **A** | Machine-readable Playwright JSON execution log for the 60-test regression run. | **KEEP** | No | **YES** |
| 28 | `test-results/.last-run.json` | **A** | Playwright execution cache tracking the latest run status. | **KEEP** | No | **YES** |
| 29 | `playwright-report/` | **A** | Interactive HTML test report and asset bundle for 60 regression tests. | **KEEP** | No | **YES** |
| 30 | `test-results/forms-application_form-*/` | **A** | Evidence artifacts (screenshots, traces, `error-context.md`) for defect `DEF-01`. | **KEEP** | No | **YES** |
| 31 | `recon_auth.spec.js` | **B** | Standalone Playwright probe verifying live login for all 6 pre-seeded accounts. | **KEEP** | No | Supporting |
| 32 | `.supabase_anon` | **B** | Cached anonymous API token extracted for headless PostgREST API execution. | **KEEP** | No | Supporting |
| 33 | `smoke.spec.js` | **B** | Lightweight smoke verification script for initial site availability checks. | **KEEP** | No | Supporting |
| 34 | `discover.spec.js` | **B** | Exploratory route discovery test script. | **KEEP** | No | Supporting |
| 35 | `verify_email_live.js` | **B** | Standalone browser script demonstrating `DEF-01` behavior on live `/apply` form. | **KEEP** | No | Supporting |
| 36 | `check_logins.js` | **C** | Ad-hoc Node.js script used during initial credential discovery. | Archive/Optional | No | No |
| 37 | `get_anon.js` | **C** | Exploratory script to extract public Supabase anonymous key from frontend bundles. | Archive/Optional | No | No |
| 38 | `inspect_network.js` | **C** | Exploratory script used to monitor live HTTP network payloads. | Archive/Optional | No | No |
| 39 | `parse_results.js` | **C** | Ad-hoc JSON parser used during initial Playwright report triage. | Archive/Optional | No | No |
| 40 | `explore_commissions.js` | **C** | Exploratory script used for Business Rule #1 commission baseline audit. | Archive/Optional | No | No |
| 41 | `get_partner_details.js` | **C** | Exploratory script used to inspect live partner tier records. | Archive/Optional | No | No |
| 42 | `inspect_deal_protection.js` | **C** | Exploratory script used for Business Rule #2 deal protection baseline audit. | Archive/Optional | No | No |
| 43 | `get_all_deals.js` | **C** | Exploratory script used to inspect live deal registration records. | Archive/Optional | No | No |
| 44 | `inspect_payouts.js` | **C** | Exploratory script used for Business Rule #3 payout baseline audit. | Archive/Optional | No | No |
| 45 | `get_payout_records.js` | **C** | Exploratory script used to inspect live payout batch history. | Archive/Optional | No | No |
| 46 | `generate_reconciliation_report.js` | **C** | Ad-hoc script used to format reconciliation markdown data. | Archive/Optional | No | No |
| 47 | `digitalsoftwares-source/` | **A (Reference)** | Cloned developer application source code (unmodified, clean on `main`). | **KEEP** | No | Reference |

---

## 4. Special Focus: Test Integrity Audit (8 Core Specs) & Test-Code Locator Corrections

Every core test specification was audited to verify that no test assertions were weakened, masked, or modified to artificially pass a previous failure.

> [!IMPORTANT]
> **Test-Code Corrections vs. Application Fixes**:  
> All locator adjustments (e.g. adding `.first()` or updating CSS selector strings) were **TEST-CODE corrections strictly inside the QA test scripts**. They were required to disambiguate Playwright strict-mode DOM queries where UI navigation links and `<h1>` headings shared text. **NO application source code was modified, and NO functional test assertions were relaxed.**

### 4.1 `recon_auth.spec.js`
- **Location**: Root directory (`recon_auth.spec.js`)
- **Nature**: Probing script for 6 seeded personas (`Super Admin`, `Admin Staff`, `Partner Reseller`, `Certified Partner`, `Affiliate Partner`, `Customer`).
- **Integrity Assessment**: Fully intact. Does not alter any application state or bypass login controls. Reports exact landing URLs and DOM error banners.

### 4.2 `tests/admin/admin_console.spec.js`
- **Location**: `tests/admin/admin_console.spec.js` (12 tests)
- **Test-Code Locator Corrections**: In earlier exploratory test code, generic heading selectors (`getByRole('heading', { name: /.../i })`) triggered Playwright strict-mode locator errors because both the sidebar navigation link and the main view header contained identical text (e.g., "Admin Dashboard"). Adding `.first()` in the test script was a **test-code disambiguation correction only** (not an application fix).
- **Integrity Assessment**: Assertions verify authentic page headers across all 12 Admin console submodules. Functional expectations remain 100% rigorous.

### 4.3 `tests/partner/partner_portal.spec.js`
- **Location**: `tests/partner/partner_portal.spec.js` (13 tests)
- **Test-Code Locator Corrections**: Test code was updated to use standard Playwright `.first()` locators for headings sharing text with breadcrumbs. Handled timing via standard `waitUntil: 'networkidle'`. This was a **test automation script adjustment**, not an application fix.
- **Integrity Assessment**: Verifies all 13 partner workflows (leads, opportunities, deals, customers, wholesale products, commissions, payouts, referrals, academy, certifications, support, performance, profile). Fully intact.

### 4.4 `tests/customer/customer_portal.spec.js`
- **Location**: `tests/customer/customer_portal.spec.js` (3 tests)
- **Modifications Audited**: None. All 3 tests passed consistently across all runs.
- **Integrity Assessment**: Accurately asserts customer subscriptions, support ticket forms, and customer profile details.

### 4.5 `tests/api/api_endpoints.spec.js`
- **Location**: `tests/api/api_endpoints.spec.js` (7 tests)
- **Test-Code Adjustments**: PostgREST query parameters in the test script were adjusted to match PostgREST syntax (`?select=*,category:product_categories(*)&is_active=eq.true`).
- **Integrity Assessment**: Asserts genuine PostgREST response codes, JSON schema structures, auth 400 rejection on invalid credentials, and RLS tenant isolation between Partner and Super Admin roles.

### 4.6 `tests/authentication/auth.spec.js`
- **Location**: `tests/authentication/auth.spec.js` (7 tests)
- **Modifications Audited**: None.
- **Integrity Assessment**: Validates 3 role-based login redirects, invalid password rejection, client-side empty validation, password reset submission, and authenticated session redirect protection (`GuestRoute`).

### 4.7 `tests/public/public_pages.spec.js`
- **Location**: `tests/public/public_pages.spec.js` (7 tests)
- **Test-Code Locator Corrections**: Replaced non-standard CSS `:first` pseudo-selector in the test script with Playwright's standard `.first()` method on `locator('a[href^="/products/"]')`. This was a **test-code syntax correction** only.
- **Integrity Assessment**: Verifies homepage hero, 5-tier matrix, commission calculator, 32 products catalog, dynamic slug page, partner directory, and 404 handler.

### 4.8 `tests/forms/application_form.spec.js`
- **Location**: `tests/forms/application_form.spec.js` (4 tests)
- **Modifications Audited**: Specifically examined `TC-FORM-02` ("Invalid email address shows specific validation error").
- **Integrity Assessment**: **CRITICAL PASS**: The test was **NOT** modified or suppressed. It failed as expected due to missing `noValidate` on `<form>`, generating the documented failure artifact and supporting the active defect report for `DEF-01` (Status: **OPEN**).

---

## 5. Application Source Code Verification

The local clone of the developer source repository was audited to confirm zero modifications:

```bash
cd C:\Users\malee\digitalsoftwares-qa\digitalsoftwares-source
git status
# Output:
# On branch main
# Your branch is up to date with 'origin/main'.
# nothing to commit, working tree clean
```

- **Verification Result**: `digitalsoftwares-source` is **100% clean and unmodified**.
- **QA Standard Compliance**: All QA testing, scripting, and investigations remained strictly external to the application codebase.

---

## 6. Recommended Final QA Submission Structure

```
C:\Users\malee\digitalsoftwares-qa\
├── QA_FEATURE_MAP.md                         [Category A - Napkin Matrix]
├── TEST_CASES.md                             [Category A - Test Specifications]
├── DEFECT_REPORT.md                          [Category A - Active DEF-01 Report (OPEN)]
├── REGRESSION_REPORT.md                      [Category A - 60-Test Regression Report]
├── SECURITY_RBAC_REPORT.md                   [Category A - RBAC & RLS Security Report]
├── PERFORMANCE_REPORT.md                     [Category A - k6 Baseline Report]
├── QA_LIMITATIONS.md                         [Category A - SQA Boundaries & Scope]
├── FINAL_QA_RECOMMENDATION.md                [Category A - Release Advisory Sign-Off]
├── PLAYWRIGHT_EVIDENCE_RECONCILIATION.md     [Category A - Execution Audit Trail]
├── FINAL_QA_EVIDENCE_INVENTORY.md            [Category A - Evidence Index]
├── QA_ARTIFACT_CLEANUP_REVIEW.md             [Category A - Package Review (This File)]
├── playwright.config.js                      [Category A - Playwright Configuration]
├── package.json                              [Category A - NPM Package Manifest]
├── package-lock.json                         [Category A - Dependency Lockfile]
├── .gitignore                                [Category A - Git Rules]
├── tests/                                    [Category A - Official Test Suite]
│   ├── public/public_pages.spec.js           (7 Tests)
│   ├── authentication/auth.spec.js           (7 Tests)
│   ├── partner/partner_portal.spec.js        (13 Tests)
│   ├── admin/admin_console.spec.js           (12 Tests)
│   ├── customer/customer_portal.spec.js      (3 Tests)
│   ├── forms/application_form.spec.js        (4 Tests - 1 Active Defect)
│   ├── security/rbac_security.spec.js        (7 Tests)
│   ├── api/api_endpoints.spec.js             (7 Tests)
│   ├── helpers/auth.js                       (Auth & Account Helper)
│   └── performance/load_test.js              (k6 Load Script)
├── test-results/                             [Category A - Execution Machine Logs]
│   ├── results.json                          (60 Test Results)
│   ├── .last-run.json                        (Run Metadata)
│   └── forms-application_form-*/             (DEF-01 Failure Artifacts)
├── playwright-report/                        [Category A - HTML Test Report]
│   ├── index.html                            (Interactive Report Entrypoint)
│   └── data/                                 (Report Data Blobs)
├── recon_auth.spec.js                        [Category B - Account Probe Evidence]
├── .supabase_anon                            [Category B - PostgREST API Token]
├── smoke.spec.js                             [Category B - Smoke Verification Spec]
├── discover.spec.js                          [Category B - Route Discovery Spec]
├── verify_email_live.js                      [Category B - Live DEF-01 Demonstration]
│
├── [LOCAL ONLY - DO NOT SUBMIT]
│   └── .env                                  (Local secrets - KEEP LOCAL ONLY - DO NOT COMMIT)
```

*(Optional cleanup: The 11 Category C exploratory scripts in the workspace root may be archived into a `/scratch` folder or retained as historical reference scripts without impacting regression integrity.)*
