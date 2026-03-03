# Testing and QA

## Purpose
Define the current validation posture and provide a practical QA process for reviewer confidence.

## Current State
Automated test coverage is currently concentrated in frontend cart normalization logic. Backend automated route/service testing is limited.

## Automated Coverage Snapshot

### Frontend
- Existing tests:
  - `frontend/src/store/cartStore.test.js`
- Covered behavior includes:
  - cart item shape validation
  - malformed item filtering
  - quantity normalization
  - duplicate merge behavior
  - defensive total calculation with malformed state

### Backend
- `backend/package.json` defines `node --test` command.
- No substantial backend test suite currently present for key modules/routes.

## Test Strategy by Layer

### Unit Tests (Recommended Expansion)
- Backend:
  - Auth schema/service validation and credential errors.
  - Cart schema/service update/remove edge handling.
  - AI deterministic parser intent extraction and edge phrases.
  - Checkout validation and total calculation.
- Frontend:
  - Auth store/hook transitions.
  - Cart sync behavior on signin/signout transitions.
  - AI payload builder/state transitions.

### Integration Tests (Recommended Expansion)
- API route-level tests against a test DB:
  - Auth lifecycle.
  - Cart CRUD and hydration shape.
  - Checkout transaction behavior.
  - AI endpoint with deterministic parser path.

### End-to-End Tests (Recommended Expansion)
- Browser-driven flows:
  - signup/signin -> browse -> add -> checkout.
  - guest cart -> signin -> merge/sync validation.
  - AI command success and clarification loop.

## Manual QA Checklist

## Auth Flows
- Signup with valid username/password returns 201 and establishes session.
- Signup with duplicate username returns 409.
- Signin with invalid credentials returns 401.
- Signout clears session; protected routes return 401 afterward.
- Page refresh maintains auth state for active session.

## Product Browsing
- Product list loads with count and cards.
- Search query updates results.
- Category filter narrows results.
- Min/max price filters apply.
- Sort modes change ordering.
- Pagination next/previous works.
- Product detail route handles valid and invalid IDs.

## Cart Updates and Persistence
- Guest cart add/update/remove works.
- Cart totals reflect quantity/price changes.
- Guest cart captured on signin and synced to server.
- Signout resets to guest mode and clears server-bound view.

## Checkout Success/Failure
- Checkout form validates required fields.
- Valid checkout creates order and redirects confirmation page.
- Empty cart checkout attempt fails with clear error.
- Post-checkout cart is empty.
- User profile gets updated with checkout customer data.

## AI Intent Coverage
- `add` command adds item.
- `remove` command removes matching cart item.
- `update`/`set` command changes quantity.
- `increase`/`decrease` command adjusts quantity.
- Browse-style command returns suggestions.
- Ambiguous command triggers clarification (`ASK_CLARIFY`).
- Checkout command without details triggers `COLLECT_CUSTOMER_DETAILS`.
- Rapid AI requests trigger rate-limit response.

## Regression Checklist Before Submission
- Run frontend tests:
```bash
npm --prefix frontend run test
```
- Run frontend lint:
```bash
npm --prefix frontend run lint
```
- Smoke test backend health + key endpoints.
- Complete manual QA checklist above for critical flows.
- Confirm environment docs still match actual env usage in code.

## Defect Reporting Template
Use this template for issues found during QA:

```md
Title:
Severity: (Critical/High/Medium/Low)
Environment: (Local Docker / Local Native)
Area: (Auth / Products / Cart / Checkout / AI / Infra)

Steps to Reproduce:
1.
2.
3.

Expected Result:

Actual Result:

Evidence:
- Request/response payload
- Screenshot/log excerpt
- requestId (if API error)

Suspected Module(s):

Status:
```

## Known Gaps
- Backend regression risk is higher due to limited automated coverage.
- No formal performance/load test suite yet.
- No production telemetry to quantify real-world reliability metrics.
