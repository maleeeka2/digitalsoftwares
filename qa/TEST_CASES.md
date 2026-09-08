# Formal QA Test Case Specifications — Digitalsofts Partner & Reseller Portal

**Target Application**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**Test Suite**: Playwright E2E + PostgREST API Suite  
**Total Test Cases Documented**: 60  
**Test Execution Engine**: `@playwright/test` v1.62.1  

---

## 1. Test Suite Summary

| Suite Module | Total Test Cases | Automated | Status |
|---|:---:|:---:|:---:|
| **Public & Navigation** | 7 | Yes (`tests/public/`) | 100% Passed |
| **Authentication & Session** | 7 | Yes (`tests/authentication/`) | 100% Passed |
| **Partner Portal Workflows** | 13 | Yes (`tests/partner/`) | 100% Passed |
| **Admin Console Workflows** | 12 | Yes (`tests/admin/`) | 100% Passed |
| **Customer Portal** | 3 | Yes (`tests/customer/`) | 100% Passed |
| **Application Form Validation** | 4 | Yes (`tests/forms/`) | 75% Passed (1 Defect Logged) |
| **Security & RBAC Isolation** | 7 | Yes (`tests/security/`) | 100% Passed |
| **API & PostgREST Endpoints** | 7 | Yes (`tests/api/`) | 100% Passed |
| **Total** | **60** | **60** | **59 Passed / 1 Defect** |

---

## 2. Test Case Specifications

### Module 1: Public Pages & Navigation (`TC-PUB`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-PUB-01` | Homepage Hero & Navigation | None (Guest) | 1. Navigate to `/`.<br>2. Verify document title and brand logo.<br>3. Verify navigation links (Products, Find a Partner, Login, Become a Partner). | Homepage renders hero section, title contains 'Digitalsofts', navigation links visible and interactive. | High | **PASS** |
| `TC-PUB-02` | Tier Matrix Display | None (Guest) | 1. Navigate to `/`.<br>2. Inspect `#tiers` section.<br>3. Verify all 5 tiers (Affiliate, Referral, Reseller, Certified, Strategic) are visible. | All 5 tiers rendered with descriptions, margins, and requirements. | High | **PASS** |
| `TC-PUB-03` | Commission Calculator Interaction | None (Guest) | 1. Navigate to `/`.<br>2. Scroll to `#calculator`.<br>3. Change tier select or revenue input. | Calculator allows tier selection and dynamically recalculates projected revenue. | Medium | **PASS** |
| `TC-PUB-04` | Public Products Catalog | None (Guest) | 1. Navigate to `/products`.<br>2. Verify catalog heading and category filter chips.<br>3. Count rendered product cards. | Product catalog displays 32 products with category filters and search bar. | High | **PASS** |
| `TC-PUB-05` | Product Detail Navigation | None (Guest) | 1. Navigate to `/products/retail-management-software`.<br>2. Verify title, category badge, and description. | Product detail page renders product metadata, industry vertical, and CTA button. | High | **PASS** |
| `TC-PUB-06` | Public Partner Directory | None (Guest) | 1. Navigate to `/partners`.<br>2. Verify directory header and search input. | Directory renders active partners without exposing financial or private data. | High | **PASS** |
| `TC-PUB-07` | 404 Error Page Handling | None (Guest) | 1. Navigate to `/non-existent-qa-page-12345`.<br>2. Verify 404 message and 'Back to home' button. | 404 page renders gracefully with home navigation link. | Medium | **PASS** |

---

### Module 2: Authentication & Session Management (`TC-AUTH`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-AUTH-01` | Super Admin Valid Login | Super Admin account exists | 1. Navigate to `/login`.<br>2. Enter superadmin credentials.<br>3. Click Submit. | Authenticates successfully and redirects to `/admin/dashboard`. | Critical | **PASS** |
| `TC-AUTH-02` | Partner Reseller Valid Login | Reseller account exists | 1. Navigate to `/login`.<br>2. Enter reseller credentials.<br>3. Click Submit. | Authenticates successfully and redirects to `/partner/dashboard`. | Critical | **PASS** |
| `TC-AUTH-03` | Customer Valid Login | Customer account exists | 1. Navigate to `/login`.<br>2. Enter customer credentials.<br>3. Click Submit. | Authenticates successfully and redirects to `/customer/dashboard`. | Critical | **PASS** |
| `TC-AUTH-04` | Invalid Password Handling | Registered email | 1. Navigate to `/login`.<br>2. Enter valid email with wrong password.<br>3. Click Submit. | Authentication fails, user remains on `/login`, error message displayed. | Critical | **PASS** |
| `TC-AUTH-05` | Empty Credentials Validation | None | 1. Navigate to `/login`.<br>2. Click Submit with empty fields. | Client-side validation stops form submission, page stays on `/login`. | High | **PASS** |
| `TC-AUTH-06` | Forgot Password Submission | None | 1. Navigate to `/forgot-password`.<br>2. Enter email and submit. | Reset request is accepted without crash; user notified of link delivery. | High | **PASS** |
| `TC-AUTH-07` | Guest Route Protection | Authenticated session | 1. Sign in as partner.<br>2. Navigate to `/login`. | System detects existing session and redirects user to `/partner/dashboard`. | High | **PASS** |

---

### Module 3: Partner Portal Workflows (`TC-PART`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-PART-01` | Partner Dashboard Rendering | Signed in as Partner | 1. Navigate to `/partner/dashboard`.<br>2. Verify KPI cards, YTD sales, quick actions. | Dashboard renders sales KPIs, active tier status, and quick links. | High | **PASS** |
| `TC-PART-02` | Partner Leads Management | Signed in as Partner | 1. Navigate to `/partner/leads`.<br>2. Verify leads list and 'New Lead' button. | Leads list renders; search input and modal creation buttons active. | High | **PASS** |
| `TC-PART-03` | Partner Opportunities Pipeline | Signed in as Partner | 1. Navigate to `/partner/opportunities`.<br>2. Verify pipeline stages and deal values. | Opportunities view renders stages (prospecting, proposal, negotiation). | High | **PASS** |
| `TC-PART-04` | Partner Deal Registration | Signed in as Partner | 1. Navigate to `/partner/deals`.<br>2. Verify registered deals table and registration CTA. | Registered deals displayed with protection status and submission drawer. | High | **PASS** |
| `TC-PART-05` | Partner Customers List | Signed in as Partner | 1. Navigate to `/partner/customers`.<br>2. Verify customer accounts and status badges. | Customer accounts displayed with active subscription status. | High | **PASS** |
| `TC-PART-06` | Partner Wholesale Catalog | Signed in as Partner | 1. Navigate to `/partner/products`.<br>2. Verify retail price, partner price, and commission %. | Catalog displays partner-specific wholesale pricing and commission margins. | High | **PASS** |
| `TC-PART-07` | Partner Commissions Tracker | Signed in as Partner | 1. Navigate to `/partner/commissions`.<br>2. Verify commission breakdown (pending/paid). | Commissions view renders earned revenue, types (one-time/recurring), and status. | High | **PASS** |
| `TC-PART-08` | Partner Payouts View | Signed in as Partner | 1. Navigate to `/partner/payouts`.<br>2. Verify payout threshold and history. | Payouts view displays threshold progress bar and payout records. | High | **PASS** |
| `TC-PART-09` | Partner Referrals Tracking | Signed in as Partner | 1. Navigate to `/partner/referrals`.<br>2. Verify referral link, code, and event counts. | Displays unique referral URL, code, clicks, leads, and conversion analytics. | High | **PASS** |
| `TC-PART-10` | Partner Academy & Courses | Signed in as Partner | 1. Navigate to `/partner/academy`.<br>2. Verify courses list and track progress. | Academy lists 7 courses across Sales, Implementation, and Technical tracks. | High | **PASS** |
| `TC-PART-11` | Partner Certifications View | Signed in as Partner | 1. Navigate to `/partner/certifications`.<br>2. Verify awarded certificates. | Displays earned certifications and track prerequisites. | High | **PASS** |
| `TC-PART-12` | Partner Support Ticket Portal | Signed in as Partner | 1. Navigate to `/partner/support`.<br>2. Verify ticket list and creation button. | Partner support portal renders active tickets and allows new ticket creation. | High | **PASS** |
| `TC-PART-13` | Partner Quota & Performance | Signed in as Partner | 1. Navigate to `/partner/performance`.<br>2. Verify sales progress vs annual tier target. | Displays target attainment bar, tier status, and quarterly breakdown. | High | **PASS** |

---

### Module 4: Admin & Super Admin Console (`TC-ADM`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-ADM-01` | Admin Dashboard KPIs | Signed in as Super Admin | 1. Navigate to `/admin/dashboard`.<br>2. Verify network revenue, partner count, charts. | Dashboard renders high-level KPI stat cards and Recharts distribution. | High | **PASS** |
| `TC-ADM-02` | Partner Applications Review | Signed in as Super Admin | 1. Navigate to `/admin/applications`.<br>2. Verify application list and screening scores. | Displays applicant list, deterministic screening score, and review actions. | High | **PASS** |
| `TC-ADM-03` | Partner Directory Management | Signed in as Super Admin | 1. Navigate to `/admin/partners`.<br>2. Verify partner table, tier badges, suspension controls. | Lists all partners with tier filters, status badges, and management drawers. | High | **PASS** |
| `TC-ADM-04` | Partner Tiers Configuration | Signed in as Super Admin | 1. Navigate to `/admin/tiers`.<br>2. Verify 5 tiers and margin configuration controls. | Renders 5 configurable tiers with commission rates and target settings. | High | **PASS** |
| `TC-ADM-05` | Deal Registration Review & Approvals | Signed in as Super Admin | 1. Navigate to `/admin/deals`.<br>2. Verify deal registrations and status filters. | Displays deal registrations, approval buttons, and conflict check indicators. | High | **PASS** |
| `TC-ADM-06` | Products & Pricing Management | Signed in as Super Admin | 1. Navigate to `/admin/products` and `/admin/pricing`.<br>2. Verify catalog editing controls. | Renders 32 products, category assignments, and tier pricing matrix. | High | **PASS** |
| `TC-ADM-07` | Commissions & Payouts Processing | Signed in as Super Admin | 1. Navigate to `/admin/commissions` and `/admin/payouts`.<br>2. Verify approval & batching controls. | Allows reviewing commissions, reversing invalid amounts, and batching payouts. | High | **PASS** |
| `TC-ADM-08` | MDF & Incentives Management | Signed in as Super Admin | 1. Navigate to `/admin/mdf` and `/admin/incentives`.<br>2. Verify fund requests and bonus rules. | Displays marketing fund applications and quarterly sales bonus tiers. | High | **PASS** |
| `TC-ADM-09` | Territories & Exclusivity | Signed in as Super Admin | 1. Navigate to `/admin/territories`.<br>2. Verify regional models (exclusive/preferred). | Displays geographic territory assignments and exclusivity thresholds. | High | **PASS** |
| `TC-ADM-10` | Audit Trail Verification | Signed in as Super Admin | 1. Navigate to `/admin/audit-logs`.<br>2. Verify row-level audit records. | Audit logs display actor, action, table entity, and timestamp. | High | **PASS** |
| `TC-ADM-11` | System Settings & SLA Terms | Signed in as Super Admin | 1. Navigate to `/admin/settings`.<br>2. Verify deal protection days and SLA commitments. | Displays configurable settings (90-day protection, payout minimums, SLA terms). | High | **PASS** |
| `TC-ADM-12` | Staff Roles & Permissions | Signed in as Super Admin | 1. Navigate to `/admin/admin-users` and `/admin/roles`.<br>2. Verify DB-driven RBAC matrix. | Super Admin can assign staff roles (Partner Manager, Sales Manager, etc.). | Critical | **PASS** |

---

### Module 5: Customer Portal (`TC-CUST`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-CUST-01` | Customer Subscriptions View | Signed in as Customer | 1. Navigate to `/customer/dashboard`.<br>2. Verify active product subscriptions and renewal dates. | Displays active enterprise subscription, renewal date, and license status. | High | **PASS** |
| `TC-CUST-02` | Customer Support Portal | Signed in as Customer | 1. Navigate to `/customer/support`.<br>2. Verify ticket list and 'New Ticket' button. | Renders customer support interface and ticket creation modal. | High | **PASS** |
| `TC-CUST-03` | Customer Profile View | Signed in as Customer | 1. Navigate to `/customer/profile`.<br>2. Verify account details. | Displays customer company name, contact email, and linked partner info. | Medium | **PASS** |

---

### Module 6: Partner Application Form Validation (`TC-FORM`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-FORM-01` | Required Fields Validation | Guest on `/apply` | 1. Submit empty form.<br>2. Verify validation messages. | Multiple 'Required' error labels appear on empty required inputs. | High | **PASS** |
| `TC-FORM-02` | Invalid Email Handling | Guest on `/apply` | 1. Enter invalid email syntax.<br>2. Submit form.<br>3. Verify validation feedback. | HTML5 form validation intercepts submission; custom React error not rendered due to missing `noValidate`. | Medium | **FAIL (DEF-01)** |
| `TC-FORM-03` | Short Password Validation | Guest on `/apply` | 1. Enter password < 8 chars.<br>2. Submit form. | Displays error: 'At least 8 characters'. | High | **PASS** |
| `TC-FORM-04` | Tier Query Param Preselection | Guest on `/apply?tier=certified` | 1. Open `/apply?tier=certified`.<br>2. Verify selected tier banner. | Displays 'Applying as DS Certified Partner' badge automatically. | High | **PASS** |

---

### Module 7: Security & Safe RBAC Isolation (`TC-SEC`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-SEC-01` | Unauthenticated Admin Access Denial | Unauthenticated | 1. Request `/admin/dashboard`. | Request blocked; redirected to `/login`. | Critical | **PASS** |
| `TC-SEC-02` | Unauthenticated Partner Access Denial | Unauthenticated | 1. Request `/partner/dashboard`. | Request blocked; redirected to `/login`. | Critical | **PASS** |
| `TC-SEC-03` | Unauthenticated Customer Access Denial | Unauthenticated | 1. Request `/customer/dashboard`. | Request blocked; redirected to `/login`. | Critical | **PASS** |
| `TC-SEC-04` | Horizontal Privilege: Partner to Admin | Signed in as Partner | 1. Direct navigate to `/admin/dashboard`. | Blocked by ProtectedRoute; redirected to `/partner/dashboard`. | Critical | **PASS** |
| `TC-SEC-05` | Horizontal Privilege: Partner to Customer | Signed in as Partner | 1. Direct navigate to `/customer/dashboard`. | Blocked by ProtectedRoute; redirected to `/partner/dashboard`. | Critical | **PASS** |
| `TC-SEC-06` | Horizontal Privilege: Customer to Partner | Signed in as Customer | 1. Direct navigate to `/partner/dashboard`. | Blocked by ProtectedRoute; redirected to `/customer/dashboard`. | Critical | **PASS** |
| `TC-SEC-07` | Horizontal Privilege: Customer to Admin | Signed in as Customer | 1. Direct navigate to `/admin/dashboard`. | Blocked by ProtectedRoute; redirected to `/customer/dashboard`. | Critical | **PASS** |

---

### Module 8: API & PostgREST Endpoints (`TC-API`)

| ID | Title | Preconditions | Test Steps | Expected Result | Priority | Status |
|---|---|---|---|---|:---:|:---:|
| `TC-API-01` | Public API: Partner Tiers | None | `GET /rest/v1/partner_tiers?select=*` | HTTP 200 OK; returns array of 5 tier objects. | High | **PASS** |
| `TC-API-02` | Public API: Product Catalog | None | `GET /rest/v1/products?select=*,category:product_categories(*)&is_active=eq.true` | HTTP 200 OK; returns 32 active product records. | High | **PASS** |
| `TC-API-03` | Public API: Partner Directory View | None | `GET /rest/v1/partner_directory?select=*` | HTTP 200 OK; returns public directory view without exposing financial columns. | High | **PASS** |
| `TC-API-04` | Auth API: Token Rejection on Invalid Creds | None | `POST /auth/v1/token?grant_type=password` with bad password | HTTP 400 Bad Request; returns error description. | High | **PASS** |
| `TC-API-05` | RLS Enforcement: Partner Audit Log Access | Partner token | `GET /rest/v1/audit_logs?select=*` | HTTP 200 with 0 rows (RLS filter) or 401/403. Partner cannot read audit trail. | Critical | **PASS** |
| `TC-API-06` | RLS Access: Super Admin Audit Log Access | Super Admin token | `GET /rest/v1/audit_logs?select=*` | HTTP 200 OK with full audit log array. | Critical | **PASS** |
| `TC-API-07` | Tenant Isolation: Lead Scoping | Partner token | `GET /rest/v1/leads?select=*` | HTTP 200 OK; returns only leads matching authenticated `partner_id`. | Critical | **PASS** |
