# QA Scope & Testing Limitations — Digitalsofts Partner & Reseller Portal

**Target Application**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**Assessment Date**: September 2026  
**QA Responsibility**: Quality Assurance, Automation & Defect Documentation  

---

## 1. Overview of QA Boundaries

This document formalizes the boundaries, safety constraints, and technical limitations governing the SQA assessment conducted against the live production deployment of the Digitalsofts Partner & Reseller Portal.

In accordance with strict Software Quality Assurance ethical guidelines:
- **No Destructive Operations**: No production records (customer contracts, active partner profiles, historical commission ledgers, financial payout records) were deleted, corrupted, or permanently altered during testing.
- **No Developer Code Modifications**: SQA did not alter developer source code, application repositories, or database triggers.

---

## 2. Specific Identified Limitations

### 1. Email Delivery Verification (SMTP Rails)
- **Constraint**: Verification of actual inbound inbox delivery of Supabase Auth password reset links (`/reset-password?token=...`) and partner application receipt emails was limited to testing the application-layer dispatch trigger.
- **Rationale**: Direct verification of external email inboxes requires dedicated test inbox APIs (e.g. Mailosaur/Mailgun test domains) not pre-configured in the test environment.

### 2. Finance & Live Payout Operations
- **Constraint**: While functional test coverage of the Finance and Payout subsystem is **substantially complete** (covering `/partner/payouts`, `/admin/commissions`, `/admin/payouts`, minimum threshold enforcement of PKR 5,000 / USD 50, and RBAC route protection), live financial mutation execution was **intentionally limited**.
- **Rationale**: 
  1. Submitting real destructive `reverse_commission` mutations on historical customer records (e.g., `Al-Karam Retail Group` PKR 300,000) or executing bulk `record_payout` batch runs on live payable ledgers would permanently alter production accounting and audit history.
  2. The application implements an internal B2B commission clearing and direct bank transfer batching model rather than an on-demand B2C consumer wallet (`/wallet` and `/super-admin/withdrawals` routes do not exist and return 404). External automated clearing house (1Link/Raast) API rails are outside the client build.

### 3. Load & Stress Limits
- **Constraint**: Performance testing was strictly capped at **10 concurrent Virtual Users (VUs)** with a maximum allowed burst of 50 VUs.
- **Rationale**: Stress testing (> 100 VUs) or spike testing against a live production database instance without explicit infrastructure provisioning risks causing unexpected rate-limiting or service disruption.

### 4. Admin Account Creation Constraint
- **Constraint**: Super Admin cannot create brand-new Supabase Auth user accounts directly from the front-end Admin UI without service-role credentials.
- **Rationale**: The client-side application intentionally does not hold `SUPABASE_SERVICE_ROLE_KEY` for security reasons. New users must register through `/apply` or `/login` signup flows before being promoted by a Super Admin in `/admin/admin-users`.

### 5. Multi-Device Physical Browser Coverage
- **Constraint**: Automated E2E testing was executed on desktop Chromium (1280x720 and responsive viewports). Physical iOS / Android hardware testing was not performed within this automated CLI test cycle.
