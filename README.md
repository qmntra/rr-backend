# Revive Readings Backend

Production release on 2 December 2026: Backend, Web and Admin are live with production targets; apps remain a separate release. See [deployment and verification record](docs/PRODUCTION_RELEASE_2026-12-02.md) for env handling, rollback locations and live checks.

ESM Node.js, Express, Mongoose and Socket.IO API shared by the customer app, consultant app, website and Admin. Local architecture aligned with the inspected AT-Backend conventions on 1 December 2026. See [AGENTS.md](AGENTS.md) for rules, [docs/SCHEMA.md](docs/SCHEMA.md) for the domain/model inventory and [docs/CLIENT_COMPATIBILITY.md](docs/CLIENT_COMPATIBILITY.md) for cross-project verification, integration fixes and existing gaps.

## Local setup and configuration

Consultant banner control and global app session-strip details: [Happy Hours setup](docs/HAPPY_HOURS_SETUP.md). Admin saves `happy_hours_enabled` through the existing Platform Settings form/API; default is off.

Login tracking: Customer and Consultant store `first_login_source` (`app` / `web`). Customer phone/email OTP verification and consultant login accept optional `source`; native apps send `app`, website sends `web`. A successful login fills it only if absent/null/empty, including existing accounts; subsequent logins and edits preserve it. Historical accounts therefore record their next observed login channel, not a reconstructed original signup source. See [schema tracking contract](docs/SCHEMA.md).

Appointment currency and payment-unit review: [INR/USD flow](docs/APPOINTMENT_CURRENCY.md). Visible website prices now use the viewer's client session/geo currency; appointment prices never borrow a value from the other denomination, and app/web checkout use integer currency subunits.

Reports use their stored INR/USD fields across customer app and website, and reject missing selected-currency payment prices. Website recharge percentages match the app's `+10% extra value` wording. See [report currency](docs/REPORT_CURRENCY.md).

Admin consultation history (`GET /api/v1/consultation/history`, including legacy aliases, pagination and exports) omits the currently unused `requested_data` field from its projection. The stored field and current-consultation request flow remain available for future use; restoring it to Admin history requires adding it back to that endpoint's projection.

From this folder, install with `npm.cmd install`, create a private `.env` from `.env.example`, and use `npm.cmd run dev` or `npm.cmd start`. Starting the application connects the configured MongoDB and initializes jobs/providers; startup is not an offline verification command.

`src/config/env.config.js` remains the environment owner. Its existing application selection expressions are unchanged:

- `APP_TARGET=development` or `production` sets the default target.
- `DB_TARGET`, `URL_TARGET` and `PAYMENT_GATEWAY_TARGET` override their service outside production. `NODE_ENV=production` locks selections to production.
- SMS, WhatsApp and email use independent `MSG91_SMS_ENABLED`, `MSG91_WHATSAPP_ENABLED` and `BREVO_EMAIL_ENABLED` switches, with their existing timeout/template settings.
- `DEBUG_MODE` remains independent and does not enable disabled delivery. Debug OTP responses remain limited to non-production by `OTP_DEBUG_ALLOWED`.

Existing single-URL/database fallbacks and local secret values were retained. Migration configuration is a separate numbered section used only by explicitly invoked tools. Environment variants, the legacy local Firebase service-account file and generated backups/output are ignored. Ignore rules do not remove previously tracked files or history.

## Architecture and completed changes

| Owner | Location and responsibility |
| --- | --- |
| Server | `server.js`: HTTP/socket lifecycle, database connection and shutdown |
| App/bootstrap | `src/core/`: global middleware, version mounts, explicit concrete-job initialization |
| Routes | `src/api/v1/*.routes.js`: methods, paths, child groups and middleware order |
| Controllers | `src/modules/<domain>/controllers/`: Express inputs, service calls and HTTP serialization |
| Services | `src/modules/<domain>/services/`: persistence, pricing, workflows and provider orchestration |
| Validators | `src/modules/<domain>/validators/`: existing input checks and pure normalization |
| Models | `src/modules/<domain>/models/`: one persisted model per kebab-case source file |
| Shared code | `src/shared/`: utilities, response serialization and model registry |
| Infrastructure | `src/infrastructure/`: cache, queue, payment, messaging, Firebase, socket and scheduler adapters |
| Jobs | `src/jobs/`: concrete tasks/schedules |
| Operational tools | Root `scripts/migrations/` and `scripts/maintenance/` |

All 33 domain controllers now delegate 232 implemented workflows to services. The existing OTP service remains a separate authentication responsibility. Thirty-two domains have actual validators; the system-reset domain has no new empty validator scaffold. The two existing logout placeholders remain unchanged.

Services receive explicit inputs such as `requestUser`, `payload`, `filters`, `uploadedFiles`, `geolocation` and `rawPayload`, without Express request/response objects. Deferred checks retain their original workflow positions, including checks after lookup or cleanup. Controller/service entry points follow route order.

`ApiResponseUtils` owns serialization and expected service errors. Controller catches return `sendControllerError(res, error)` directly, following the inspected K-API controller convention; expected-error detection is internal to the helper. Only endpoints with an actual legacy difference supply duplicate-error, status-code or extra-body overrides. `sendResult(..., null)` retains bodies without injecting status. Existing HTTP codes/messages, omitted keys, metadata, duplicate-key mappings and cache headers remain compatible.

Function helpers use default namespaces: CommonUtils, DateUtils, FileUtils, ListPaginationUtils, AdminListPaginationUtils and provider/cache owners. DateUtils retains the existing IST formulas; FileUtils retains synchronous cleanup timing and original destinations. Socket/cache objects retain one state owner. Brevo IDs moved to `infrastructure/messaging/brevo-email.constants.js` without changing values.

Unreferenced Joi placeholders, dormant permission/error modules and comment-only payment adapters were removed. Provider diagnostics no longer log raw provider bodies/errors, consultation push tokens or initial chat payloads; delivery return contracts remain compatible.

## HTTP, access and pagination

`/api/v1`, `/api/v2` and the compatible `/api/*` v1 alias remain. The v1 comparison covers 272 registrations, including health and legacy maintenance responses.

Routes use a main `router` and explicit child groups. Public handlers remain before authentication. Existing authentication, record/role checks, uploads, handler order and authenticated unknown-path fall-through remain intact. Section headings identify responsibilities; existing RR policies determine access. This refactor does not introduce AT's unrelated routes, role policies or product removals.

Pagination uses the existing endpoints. For newly paginated lists, supplying `page` or `limit` enables bounded pagination; omitting both retains the original unpaginated response and full list for installed mobile apps. The shared helper defaults to 10 with a maximum of 50. Existing consultant/blog catalogs keep their original nested `result.data` shape and limits, including the legacy consultant request with `limit=100`. Frontend feed objects never replace the HTTP `result` array. Response metadata, sorting, Admin search, projections and bounded summaries retain their behavior. No alternate feed endpoints were added. See [installed-app coexistence checks](docs/INFINITE_SCROLL_PAGINATION.md#installed-mobile-apps-and-update-coexistence) for coverage and the published-APK verification boundary.

## Startup, schedules and shutdown

After MongoDB connects, ApplicationBootstrap connects Redis, initializes the Admin notification producer, starts its worker when enabled, and then starts these concrete jobs:

| Job | Schedule in Asia/Kolkata | Initial run |
| --- | --- | --- |
| Exchange-rate cache refresh | Daily 00:00 | Read Redis; refresh only if the snapshot is missing/expired |
| Platform-settings cache refresh | Daily 02:30 | Yes |
| OTP retention cleanup | Daily 00:00 | No |

OTP cleanup removes records whose `createdAt` is older than the rolling 24-hour cutoff, retaining newer rate-limit records. Existing settings-write cache refreshes remain.

SchedulerService prevents overlapping runs and returns an async stop function that drains active work. Bootstrap owns those stops and rolls back a partial start. SIGINT/SIGTERM and initialization failures close HTTP/sockets, drain scheduled work and active notification jobs, close the producer, disconnect Redis and MongoDB and exit. A 30-second shutdown timeout follows the reference lifecycle. The notification runner is an explicitly invoked executable; reusable job/queue/worker imports do not start connections or delivery.

## Redis and BullMQ: K-API ownership with AT lifecycle

The installed dependencies match the inspected AT backend: Redis 5.12.4, BullMQ 6.7.10 and ioredis 5.11.1. `config/redis.config.js` owns the node-redis cache connection; `config/bullmq.config.js` owns BullMQ connection options. `infrastructure/cache/redis-cache.service.js` owns JSON/TTL operations and `infrastructure/queue/bullmq.service.js` provides the same explicit queue/worker factories as AT, with independent connections and failed-start cleanup.

Both `.env` and `.env.example` contain the matching grouped keys, with RR-specific namespaces:

```dotenv
REDIS_URL=
REDIS_PREFIX=revivereadings
REDIS_DEFAULT_TTL_SECONDS=3600
REDIS_EXCHANGE_RATE_TTL_SECONDS=93600
BULLMQ_PREFIX=revivereadings:bullmq
NOTIFICATION_WORKER_ENABLED=true
NOTIFICATION_JOB_ATTEMPTS=3
NOTIFICATION_RETRY_DELAY_MS=2000
NOTIFICATION_WORKER_CONCURRENCY=5
NOTIFICATION_RATE_LIMIT=100
NOTIFICATION_JOB_TTL_SECONDS=86400
```

Supply the private Redis Cloud `redis://` or `rediss://` URL in the local/deployment `.env`; existing unrelated environment values were preserved. Redis is required during bootstrap, matching AT. No private Redis credentials were copied. Use a separate connection/database or prefix when environments share a Redis server.

Only exchange rates use Redis in this change, at `${REDIS_PREFIX}:cache:exchange-rates:usd-inr`. Startup reads the snapshot and refreshes it only if unavailable. The existing daily midnight IST cron and manual refresh endpoint fetch both provider directions and store a JSON snapshot with a 26-hour Redis TTL. Concurrent refreshes in one process share the same request. Reads await Redis and retain a last-known local snapshot. On missing/invalid/unavailable Redis data, they return the previous local rates even after expiry, matching the requested K-API fallback. A still-fresh local snapshot may repopulate Redis with only its remaining TTL; expired local data is returned without resetting Redis expiry. Reads never fetch the provider. A successful provider refresh updates local rates even if the Redis write fails; invalid/failed provider results retain the previous snapshot. A cold process with neither Redis data nor a prior snapshot returns the existing empty-rate shape. Consultation validation awaits the read; settlement uses one snapshot for both conversion paths, retaining pricing/rounding and missing-rate checks.

Cache ownership follows K-API, with no compatibility forwarding files. Platform settings were moved into the same cache directory while retaining their existing process-local storage and refresh behavior. The scheduler retains AT's no-overlap, stop/drain and partial-start rollback handling:

```text
src/
  config/{env,redis,bullmq}.config.js
  infrastructure/
    cache/{redis-cache.service,exchange-rate.cache,platform-settings.cache}.js
    providers/exchange-rate.provider.js
    queue/bullmq.service.js
    scheduling/scheduler.service.js
  jobs/exchange-rate.job.js
  core/bootstrap.js
```

AT currently uses cron for exchange-rate refresh and BullMQ for notification delivery. RR follows that exchange-rate flow, with no BullMQ exchange-rate worker or repeatable job. The subsequently requested Admin push queue is now initialized in bootstrap, with an optional in-process worker; other auth/payment/consultation/email/WhatsApp delivery is unchanged. Platform-settings and socket state retain their existing owners and storage. Redis operations and connection failures use bounded waits; successful startup owns shutdown/disconnect and partial-start rollback.

Isolated tests cover cache expiration/failures, cross-instance Redis snapshots, refresh deduplication, bootstrap ordering, BullMQ URL/TLS/auth parsing and factory cleanup, and async currency consumers. On 1 December 2026, the supplied private Redis URL was added only to local `.env`, and the application's connection helper successfully returned `PONG`. No cache writes, provider refresh, queue/worker startup or application/server startup was performed during that connection check.

The K-API backend was compared directly: its BullMQ connection config, queue/worker factories and generic Redis cache adapter have the same implementation as RR. RR now also follows its requested old-rate fallback on cache miss, while preserving RR's provider/source fields and AT's scheduler lifecycle. Both reference projects refresh exchange rates on cron rather than BullMQ. K-API's transactional email queue is a separate feature and was not copied into RR.

### Using BullMQ for a future module

Put a real module's queue/worker orchestration under `src/modules/<module>/jobs/`. Import the existing `BullmqService` from `../../../infrastructure/queue/bullmq.service.js`; no new Redis connection implementation is needed. The factories own connection options, RR prefix, readiness timeout and failed-start cleanup.

| Step | Existing API and ownership |
| --- | --- |
| Create the producer | `await BullmqService.createQueue(queueName, { defaultJobOptions })`; pass actual attempts/backoff/retention rules for that module. |
| Create the consumer | `await BullmqService.createWorker(queueName, processor, { concurrency })`; use the same queue name. The factory sets `autorun: false`. |
| Run the consumer | Call `worker.run()` without awaiting the long-running loop during bootstrap; attach a rejection handler and retain the returned promise for shutdown. |
| Submit work | `await queue.add(jobName, payload, jobOptions)`; the processor receives the BullMQ job and its `job.data`. Keep external provider/business work in the module's service. |
| Shut down | Stop new submissions, `await worker.close()` to drain active work, await the run promise, then `await queue.close()`. Roll back already-created resources if later initialization fails. |
| Enable in the application | Only when a real module uses it, initialize its concrete queue/worker explicitly in bootstrap and register its owned close function. A separate worker runner is optional when that module needs one. |

On 1 December 2026, a live isolated BullMQ check created a unique `rr-setup-check-<uuid>` queue, processed an arithmetic test job, verified one intentional failure followed by a successful retry, closed its worker and removed only its temporary queue/records. No application queue, notification, external provider or backend server was started by that check. The local ignored command is `node scripts/validation/bullmq-connection-smoke.mjs`; it intentionally writes temporary test records and cleans only its generated queue.

### Admin notification queue

The existing `POST /api/v1/notification/users/notify` now validates Admin/Superadmin access, resolves the same active customer/consultant selection and exclusions, deduplicates app/web tokens, and enqueues one job per token. It returns HTTP 200 with `message: "Notification queued successfully."` and `result.status: "QUEUED"`. Existing recipient type, selected-user IDs/count and token count remain; `campaign_id` and `queued_count` identify accepted work. Immediate `success_count`/`failure_count` delivery totals are no longer returned. The existing Admin saga displays the API message and finishes normally without depending on those counters. Queue failure returns HTTP 503 and does not send synchronously.

The concrete files are `modules/notification/constants/notification.constants.js` and `modules/notification/jobs/{notification.queue,notification.worker,notification-runner}.js`. Queue jobs live under `${BULLMQ_PREFIX}:notifications`; the namespace remains separate from AT. Successful jobs are retained for up to one hour/1,000 jobs and failed jobs for up to 24 hours/1,000 jobs. Tokens/message payloads are private queue data and are never logged. The worker skips expired jobs, retries only the configured transient Firebase error codes, and marks invalid/permanently rejected jobs unrecoverable. It adds a stable `notification_id` to the existing message data. Firebase acceptance is not proof of device delivery; retry/stall recovery is at least once and can duplicate an ambiguously accepted push. A failed token does not replay an entire campaign.

Both env files now include the six `NOTIFICATION_*` controls above in the BullMQ group. In the default local setup, `NOTIFICATION_WORKER_ENABLED=true` starts the worker with the API after Redis/producer readiness. For a separate worker process, set that key to `false` on the API and run from this repository:

```powershell
npm.cmd run worker:notifications
```

The dedicated runner starts only the Redis/notification queue/worker infrastructure, without HTTP, MongoDB or other scheduled jobs. It consumes the same prefix/queue and drains active work on shutdown. Queue initialization, optional worker startup, partial-start rollback, retry/expiry handling and the existing Admin queued-message caller passed isolated checks. No actual Admin campaign or Firebase delivery was triggered during implementation; the live Admin-to-device flow remains pending an authorized test.

## Operational tools

Reusable tools moved from `src/scripts/` to root `scripts/migrations/` and `scripts/maintenance/`, with imports updated. These tools remain eligible for source control; local testing/validation/experiments and generated output remain ignored.

Both database-copy tools retain their copy/dump/restore workflows and now read `MIGRATION_SOURCE_URI`, `MIGRATION_DEST_URI`, `MIGRATION_SOURCE_DB` and `MIGRATION_DEST_DB`. Both URIs must be configured explicitly; they are no longer embedded in source. `verify-command.js` is a Mongo shell script, not an application module. Review target/tool semantics before an explicitly authorized execution.

Maintenance contains only implemented manual tools: `fix-customer-schema.js` repairs customer indexes and empty identity fields; `fix-blog-schema.js` and `fix-report-schema.js` rebuild slugs and their indexes; `convert-phone-number-to-string.js` normalizes existing customer/OTP phone values; `anonymous-customer-names.js` previews or applies the legacy XXX-name conversion. The unused commented `clean/` folder and deprecated `fix-email-index.js` placeholder were removed. These tools are not application startup tasks, and inspecting them does not authorize running them against a database.

No migrations, cleanup/copy tools, Git commands or deployment actions were executed for this refactor. Model source renames require no data migration: all 41 schemas, hooks, indexes and collection registrations are unchanged.

## Local verification and runtime acceptance

Run `npm.cmd test` in this workspace. Ignored suites under `scripts/testing/` execute in one process, using the ignored pre-refactor baseline in `.pagination-qa/backend-architecture/` and installed Babel tools in sibling RR projects. This is local workspace verification tooling, not a bundled production dependency or fresh-clone CI suite.

Final local run on 1 December 2026: **29/29 test groups passed**. Static audit parsed 226 application/server/operational modules with no unused imports, missing relative imports, unbound Express references in domain service/validator layers or empty application scaffolds. ESM verification linked 241 application/package modules without executing operational tools. Both migration sources contain no embedded database URI.

Checks cover:

- 757 reachable controller cases, all statements/branches in 231 unchanged workflows, the unchanged notification authorization/recipient/message prefix, 26 private declarations and actual validators, including catch mappings and boundary checks. The authorized queued notification tail/worker has dedicated behavioral coverage.
- All 41 model ASTs; real Express registration/middleware order and inline health/maintenance responses; application ESM linking and isolated service/model/socket assembly.
- Payment success/failure/retry branches, wallet write order, notification exclusions/token deduplication and queue/worker outcomes, OTP debug flow, file cleanup destinations/order and pagination/search.
- Messaging payloads/timeouts, disabled-channel behavior, shared state, scheduler concurrency/draining and startup/shutdown rollback.

These checks use isolated config/model/provider fixtures and HTTP/socket doubles. They do not establish acceptance against MongoDB, Razorpay, Firebase, MSG91, Brevo, actual client devices or production traffic. Real-credential/provider/process-manager acceptance remains a separately authorized runtime step. Existing role/ownership policies, non-transactional write order, timezone formulas, stored file destinations and the two empty logout handlers were retained.

## Maintaining a domain

Update its route, validator, service and controller together. Keep HTTP objects in controllers and preserve record-read/validation/cleanup/write/provider ordering. Reuse existing pagination and infrastructure owners. Record schema/contract changes in `docs/SCHEMA.md`; add a reviewed manual migration only when persisted data changes. Update this README when setup, targeting, operations or rollout acceptance changes.
