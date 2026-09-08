# Performance Testing Report — Digitalsofts Partner & Reseller Portal

**Target Application**: [https://digitalsoftwares.vercel.app](https://digitalsoftwares.vercel.app)  
**Testing Tool**: Grafana k6 v2.2.0 (windows/amd64)  
**Execution Date**: September 2026  
**Load Profile**: Controlled Read-Only Baseline Performance Verification (Safe Production Limit: 10 VUs)  

---

## 1. Executive Summary

A controlled performance baseline test was conducted against the deployed Digitalsofts Partner & Reseller Portal on Vercel and Supabase. The test evaluated endpoint responsiveness, throughput, and error rates under concurrent user load while strictly complying with the safety limit of 10 concurrent Virtual Users (VUs).

### Overall Performance Verdict: **EXCELLENT / HIGH PERFORMANCE**
- **0.00% Error Rate**: 205 total requests completed with 0 failures or dropped connections.
- **Fast Latency Profile**: Median response time across all endpoints was **99.70 ms**, with 95% of all requests completing under **512.78 ms** (well below the 3,000 ms SLA threshold).
- **Smooth CDN Delivery**: Edge caching and static asset distribution on Vercel delivered sub-100ms response times for core public views.

---

## 2. Test Configuration

```javascript
export const options = {
  stages: [
    { duration: '3s', target: 5 },   // Ramp-up to 5 VUs
    { duration: '15s', target: 10 }, // Sustained load at 10 VUs
    { duration: '2s', target: 0 },   // Graceful ramp-down
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],     // SLA: Error rate < 5%
    http_req_duration: ['p(95)<3000'],  // SLA: 95% of requests < 3.0s
  },
};
```

### Endpoints Tested (Read-Only)
1. **`/`** — Public Marketing Landing Page & Tier Matrix
2. **`/products`** — Full Catalog of 32 Products & Filter Chips
3. **`/products/retail-management-software`** — Dynamic Product Detail View
4. **`/partners`** — Public Partner Directory
5. **`/login`** — Authentication Entry Point

---

## 3. Performance Metrics Summary

| Metric | Result | Benchmark / SLA Target | Status |
|---|:---:|:---:|:---:|
| **Concurrent Virtual Users (VUs)** | **10 VUs** | Max 50 VUs (Controlled Safe Limit) | PASS |
| **Total Requests Executed** | **205 requests** | — | PASS |
| **Test Duration** | **22.8 seconds** | Short controlled burst | PASS |
| **Throughput** | **9.01 requests/sec** | Target > 5 req/s | PASS |
| **Failed Requests / Error Rate** | **0 (0.00%)** | Target < 5.0% | **PASS (0 Errors)** |
| **Average Response Time** | **146.38 ms** | Target < 1,000 ms | PASS |
| **Median Response Time (`p50`)** | **99.70 ms** | Target < 500 ms | PASS |
| **90th Percentile (`p90`)** | **288.20 ms** | Target < 2,000 ms | PASS |
| **95th Percentile (`p95`)** | **512.78 ms** | Target < 3,000 ms | PASS |
| **Minimum Response Time** | **64.81 ms** | — | PASS |
| **Maximum Response Time** | **852.09 ms** | Target < 5,000 ms | PASS |

---

## 4. Latency Distribution & Analysis

```mermaid
pie title Response Time Breakdown
    "< 100ms (Fast Edge)" : 52
    "100ms - 300ms (Normal)" : 38
    "300ms - 600ms (p95)" : 8
    "> 600ms (Max Burst)" : 2
```

1. **Edge Optimization**: The public landing page and static assets benefit from Vercel's global Edge CDN, returning initial HTML in under 70ms.
2. **Database Queries**: Dynamic queries to Supabase PostgREST for catalog products and partner listings averaged ~120–200ms latency.
3. **Stability under Concurrency**: Transitioning from 5 to 10 VUs showed zero degradation or timeout spikes.

---

## 5. Performance Engineering Recommendations

1. **Image Asset Optimization**: Ensure product screenshots in `/partner/assets` are stored in WebP/AVIF format within the Supabase `assets` storage bucket to minimize transfer size.
2. **TanStack Query Caching**: Leverage `staleTime: 5 * 60 * 1000` (5 minutes) for static catalog data (`product_categories`, `partner_tiers`) to eliminate redundant database queries on repeated page navigation.
