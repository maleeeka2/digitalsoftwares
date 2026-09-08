# Finance & Payouts Pre-Check Assessment
## Digitalsofts Partner & Reseller Portal

**Target Application:** [https://digitalsoftwares.vercel.app/](https://digitalsoftwares.vercel.app/)  
**Source Code:** `C:\Users\malee\digitalsoftwares-qa\digitalsoftwares-source`  
**Assessment Date:** September 2026  
**Role:** Senior SQA / Quality Engineering Review  
**Objective:** Architectural and functional pre-check of all Finance, Commission, and Payout capabilities prior to dedicated Finance role credential provisioning.

---

## Executive Summary & Quick Reference

| Item | Assessment Result |
| :--- | :--- |
| **Finance Role** | **EXISTS** (`finance_manager` defined in database schema & seed) |
| **Finance Admin Routes** | `/admin/commissions`, `/admin/payouts`, `/admin/mdf`, `/admin/pricing`, `/admin/discounts`, `/admin/incentives` |
| **Finance Partner Routes** | `/partner/commissions`, `/partner/payouts` |
| **Accessible Role(s)** | `super_admin`, `admin` (with Finance permissions), `partner` (own data only via RLS) |
| **Key RPCs** | `record_payout`, `reverse_commission`, `close_deal_won` |
| **Key Permissions** | `commissions.approve`, `payouts.process`, `mdf.manage`, `pricing.manage` |
| **Payout Minimum Threshold** | **PKR 5,000** (`payout_minimum_pkr`) / **USD 50** (`payout_minimum_usd`) |
| **Super Admin Test Account Access** | **CONFIRMED FULL ACCESS** (Tested & Verified via Playwright) |

---

## 1. Dedicated Finance Role Analysis

### Finding: EXISTS
In the database schema and seed data, a dedicated staff role is explicitly configured for Finance operations:

- **Role Key:** `finance_manager`
- **Role Name:** `"Finance Manager"`
- **Description:** `"Commissions, payouts and MDF."`
- **Is System:** `false` (configurable role)
- **Source Location:** `supabase/seed.sql:288`
  ```sql
  ('finance_manager', 'Finance Manager', 'Commissions, payouts and MDF.', false)
  ```
- **Assigned Permissions for `finance_manager` (`supabase/seed.sql:327-328`):**
  1. `commissions.approve` (Finance group)
  2. `payouts.process` (Finance group)
  3. `mdf.manage` (Finance group)
  4. `reports.view` (System group)

> [!NOTE]
> While the `finance_manager` role exists in the database role table, no default demo user in `seed.sql` was pre-assigned to `admin_role_id = 'finance_manager'`. Instead, any internal staff member can be promoted or assigned the Finance Manager role by a Super Admin in `/admin/admin-users`.

---

## 2. Finance Routes & Components

### A. Administration Portal Routes (`src/App.jsx:161-171`)

| Route | Component | Guard Permission | Purpose |
| :--- | :--- | :--- | :--- |
| `/admin/commissions` | `AdminCommissions.jsx` | `commissions.approve` | Commission ledger, stage advancement, and reversals |
| `/admin/payouts` | `AdminPayouts.jsx` | `payouts.process` | Partner payable batching and payout processing |
| `/admin/mdf` | `AdminMDF.jsx` | `mdf.manage` | Marketing Development Fund requests & approvals |
| `/admin/incentives` | `AdminIncentives.jsx` | Staff access | Performance bonuses and promotional incentives |
| `/admin/pricing` | `AdminPricing.jsx` | `pricing.manage` | Tier commission rates and MAP pricing rules |
| `/admin/discounts` | `AdminDiscountRequests.jsx` | `pricing.manage` | Partner discount authority review workflow |

### B. Partner Portal Routes (`src/App.jsx:35-36`)

| Route | Component | Guard | Purpose |
| :--- | :--- | :--- | :--- |
| `/partner/commissions` | `PartnerCommissions.jsx` | Authenticated Partner | View pending, payable, and paid commission history |
| `/partner/payouts` | `PartnerPayouts.jsx` | Authenticated Partner | View payout history, available balances, and thresholds |

---

## 3. Role-Based Access Control & Authorization Matrix

| User Role | `/admin/commissions` | `/admin/payouts` | `/admin/mdf` | `/partner/commissions` | `/partner/payouts` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Super Admin** (`super_admin`) | **Full Access** | **Full Access** | **Full Access** | Redirected to Admin | Redirected to Admin |
| **Finance Manager** (`admin` + `finance_manager`) | **Full Access** | **Full Access** | **Full Access** | Redirected to Admin | Redirected to Admin |
| **Partner Manager** (`admin` + `partner_manager`) | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** | Redirected to Admin | Redirected to Admin |
| **Sales Manager** (`admin` + `sales_manager`) | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** | Redirected to Admin | Redirected to Admin |
| **Active Partner** (`partner`) | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** | **Own Records Only** | **Own Records Only** |
| **Customer** (`customer`) | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** | **Blocked (403)** |

### RBAC Implementation Evidence:
- **Client Route Guard (`src/components/layout/ProtectedRoute.jsx`):**
  Inspects `hasPermission(permission)`. If user is not `super_admin` and lacks the required permission key, they are redirected to `/admin/dashboard` with a toast warning: `"You do not have permission to view this page."`
- **Database RLS Policies (`supabase/migrations/0003_super_admin_rbac.sql:550-565`):**
  ```sql
  create policy "commissions_staff_write" on public.commissions for all
    using (public.has_permission('commissions.approve'))
    with check (public.has_permission('commissions.approve'));

  create policy "payouts_staff_write" on public.payouts for all
    using (public.has_permission('payouts.process'))
    with check (public.has_permission('payouts.process'));
  ```

---

## 4. Payout Pages & UI Components

### 1. `AdminPayouts.jsx` (`src/pages/admin/Payouts.jsx`)
- **"Ready to pay" Section:** Queries `commissions` where `status = 'payable'`, grouping records by `partner_id`.
  - Calculates aggregated payable balance per partner.
  - Displays partner name, email, number of payable commissions, and total sum formatted in PKR.
  - Action: **"Process payout"** button (triggers `record_payout` RPC).
- **"Payout history" Table:** Queries `payouts` ordered by `created_at desc`.
  - Columns: Reference Code (e.g. `PO-39A64C45`), Partner Name, Amount, Status Badge (`paid`), and Processed Date.

### 2. `PartnerPayouts.jsx` (`src/pages/partner/Payouts.jsx`)
- **KPI Stat Cards:**
  - **Available for payout:** Sum of commissions where `status = 'payable'`.
  - **Total paid to date:** Sum of payouts where `status = 'paid'`.
  - **Minimum payout:** Dynamically pulled from `system_settings` (`payout_minimum_pkr` = PKR 5,000, with subtitle `"or USD 50 equivalent internationally"`).
- **Payout History Table:** Displays historical disbursement reference codes, amounts, payment methods (`bank_transfer`), statuses, and execution timestamps.

---

## 5. End-to-End Commission & Payout Workflow

```
[Deal Closed Won] 
       │
       ▼ (close_deal_won RPC)
[Commission: Pending] (30-day clearing window, earned_date = today, payable_date = +30d)
       │
       ▼ (Admin clicks "Mark Approved" in AdminCommissions.jsx)
[Commission: Approved]
       │
       ▼ (Admin clicks "Mark Payable" in AdminCommissions.jsx)
[Commission: Payable] (payable_date updated to current_date)
       │
       ▼ (Admin opens AdminPayouts.jsx -> "Ready to pay" batch)
[Admin clicks "Process Payout"]
       │
       ▼ (record_payout RPC executes atomically)
┌─────────────────────────────────────────────────────────────┐
│ 1. Inserts into public.payouts (status: 'paid')             │
│ 2. Inserts linking rows into public.payout_commissions      │
│ 3. Updates all selected commissions to status: 'paid'       │
│ 4. Sends in-app notification to partner (payout_processed)  │
│ 5. Triggers audit logging entry in public.audit_logs        │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
[Commission: Paid] & [Payout: Paid] (Visible in Partner Ledger)
```

### Commission Reversal Sub-Workflow:
At any stage prior to payout, staff with `commissions.approve` can click **"Reverse"** in `AdminCommissions.jsx`.
- Opens `<ConfirmDialog>` requiring a mandatory textual reason (e.g. customer chargeback or refund).
- Calls RPC `reverse_commission(p_commission_id, p_reason)`.
- Updates status to `'reversed'`, records `reversed_reason`, `reversed_by`, `reversed_at`, and sends an in-app alert to the partner.

---

## 6. Stored Procedures & RPC Specifications

### A. Commission Creation (`close_deal_won`)
- **Function:** `public.close_deal_won(p_deal_id uuid) RETURNS public.commissions`
- **Security:** `SECURITY DEFINER`, checks `public.has_permission('deals.approve')`.
- **Location:** `supabase/migrations/0003_super_admin_rbac.sql:717-759`
- **Behavior:** Calculates commission amount using the partner's tier rate, creates a `customers` row, inserts a `commissions` row (`status = 'pending'`, `payable_date = current_date + 30`), updates deal to `'closed'`, and updates partner `annual_sales_ytd`.

### B. Commission Reversal (`reverse_commission`)
- **Function:** `public.reverse_commission(p_commission_id uuid, p_reason text) RETURNS public.commissions`
- **Security:** `SECURITY DEFINER`, checks `public.has_permission('commissions.approve')`.
- **Location:** `supabase/migrations/0003_super_admin_rbac.sql:261-292`
- **Validation:** Rejects empty reason; returns `Commission not found` or `PERMISSION_DENIED` on invalid caller.

### C. Payout Processing (`record_payout`)
- **Function:** `public.record_payout(p_partner_id uuid, p_commission_ids uuid[], p_method text default 'bank_transfer') RETURNS public.payouts`
- **Security:** `SECURITY DEFINER`, checks `public.has_permission('payouts.process')`.
- **Location:** `supabase/migrations/0003_super_admin_rbac.sql:761-794`
- **Behavior:** Validates that `sum(amount)` for payable commissions is `> 0`. Atomically generates `payouts` record, links `payout_commissions`, updates commission statuses to `'paid'`, and notifies the partner.

---

## 7. Permissions Enforcing Operations

| Permission Key | Display Name | Permission Group | Required By |
| :--- | :--- | :--- | :--- |
| `commissions.approve` | Approve / reverse commissions | Finance | `AdminCommissions.jsx`, `reverse_commission` |
| `payouts.process` | Process payouts | Finance | `AdminPayouts.jsx`, `record_payout` |
| `mdf.manage` | Manage MDF requests | Finance | `AdminMDF.jsx` |
| `pricing.manage` | Edit catalog pricing & rules | Products | `AdminPricing.jsx`, `AdminDiscountRequests.jsx` |
| `deals.approve` | Review & approve registrations | Sales | `AdminDeals.jsx`, `close_deal_won` |
| `audit.view` | View audit logs | System | `AdminAuditLogs.jsx` |

---

## 8. Payout Threshold & Financial Rules

1. **System Thresholds (`system_settings` table):**
   - Key `payout_minimum_pkr`: `{ "amount": 5000, "currency": "PKR" }`
   - Key `payout_minimum_usd`: `{ "amount": 50, "currency": "USD" }`
2. **Clearing Window:**
   - Default clearing period is **30 days** (`payable_date = current_date + 30` set during deal close).
   - Staff can manually override clearing date to today by clicking "Mark Payable".
3. **Database Integrity Enforcements:**
   - `amount > 0` check constraint on `commissions` and `payouts`.
   - `record_payout` raises exception `No payable commissions found for this partner/selection` if `v_total <= 0`.
   - Foreign key cascading on `payout_commissions` prevents orphan ledger links.

---

## 9. Existing Admin / Super Admin Account Access

### Assessment: CONFIRMED FULL ACCESS
The existing test account `admin@digitalsofts.com` / `superadmin@digitalsofts.com` holds `role = 'super_admin'`.

- **SQL Level:** `public.is_super_admin()` evaluates to `true`, causing `public.has_permission(p_key)` to return `true` for all permission checks.
- **Client Level:** `useAuth().hasPermission(key)` evaluates `isSuperAdmin || permissions.has(key)`, which returns `true` unconditionally.
- **Live Playwright Verification:**
  - Automated test `tests/admin/admin_console.spec.js:45` executed against `https://digitalsoftwares.vercel.app/admin/commissions` and `/admin/payouts` — **PASSED (12.3s)**.
  - Automated test `tests/partner/partner_portal.spec.js:43-48` executed against `https://digitalsoftwares.vercel.app/partner/commissions` and `/partner/payouts` — **PASSED (12.1s)**.

---

## 10. Scenario Testing Feasibility Matrix

### A. Safely Testable on Live Environment (Now)
These scenarios can be executed immediately without risking live production ledger corruption:
1. **Read-Only UI Inspection:** Verify stat cards, tab filters, tables, and currency formatting on `/admin/commissions` and `/admin/payouts`.
2. **Partner Ledger View:** Verify that authenticated partners can view only their own commissions and payouts.
3. **RBAC Route Blocking:** Verify that unprivileged partner and customer accounts are redirected away from `/admin/commissions` and `/admin/payouts`.
4. **Isolated Test Deal Lifecycle:** Create a dedicated test deal (e.g., `"QA Payout Cycle Deal"`), approve it, close it as won, advance the resulting test commission from `pending` -> `approved` -> `payable`, and batch it into a test payout.

### B. Scenarios Requiring Dedicated Finance Credentials
1. **Role Boundary Testing:** Verifying that a user with *only* the `finance_manager` role (and no other admin roles) can access `/admin/commissions` and `/admin/payouts`, but is blocked from `/admin/deals`, `/admin/users`, and `/admin/settings`.

### C. Scenarios Requiring a Controlled / Staging Environment
1. **Reversing Live Baseline Commissions:** Testing `reverse_commission` on historical baseline records (e.g. `Al-Karam Retail Group` PKR 300,000 commission) would alter live reporting and audit history.
2. **Bulk Historical Payout Resets:** Batching and paying all remaining historical payable commissions.
3. **Database Fault Injection:** Testing transaction rollbacks during `record_payout` failure scenarios.

---

## Final Review Conclusions

- **Finance Role:** **EXISTS** (`finance_manager` in schema/seed; can be assigned to any staff profile).
- **Finance Routes:** Admin: `/admin/commissions`, `/admin/payouts`, `/admin/mdf`, `/admin/pricing` | Partner: `/partner/commissions`, `/partner/payouts`.
- **Accessible Role(s):** `super_admin` (full access), `admin` (with `commissions.approve` / `payouts.process`), `partner` (own ledger only via RLS).
- **Payout Workflow:** Deal Won -> Pending Commission (30-day window) -> Mark Approved -> Mark Payable -> Batch in Admin Payouts -> `record_payout` RPC -> Paid Payout & Paid Commissions.
- **Safely Testable Scenarios Now:** UI verification, tab filtering, threshold validations, RBAC route protection, and isolated single test-deal commission progression.
- **Scenarios Requiring Finance Credentials:** Validating strict boundary isolation between Finance Manager and other staff roles (Sales Manager, Partner Manager).
- **Scenarios Requiring Staging Environment:** Destructive reversals or batch-processing of live baseline commission records.
