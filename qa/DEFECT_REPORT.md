# Defect Report — Digitalsofts Partner & Reseller Portal

**Target Application**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**QA Assessment Date**: September 2026  
**Environment**: Production Deployment (Vercel + Supabase)  

---

## 1. Defect Classification Summary

| Defect ID | Title | Category | Severity | Priority | Status |
|---|---|---|:---:|:---:|:---:|
| `DEF-01` | Missing `noValidate` on Partner Application Form Prevents Custom React Email Validation Feedback | APPLICATION DEFECT | Low | Medium | Open |
| `DEF-02` | Seed Script Sets `pricing_confirmed = false` on All Products (Draft Estimates Caveat) | DOCUMENTATION GAP | Medium | Low | Documented |
| `DEF-03` | Deals Table Renders Empty State on Default 'Submitted' Tab When Active Deals are 'Closed' | APPLICATION DEFECT | Low | Low | Open |
| `DEF-04` | Non-Existent Routes Render Standard 404 Component but Title Lacks '404' in Document `<title>` | APPLICATION DEFECT | Low | Low | Open |
| `DEF-05` | PostgREST Endpoints Return 401 If `apikey` Header is Omitted Even for Public Tables | ENVIRONMENT / CONFIG | Low | Low | Documented |

---

## 2. Detailed Defect Records

### `DEF-01`
- **Title**: Missing `noValidate` attribute on Partner Application Form suppresses custom validation error messages in favor of native browser tooltips.
- **Classification**: **A. APPLICATION DEFECT**
- **Severity**: Low
- **Priority**: Medium
- **Module**: Public / Partner Application (`src/pages/public/Apply.jsx`)
- **Environment**: Deployed Vercel Production
- **Preconditions**: User is on `/apply` page.
- **Steps to Reproduce**:
  1. Navigate to `https://digitalsoftwares.vercel.app/apply`.
  2. Fill in Full Name, Password, Phone, Company, Country, and Vertical.
  3. Enter an invalid email address (e.g. `invalid-email-without-at`).
  4. Click "Submit application" button.
- **Expected Result**: Custom React validation error (`Enter a valid email address`) should appear directly beneath the email input field, consistent with other field validation errors.
- **Actual Result**: The browser's native HTML5 constraint validation intercepts the submit event before React's `handleSubmit` executes. A native browser tooltip is shown; custom React error state is not set.
- **Evidence**:
  - Source: `src/pages/public/Apply.jsx:162` (`<form onSubmit={handleSubmit} className="space-y-6">` lacks `noValidate`).
  - Playwright Test Failure: `tests/forms/application_form.spec.js:17`.
- **Impact**: Minor UI/UX inconsistency between custom and browser-native validation tooltips.
- **Reproducibility**: 100%
- **Status**: Open (Reported to Development Team)

---

### `DEF-02`
- **Title**: All 32 catalog products seeded with `pricing_confirmed = false` (Draft Estimates per PRD Section 9).
- **Classification**: **B. DOCUMENTATION GAP**
- **Severity**: Medium
- **Priority**: Low
- **Module**: Catalog / Pricing (`src/pages/admin/Products.jsx`, `supabase/seed.sql`)
- **Environment**: Deployed Database
- **Preconditions**: Admin or Partner logs in.
- **Steps to Reproduce**:
  1. Navigate to `/admin/products`.
  2. Inspect product catalog table.
- **Expected Result**: Product prices confirmed by business leadership.
- **Actual Result**: Every product displays an unconfirmed pricing badge (`pricing_confirmed = false`) because prices are draft estimates imported from `digitalsofts_product_catalog.xlsx`.
- **Evidence**: `supabase/seed.sql:74` (`select ..., false as pricing_confirmed`).
- **Impact**: Requires Admin with `pricing.manage` permission to verify and confirm retail numbers prior to broad public commercial operations.
- **Reproducibility**: 100%
- **Status**: Documented

---

### `DEF-03`
- **Title**: Deals view defaults to 'Submitted' status filter showing `<EmptyState />` when seeded deals are in 'Closed' status.
- **Classification**: **A. APPLICATION DEFECT** (UX Enhancement)
- **Severity**: Low
- **Priority**: Low
- **Module**: Admin Deals (`src/pages/admin/Deals.jsx`)
- **Environment**: Deployed Vercel Production
- **Preconditions**: Signed in as Super Admin.
- **Steps to Reproduce**:
  1. Navigate to `https://digitalsoftwares.vercel.app/admin/deals`.
  2. Observe initial table render.
- **Expected Result**: If no submitted deals exist, show empty state or default to 'All' tab so existing deals are visible immediately.
- **Actual Result**: Tab defaults to `submitted`, displaying "Nothing here" even though closed deal records exist in the database.
- **Evidence**: `src/pages/admin/Deals.jsx:14` (`const [status, setStatus] = useState('submitted')`).
- **Impact**: Operational staff might assume no deals exist until clicking 'All' or 'Closed' tabs.
- **Reproducibility**: 100%
- **Status**: Open

---

### `DEF-04`
- **Title**: Document `<title>` tag does not dynamically update to '404 - Page Not Found' on invalid routes.
- **Classification**: **A. APPLICATION DEFECT**
- **Severity**: Low
- **Priority**: Low
- **Module**: Public Routing (`src/pages/public/NotFound.jsx`)
- **Environment**: Deployed Vercel Production
- **Preconditions**: Any visitor visits invalid URL.
- **Steps to Reproduce**:
  1. Navigate to `https://digitalsoftwares.vercel.app/random-invalid-url-999`.
  2. Check browser tab title.
- **Expected Result**: Page title should update to reflect 404 error (e.g. `404 Not Found | Digitalsofts Partner Network`).
- **Actual Result**: The page body renders the 404 illustration and message, but document title retains default landing page title.
- **Evidence**: `src/pages/public/NotFound.jsx` (no `document.title` update).
- **Impact**: Minor SEO and user browser tab clarity issue.
- **Reproducibility**: 100%
- **Status**: Open

---

### `DEF-05`
- **Title**: PostgREST HTTP direct API requires `apikey` header on public tables.
- **Classification**: **C. ENVIRONMENT/DEPLOYMENT ISSUE**
- **Severity**: Low
- **Priority**: Low
- **Module**: Supabase PostgREST Gateway
- **Environment**: Production Supabase Instance
- **Preconditions**: Direct REST HTTP request without Supabase JS SDK.
- **Steps to Reproduce**:
  1. Send raw `GET https://pjmitcppocnpseielyuy.supabase.co/rest/v1/partner_tiers?select=*` without `apikey` header.
- **Expected Result**: Public tables with anonymous RLS `true` return data or clear error.
- **Actual Result**: Supabase gateway returns `401 Unauthorized: No API key found in request`.
- **Evidence**: Supabase PostgREST standard protocol behavior.
- **Impact**: External integration scripts must always pass the public anon key in HTTP headers.
- **Reproducibility**: 100%
- **Status**: Documented as Architecture Pattern
