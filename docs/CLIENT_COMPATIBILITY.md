# App, website and Admin compatibility audit

Verified locally on 1 December 2026 after the backend architecture changes. This records source and isolated execution evidence. It does not certify a live payment, real OTP, database transaction, browser session or Android/iOS session.

## Result

The architecture refactor preserved all **272 v1 route registrations**, middleware ordering and **41 complete model definitions** against the local pre-refactor snapshot. Current comparison covers **231 unchanged workflows**, the unchanged authorization/recipient/message prefix of the explicitly queued Admin notification workflow, and 26 private declarations with the actual validator source. **757 reachable controller cases** retain their characterized response/error and first-failure contracts. The separately authorized Redis fallback and queued notification semantics below are intentional changes, not baseline-equivalence claims.

The client inventory parsed **501 source files** and generated **344 HTTP request descriptors** across four projects. These are source call sites and finite route variants, not 344 independent end-to-end scenarios. Dispatching these requests through the real baseline and current Express routers found **zero changed-handler regressions**.

| Project | Parsed source files | Generated requests | Routes matched | Existing unsupported calls |
| --- | ---: | ---: | ---: | ---: |
| RR customer app | 114 | 67 | 66 | 1 |
| RR-Expert consultant app | 87 | 50 | 45 | 5 |
| RR-Web | 164 | 101 | 101 | 0 |
| RR-Admin | 136 | 126 | 121 | 5 |
| Total | 501 | 344 | 333 | 11 |

All 11 unsupported call sites were also unmatched in the baseline backend. Their status is detailed below; the result must not be described as every screen working end to end.

## Integration corrections applied

| Area | Problem | Local correction |
| --- | --- | --- |
| Admin category status | Saga sent PATCH while the existing backend registers DELETE `/api/v1/category/status`. | Saga now calls `deleteAPI` with the existing category query ID. The backend's existing status-toggle behavior and mutation refresh event are retained. No new endpoint was added. |
| Consultant leave requests | Saga imported `get_leave_requests`, which is not exported. | Import and call now use existing `get_leave_request`, targeting `/api/v1/leave-request/current`. |
| Consultant announcements | Old `/api/admin/get-announcement` endpoint and missing toaster import. | Uses existing GET `/api/v1/announcement` and the app's existing toast service. Response and loading/error actions are retained. |
| Website logout | RTK mutation called unregistered `/api/logout`, while callers already cleared local credentials. | Existing mutation/hook names and cache invalidation tags remain; a local `queryFn` completes logout without the failing request. Existing reducer still removes access token, refresh token, name and role and emits the auth-change event. This adds no server-side JWT revocation. |
| Admin sidebar and consultant content saga | Unused imports requested nonexistent `RoutePermissions` and `user_role` exports. | Removed the unused imports. |

Application files changed are the Admin management saga/sidebar, Expert user/content sagas and API route registry, and Web auth API/endpoint registry. These are local edits only.

## Execution coverage

**Backend: 44 passing test groups.** Includes real module linking, model/route equivalence, controller responses, workflow branches, pagination, mocked payment callbacks/webhooks, wallet/follower writes, notification recipient exclusions/deduplication, producer/worker retry/expiry/lifecycle, provider payloads, independent channel-disable switches, shared socket state, caches, scheduled jobs and lifecycle rollback/shutdown. Database/provider calls are substituted with isolated fixtures.

Controller error handling was subsequently aligned with K-API's direct `sendControllerError` catch pattern. All 232 catches now delegate to the shared helper; 3,016 before/after error cases verify expected-error priority, duplicate-entry mappings, invalid-payment status codes and legacy extra/omitted response fields. The original workflow comparison additionally exercises generic catch mappings through the actual helper.

The separately requested Redis integration intentionally changes exchange-rate I/O: reads await Redis, startup reuses an available snapshot, and the subsequently requested K-API fallback returns last-known local rates on missing/invalid/unavailable Redis data, even after expiry. Reads never call the provider; only still-fresh local snapshots may restore Redis using their remaining TTL. A valid provider refresh remains usable locally when Redis persistence fails. Seven additional groups cover Redis/cache/BullMQ infrastructure and currency consumers. Routes, exchange response shapes and pricing formulas remain covered; the original workflow comparison permits only the targeted cache/validation awaits. Both cache owners now live under `infrastructure/cache/`, and the exchange job is `jobs/exchange-rate.job.js`, retaining AT's scheduler lifecycle. The supplied Redis credentials were added only to local `.env`, and a live connection/PING succeeded on 1 December 2026. Live exchange-cache writes/provider refresh remain unverified. See the backend README for grouped env keys and the successful temporary BullMQ job/retry check.

Admin `/notification/users/notify` now enqueues one push job per deduplicated token and returns HTTP 200 with `result.status: "QUEUED"`, `campaign_id` and `queued_count`. Existing recipient metadata remains; immediate success/failure delivery counters were removed. The existing Admin saga displays the queued message and completes without those counters. Queue errors return 503 without direct Firebase fallback. Seven additional groups exercise queue singleton/recovery, job payload/TTL/backoff, transient versus permanent Firebase errors, expiration, worker concurrency/rate limits, application/standalone lifecycle and unchanged legacy Firebase boolean wrappers. No real Admin campaign or Firebase delivery was triggered; the Admin-to-device flow remains unverified.

**Website pagination: 6 passing test groups.** Exercises all 15 existing infinite-query endpoint names, shared RTK cache ownership, page append, failed-page retry, separate filter caches, mutation invalidation, nested facade results and 64 populated/empty/loading/failure render scenarios across 16 consumers.

**Cross-project compatibility: 10 passing test groups.** Covers:

- All reachable local import graphs, including dynamic imports: no missing local files or named exports remain in the inspected entry graphs. The scanner examined 1,621 local import edges; dormant files are reported separately.
- Baseline/current router dispatch for generated HTTP descriptors, with an explicit allowlist of existing unsupported call sites so new missing endpoints fail the check.
- Actual customer/consultant/Admin CRUD transport modules with fake Axios/storage: URL joining, Bearer token formats, request payload identity, multipart headers and successful Admin mutation refresh events.
- Actual native pagination hooks: append/deduplication, retry the failed page, stop at the final page and reset after filter changes.
- Actual Admin pagination hook: retry, append/deduplication, automatic mutation refresh, filtered full-page export and event-listener cleanup.
- Corrected category/leave/announcement sagas: actual canonical method/URL dispatch plus successful and thrown-error response handling.
- Website logout through a real isolated RTK store and the actual credential-clearing reducer.
- Website browser/server transport headers, params and static-policy success/failure handling.
- Admin recipient directory wrapper for both customer and consultant branches and normalized selection results.
- Existing Admin notification saga displays the queue acknowledgement and calls its completion callback without relying on removed delivery totals.

Four generic call sites cannot be assigned a literal URL by the static inventory: Web's policy helper, Admin ReactDatatable feed/export and Admin directory search. Policy and directory wrappers are exercised directly; ReactDatatable passes its configured endpoint to the tested pagination/export adapter. Registry checks additionally inspect referenced URL builders. This does not exhaust every runtime prop/filter combination.

## Existing gaps requiring separate feature decisions

| Existing call | Current caller/reachability | Why it is not certified |
| --- | --- | --- |
| Customer GET `api/customer/get-scheduled-consultation-history` | Legacy Redux saga; no current screen dispatch found. | No baseline/current backend route. Do not replace it with appointment history without establishing the intended response contract. |
| Five consultant `api/puja/*` calls | Legacy Puja saga remains registered, but current navigation has no Puja screens. | This backend has no matching Puja domain. Implementing it is a new feature, not a refactor compatibility correction. |
| Admin GET `api/consultant/get-consultant-leave-request` | `/consultant/leave-request` page dispatches it; page also reads the customer reducer rather than consultant state. | No admin-wide leave-list endpoint exists. The consultant-owned `/leave-request/current` must not be substituted because its ownership/data scope differs. |
| Admin GET `api/consultant/get-consultant-issues` | Routed `/consultant/issues` page dispatches it; page reads customer reducer state. | No matching backend route or Issues data model exists in the inspected backend. |
| Admin GET `api/customer/customer-issues` | `/customer/issues` page exists; its dispatch is commented out. | No matching backend route or Issues data model. The current page does not fetch issues. |
| Admin GET `api/content/get-rating` | Legacy single-rating saga; no page dispatch found. | No matching detail route. Existing rating list/create/update/delete routes are separate contracts. |
| Admin GET `api/management/get-user` | Legacy single-user saga; no page dispatch found. | No matching detail route. Existing Admin list/auth routes are separate contracts. |

The import inventory also identifies 29 missing imports in dormant files, such as old Expert navigation backups/zodiac data, the unused customer EndChatModal and unused Admin translation config. None was reachable from the inspected current entry graphs. They were not deleted or supplied with speculative replacement code.

## Reproduce locally

Run from `RR-Backend` with the current sibling dependencies installed:

```powershell
npm.cmd test
node --experimental-vm-modules scripts/testing/unit/web-api-consolidation.test.cjs
node --experimental-vm-modules scripts/testing/unit/client-compatibility.test.cjs
node --experimental-vm-modules scripts/validation/client-contract-audit.cjs
node scripts/validation/client-import-audit.cjs
```

The checks use the local immutable pre-refactor fixture at `.pagination-qa/backend-architecture/baseline/`. It and the local suites are ignored artifacts, so the snapshot-dependent commands are not guaranteed to exist on a fresh clone. The inventory is written to `.pagination-qa/client-compatibility/api-inventory.json`. Node's experimental VM warning is expected. Test/validation scripts and generated QA output remain ignored according to the repository rules.

## Runtime verification still pending

Before declaring production release acceptance, use authorized test accounts and test-mode providers to exercise login/OTP, role permissions, profile uploads, appointment/report booking, payment completion/cancellation/retry, wallet balances/history, consultation start/end/reconnect, push notifications, Admin filters/status changes and infinite scrolling on actual clients. Verify both successful and denied/error cases and check that one user cannot access another user's data.

This audit did not start the application against MongoDB, make real provider requests, run device/browser E2E tests, execute migrations, operate the server or run Git commands.
