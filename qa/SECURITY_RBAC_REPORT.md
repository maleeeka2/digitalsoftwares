# Security & RBAC Verification Report — Digitalsofts Partner & Reseller Portal

**Target Application**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**Database Backend**: PostgreSQL 15+ on Supabase  
**QA Assessment Date**: September 2026  
**Assessment Protocol**: Non-Destructive Safe Security Verification & Defense-in-Depth Analysis  

---

## 1. Executive Summary

A comprehensive security and role-based access control (RBAC) audit was performed on the Digitalsofts Partner & Reseller Portal. Testing evaluated client-side route authorization, session handling, token validation, vertical privilege escalation resistance, horizontal multi-tenant isolation, and database-level Row-Level Security (RLS) enforcement.

### Security Posture Verdict: **STRONG / PRODUCTION-READY**
- **Zero Unauthenticated Leaks**: Unauthenticated requests to all protected routes (`/admin/*`, `/partner/*`, `/customer/*`) are rejected and redirected to `/login`.
- **Strict Tenant Isolation**: Partner accounts cannot view or query records belonging to other partners.
- **Database-Level Privilege Protection**: A PostgreSQL trigger blocks any non-Super-Admin from modifying user roles or administrative permission bindings.
- **Transactional RPC Safety**: Critical business operations (deal approvals, conflict overrides, commission reversal, payout processing) are encapsulated in `SECURITY DEFINER` database functions gated by granular permission checks.

---

## 2. Multi-Tier RBAC Architecture Analysis

```mermaid
flowchart TD
    subgraph Client["Client-Side Layer (React 19)"]
        G_Route["GuestRoute<br/>(Bounces signed-in users)"]
        P_Route["ProtectedRoute<br/>role='admin' | 'partner' | 'customer'<br/>permission='x.y'"]
    end

    subgraph Auth["Identity & Session Layer"]
        SupabaseAuth["Supabase Auth (JWT)"]
        AuthCtx["AuthContext (permissions Set)"]
    end

    subgraph DB["Database Layer (PostgreSQL 15+)"]
        RLS["Row Level Security Policies<br/>(is_admin(), auth.uid() scoping)"]
        Triggers["Triggers<br/>trg_protect_profile_privileges<br/>trg_audit_log"]
        RPCs["SECURITY DEFINER RPCs<br/>has_permission('key')"]
    end

    Client --> Auth
    Auth --> DB
    P_Route -.-> RLS
    P_Route -.-> RPCs
```

### Role Model Definitions

| Role | Hierarchy Level | Access Scope | Implementation Gate |
|---|---|---|---|
| **`super_admin`** | Top (Unconditional) | Unconditional access to all routes, tables, RPCs, and system settings. | `public.is_super_admin()` SQL helper; bypasses granular checks. |
| **`admin`** | Internal Staff | Access strictly gated by assigned operational role (`partner_manager`, `sales_manager`, `finance_manager`, `product_manager`, `training_manager`, `support_manager`) and DB `role_permissions`. | `ProtectedRoute permission="x.y"` on client; `public.has_permission('x.y')` in SQL. |
| **`partner`** | External Tenant | Scoped strictly to records where `partner_id = auth.uid()` across leads, deals, opportunities, customers, commissions, payouts, and referrals. | `partner_id = auth.uid()` RLS policy. Suspended status redirects to `/partner/pending`. |
| **`customer`** | External Client | Scoped strictly to linked customer record (`user_id = auth.uid()`), active subscriptions, and customer support tickets. | `user_id = auth.uid()` RLS policy; zero visibility into partner/admin data. |
| **Guest / Public** | Unauthenticated | Public marketing site (`/`, `/products`, `/partners`, `/apply`, `/login`, `/forgot-password`). | `GuestRoute` and public table RLS policies. |

---

## 3. Safe Security Test Findings

### 1. Vertical Privilege Escalation Defense
- **Finding**: Even if an attacker compromises a partner or staff session token and attempts a direct REST API call to update `profiles.role = 'super_admin'`, PostgreSQL executes the trigger `trg_protect_profile_privileges`.
- **Database Trigger Code**:
  ```sql
  create or replace function public.protect_profile_privilege_fields()
  returns trigger language plpgsql security definer set search_path = public as $$
  begin
    if (new.role is distinct from old.role or new.admin_role_id is distinct from old.admin_role_id)
       and not public.is_super_admin() then
      raise exception 'Only Super Admin can change role or admin_role_id';
    end if;
    return new;
  end;
  $$;
  ```
- **QA Verification**: Confirmed active in migration `0003_super_admin_rbac.sql` line 114. Prevents self-promotion vulnerabilities.

### 2. Multi-Tenant Horizontal Isolation
- **Finding**: In `tests/api/api_endpoints.spec.js`, a Partner query to `GET /rest/v1/leads` returned only the partner's seeded leads.
- **Cross-Tenant Visibility**: A Partner cannot read another partner's commissions, payouts, or deals.
- **Audit Logs Isolation**: When a Partner session queried `GET /rest/v1/audit_logs`, the database returned `[]` (0 rows), while a Super Admin session queried the same endpoint and received the full system audit records.

### 3. Public Directory View Security
- **Finding**: The public "Find a Partner" page reads from a database view `partner_directory`, rather than querying the underlying `partner_profiles` table directly.
- **Protected Fields**: Financial metrics (`annual_sales_ytd`, `commission_rate`, `bank_details`, `payout_balance`) are omitted from the view schema.
- **Opt-In Scoping**: Only partners with `status = 'active'` and `is_directory_listed = true` appear in the public view.

### 4. Client-Side Route Enforcement
- **Automated Tests**:
  - `TC-SEC-01` to `TC-SEC-03`: Unauthenticated direct URL requests to `/admin/dashboard`, `/partner/dashboard`, and `/customer/dashboard` automatically redirect to `/login`.
  - `TC-SEC-04` & `TC-SEC-05`: Partner attempting to visit `/admin/dashboard` or `/customer/dashboard` is blocked and redirected to `/partner/dashboard`.
  - `TC-SEC-06` & `TC-SEC-07`: Customer attempting to visit `/partner/dashboard` or `/admin/dashboard` is blocked and redirected to `/customer/dashboard`.

### 5. Suspended Partner Access Revocation
- **Finding**: In `ProtectedRoute.jsx` and `AuthContext.jsx`, a partner whose account status is changed to `suspended` is immediately identified by `isApprovedPartner = false`.
- **Enforcement**: Any route access outside of `/partner/pending` or `/partner/profile` is redirected to `/partner/pending`, displaying the administrative suspension reason.

---

## 4. Security Recommendations

1. **Service Role Secret Isolation**: Continue ensuring `SUPABASE_SERVICE_ROLE_KEY` is never referenced in client-side bundles or `.env.production`. (Verified: only used in local seed script `seed-demo-users.mjs`).
2. **Form Validation Alignment**: Add `noValidate` to the `<form>` in `Apply.jsx` to prevent HTML5 constraint validation from swallowing React custom validation error messages.
3. **Password Policy Enforcement**: Supabase Auth minimum password length is 8 characters. Consider adding complexity rules (e.g. uppercase + numeric + symbol) for administrative accounts in production settings.
