import http from 'k6/http';
import { check, sleep } from 'k6';

// Controlled Safe Performance Test for Digitalsofts Partner & Reseller Portal
// Strictly adheres to safety constraints: 10 VUs, short duration, read-only endpoints only.

export const options = {
  stages: [
    { duration: '3s', target: 5 },   // Warm-up to 5 VUs
    { duration: '15s', target: 10 }, // 10 concurrent VUs
    { duration: '2s', target: 0 },   // Ramp-down
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],     // error rate < 5%
    http_req_duration: ['p(95)<3000'],  // p95 < 3s
  },
};

const BASE_URL = 'https://digitalsoftwares.vercel.app';

export default function () {
  const endpoints = [
    '/',
    '/products',
    '/products/retail-management-software',
    '/partners',
    '/login'
  ];

  for (const ep of endpoints) {
    const res = http.get(`${BASE_URL}${ep}`, {
      tags: { name: ep }
    });

    check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 2500ms': (r) => r.timings.duration < 2500,
    });

    sleep(0.5);
  }
}

export function handleSummary(data) {
  return {
    'test-results/k6-summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const metrics = data.metrics;
  const dur = metrics.http_req_duration ? metrics.http_req_duration.values : {};
  const reqs = metrics.http_reqs ? metrics.http_reqs.values : {};
  const fails = metrics.http_req_failed ? metrics.http_req_failed.values : {};
  const vus = metrics.vus_max ? metrics.vus_max.values : {};

  return `
================ PERFORMANCE TEST SUMMARY ================
Total Requests:     ${reqs.count || 0}
Throughput:         ${(reqs.rate || 0).toFixed(2)} req/s
Failed Requests:    ${fails.passes || 0} (${((fails.value || 0) * 100).toFixed(2)}%)
Max VUs:            ${vus.max || 10}

Response Durations:
  Average:          ${(dur.avg || 0).toFixed(2)} ms
  Median:           ${(dur.med || 0).toFixed(2)} ms
  p90:              ${(dur['p(90)'] || 0).toFixed(2)} ms
  p95:              ${(dur['p(95)'] || 0).toFixed(2)} ms
  Min:              ${(dur.min || 0).toFixed(2)} ms
  Max:              ${(dur.max || 0).toFixed(2)} ms
==========================================================
`;
}
