# RR Backend rules

These rules apply to RR-Backend. They follow the inspected AT-Backend conventions while retaining Revive Readings contracts and features.

## Scope

- Complete authorized work and verify it. Preserve unrelated edits. Do not run Git commands, deploy, operate the server, run migrations or call live providers unless explicitly requested.
- Do not delegate unless the user explicitly asks for agents or delegation.
- Organization changes preserve routes/methods/aliases, authorization, validation defaults and order, response status/messages/fields, schema/index/collection names, transaction boundaries, side-effect order and file destinations.
- Use AT-Backend as an architecture reference; do not import its product-specific features or remove RR features because they differ. Domain changes require an explicit task.
- Create files for real responsibilities, without empty scaffolds, request/response forwarding services or speculative adapters.

## Ownership

- Routers register paths, middleware order and controllers. They contain no domain persistence/workflows except the existing health/maintenance responses.
- Keep one controller and route file per existing domain. Controllers extract trusted inputs/identity, invoke validators/services, and serialize through `ApiResponseUtils`.
- Services own persistence, state transitions, pricing and provider orchestration. They never accept Express request/response objects. Use explicit domain inputs and default namespaces such as `AppointmentService`.
- Name the authenticated identity input `requestUser` when passing `req.user` from controllers to services; use the same name in service parameters and internal references.
- Validators own existing input checks/normalization. Keep deferred checks at their original workflow position when moving them would alter reads, cleanup or error priority.
- Utilities own pure helpers; constants own fixed data. Services, validators and function helpers default-export meaningful owner namespaces. Keep private helpers private. Import from the real owner without forwarding files.
- Keep each persisted model in one kebab-case `.model.js` file with a descriptive schema name and default model export. Preserve Mongoose registrations, collection names, hooks and indexes.
- Infrastructure owns reusable payment, messaging, HTTP, socket, storage, Firebase and scheduling adapters. Domains select recipients/payloads and policies. Configuration owns environment/connections; bootstrap/jobs own initialization and scheduling.
- Preserve a single owner and object identity for process-local socket/session/cache state. Never initialize jobs or database operations as import-time side effects.
- Keep messaging template constants beside their adapter. Logs must not contain raw provider requests/responses/error objects, OTPs, credentials, push tokens or initial chat payloads. Preserve provider request/return contracts when changing diagnostics.

## Routes and access

- Use `{ Router }` from Express, `const router = Router()` and a default router export.
- Declare only needed public/admin/customer/consultant/participant/shared children under `//! Router declarations`; mount them at the end under `//! Route mounting`.
- Retain public-before-auth registration and all existing auth/database/upload/handler ordering. Role comments alone are not authorization policies.
- Preserve actual current role/ownership checks, including unknown-path fall-through. Do not invent access changes from AT route names or frontend permission objects.
- When a task explicitly establishes role gates, use canonical role constants and a shared role middleware; mixed-role children need matching-endpoint guards so one child's unconditional gate cannot block a later role's endpoint.
- Match controller/service entry-point order to meaningful route groups and retain legacy aliases.

## Formatting and responses

- Imports stay at the top, one declaration per source line. Order: Node, packages, config/constants, utilities, models, services/providers, controllers, validators, caches, middleware, sockets/state/routes/bootstrap. Preserve side-effect import order and executable initialization boundaries.
- Use one blank line before standalone `//!`/`//*` responsibility headings and between methods/functions. Keep simple imports/calls/query chains/schema fields compact and complex workflows readable. Preserve literal/template/comment contents when formatting.
- Keep related indexes consecutive, without changing fields or options. Separate the export block by one blank line and end source files with a newline.
- Serialize HTTP responses with `ApiResponseUtils.sendSuccess/sendError/sendResult/sendControllerError`. Expected service failures use `createApiError`; preserve endpoint-specific duplicate-key/error mappings.
- Controller catches return `ApiResponseUtils.sendControllerError(res, error)` directly, following K-API's controller convention. Keep expected-error detection inside the helper. Pass only actual legacy endpoint overrides (`duplicate`, `statusCode`, `details`); do not repeat error-type guards or generic 500 serialization in every controller.
- Preserve omitted result/status fields, extra metadata, legacy message-only responses and exact status booleans. A null serialization status means do not inject one.
- Installed customer/consultant apps may remain on older builds after a backend deployment. Preserve their existing routes, field names, array/object shapes, defaults and empty/error contracts. Newly paginated lists opt in through page/limit; retain the original full-list behavior without these inputs. Catalogs that already accept page/limit keep their existing nested response and limits. New frontend feed objects must never replace the legacy HTTP result shape.
- Use `ValidatorUtils.validatePayload` for actual Joi consumers, preserving their options/defaults/validated values and first-error behavior. Do not add stricter validation during extraction.
- Use `FileUtils.removeFileIfExists` for existing synchronous deletion, preserving each caller's path and cleanup timing.

## Environment, jobs and operational scripts

- Keep env/config keys grouped by their owner. Preserve secret values and quoting; never print secrets. Keep APP_TARGET/service overrides, production locks, independent messaging switches and independent debug behavior intact.
- Bootstrap concrete jobs explicitly after database connection. Reusable scheduling belongs to infrastructure; schedules own task/schedule and return stop/drain functions. Preserve existing schedules, retention windows and run-on-start behavior unless explicitly changed.
- Cache owners belong under `infrastructure/cache/`, matching K-API; Redis/BullMQ connection config belongs under `config/` and queue factories under `infrastructure/queue/`. Do not leave forwarding files in `shared/cache/`.
- Only exchange rates currently use the Redis cache adapter. Reads await Redis and hydrate a last-known local snapshot; on cache miss/failure return that snapshot even if old, as explicitly requested, and restore only its remaining TTL while fresh. Reads never fetch the provider. A successful provider refresh updates local rates even if Redis persistence is unavailable; invalid/failed provider results retain previous rates. Settlement reads one snapshot. Exchange refresh stays in `jobs/exchange-rate.job.js` through AT's scheduler stop/drain flow.
- Admin `/notification/users/notify` pushes use BullMQ under `modules/notification/jobs/`, one job per deduplicated token with TTL, bounded attempts/backoff and worker concurrency/rate limit. Preserve role checks, selected/all/exclusion filters and existing message fields. Acknowledge `QUEUED` with campaign/job counts; never claim delivery counters before processing. Only the worker calls the throwing rich-push delivery adapter; transient codes retry and permanent/invalid jobs are unrecoverable. Other consultation, OTP, payment, email and WhatsApp delivery stays direct unless explicitly requested. Log job IDs/codes only, never tokens or payloads. Bootstrap owns producer/optional worker initialization and drains worker before queue/Redis shutdown; the dedicated runner supports separate-worker deployments.
- Keep reusable migrations, native-build and maintenance scripts Git-eligible under root responsibility folders in `scripts/`. Never execute them through test/import discovery or at normal application startup.
- Local suites/fixtures/setup live in ignored `scripts/testing/unit`, `scripts/testing/fixtures`, `scripts/testing/setup`; verification tools in `scripts/validation`, load tools in `scripts/load-testing`, one-off work in `scripts/local`. Ignore generated backups/output separately, never all of `scripts/`.

## Verification and documentation

- Characterize behavior before structural moves. Verify route methods/paths/handlers and middleware order, schemas/indexes/collection names, export/import wiring and HTTP contract/side-effect equivalence.
- Use isolated model/provider/config/timer fixtures. Never use live MongoDB, Firebase, messaging, payments or destructive scripts merely to verify organization. Syntax checks alone do not prove runtime import wiring.
- Tests must exercise meaningful behavior/failures/order, not duplicate reversible formatting. State source/mock/runtime/deployment verification limits honestly.
- `README.md` owns setup, implemented contracts, operations and rollout acceptance. `docs/SCHEMA.md` owns model/module inventory and architecture proposals. Keep current rules here. Preserve useful existing client handovers until their content has actually been consolidated; do not delete them as an incidental architecture edit.
