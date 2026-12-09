# RR Backend schema and ownership

Authorized tracking addition (2 December 2026): `Customer.first_login_source` and `Consultant.first_login_source` are optional strings restricted to `app` / `web`, with no default. Successful customer phone/email OTP verification and consultant login accept optional `source`. RR and RR-Expert send `app`; RR-Web sends `web`. A conditional database update fills only a missing/null/empty field, including older accounts on their next sourced login. Once recorded, later logins and profile/admin edits cannot overwrite it; consultant creation/enquiry cannot preseed it. Invalid login attempts do not record a source. Clients omitting `source` remain compatible and leave it unchanged. For older accounts this is the first source recorded after rollout, not proof of their original historical signup channel. No data migration or live database operation was run.

Authorized feature addition: `PlatformSettings.happy_hours_enabled` is a Boolean with default `false`. It controls consultant-only app/web banner visibility through the existing settings endpoints; older writes omitting it preserve its stored value. See [Happy Hours setup](HAPPY_HOURS_SETUP.md).

Current local source inventory after the AT-style architecture alignment, 1 December 2026. AT supplies organization rules; RR retains its domain schemas and API contracts. See [README.md](../README.md) for setup, lifecycle and validation limits.

## Completed organization

223 application JavaScript modules; 33 domain controllers; 234 controller methods, including 232 implemented service workflows and two unchanged logout placeholders; 33 corresponding domain services plus the existing OTP service; 32 actual validator owners; 41 persisted model files.

Controllers own the Express boundary. Services own reads/writes, pricing, state transitions and provider orchestration. Validators own existing pure checks and normalization, including 166 extracted check call sites and ten moved normalizers; deferred checks retain their original position. A domain with no input-validation responsibility has no empty validator.

## Domain inventory

Each controller/service uses its domain name under `src/modules/<domain>/controllers/` and `services/`. The handler count includes existing placeholders. Model source links below point to their final kebab-case filenames; registration names and derived/explicit collections remain unchanged.

| Domain | Route source | Handlers | Validator | Persisted models |
| --- | --- | ---: | --- | --- |
| address-book | [address-book.routes.js](../src/api/v1/address-book.routes.js) | 6 | Yes | [AddressBook](../src/modules/address-book/models/address-book.model.js) |
| admin | [admin.routes.js](../src/api/v1/admin.routes.js) | 4 | Yes | [Admin](../src/modules/admin/models/admin.model.js) |
| analytics | [analytics.routes.js](../src/api/v1/analytics.routes.js) | 7 | Yes | Uses other domain models |
| announcement | [announcement.routes.js](../src/api/v1/announcement.routes.js) | 3 | Yes | [Announcement](../src/modules/announcement/models/announcement.model.js) |
| appointment | [appointment.routes.js](../src/api/v1/appointment.routes.js) | 10 | Yes | [AppointmentBooking](../src/modules/appointment/models/appointment-booking.model.js) |
| astrology-insight | [astrology-insight.routes.js](../src/api/v1/astrology-insight.routes.js) | 14 | Yes | [HoroscopeContent](../src/modules/astrology-insight/models/content.model.js), [HoroscopeDurationType](../src/modules/astrology-insight/models/duration-type.model.js), [HoroscopeRashiHeading](../src/modules/astrology-insight/models/rashi-heading.model.js), [HoroscopeRashi](../src/modules/astrology-insight/models/rashi.model.js), [HoroscopeDaily](../src/modules/astrology-insight/models/updated-version/horoscope-daily.model.js), [HoroscopeMonthly](../src/modules/astrology-insight/models/updated-version/horoscope-monthly.model.js), [HoroscopeWeekly](../src/modules/astrology-insight/models/updated-version/horoscope-weekly.model.js), [HoroscopeYearly](../src/modules/astrology-insight/models/updated-version/horoscope-yearly.model.js) |
| auth | [auth.routes.js](../src/api/v1/auth.routes.js) | 13 | Yes | [Otp](../src/modules/auth/models/otp.model.js) |
| blog | [blog.routes.js](../src/api/v1/blog.routes.js) | 12 | Yes | [Blog](../src/modules/blog/models/blog.model.js) |
| category | [category.routes.js](../src/api/v1/category.routes.js) | 7 | Yes | [Category](../src/modules/category/models/category.model.js) |
| consultant | [consultant.routes.js](../src/api/v1/consultant.routes.js) | 22 | Yes | [Consultant](../src/modules/consultant/models/consultant.model.js) |
| consultation | [consultation.routes.js](../src/api/v1/consultation.routes.js) | 15 | Yes | [ChatMessage](../src/modules/consultation/models/chat-message.model.js), [ConsultationHistory](../src/modules/consultation/models/consultation-history.model.js) |
| content | [content.routes.js](../src/api/v1/content.routes.js) | 2 | Yes | [StaticPage](../src/modules/content/models/static-page.model.js) |
| customer | [customer.routes.js](../src/api/v1/customer.routes.js) | 7 | Yes | [Customer](../src/modules/customer/models/customer.model.js) |
| expertise | [expertise.routes.js](../src/api/v1/expertise.routes.js) | 6 | Yes | [Expertise](../src/modules/expertise/models/expertise.model.js) |
| follower | [follower.routes.js](../src/api/v1/follower.routes.js) | 4 | Yes | [Follower](../src/modules/follower/models/follower.model.js) |
| gift | [gift.routes.js](../src/api/v1/gift.routes.js) | 5 | Yes | [Gift](../src/modules/gift/models/gift.model.js) |
| language | [language.routes.js](../src/api/v1/language.routes.js) | 5 | Yes | [Language](../src/modules/language/models/language.model.js) |
| leave-request | [leave-request.routes.js](../src/api/v1/leave-request.routes.js) | 5 | Yes | [LeaveRequest](../src/modules/leave-request/models/leave-request.model.js) |
| master-image | [master-image.routes.js](../src/api/v1/master-image.routes.js) | 3 | Yes | [MasterImage](../src/modules/master-image/models/master-image.model.js) |
| newsletter | [newsletter.routes.js](../src/api/v1/newsletter.routes.js) | 2 | Yes | [Newsletter](../src/modules/newsletter/models/newsletter.model.js) |
| notification | [notification.routes.js](../src/api/v1/notification.routes.js) | 1 | Yes | Uses other domain models |
| platform-settings | [platform-setting.routes.js](../src/api/v1/platform-setting.routes.js) | 5 | Yes | [PlatformSettings](../src/modules/platform-settings/models/platform-settings.model.js) |
| predefined-message | [predefined-message.routes.js](../src/api/v1/predefined-message.routes.js) | 6 | Yes | [PredefinedMessage](../src/modules/predefined-message/models/predefined-message.model.js) |
| profile | [profile.routes.js](../src/api/v1/profile.routes.js) | 10 | Yes | [MatchingProfile](../src/modules/profile/models/matching-profile.model.js), [Profile](../src/modules/profile/models/profile.model.js) |
| rating | [rating.routes.js](../src/api/v1/rating.routes.js) | 8 | Yes | [Rating](../src/modules/rating/models/rating.model.js) |
| recharge | [recharge.routes.js](../src/api/v1/recharge.routes.js) | 11 | Yes | [RechargePlan](../src/modules/recharge/models/recharge-plan.model.js), [Recharge](../src/modules/recharge/models/recharge.model.js) |
| remedy | [remedy.routes.js](../src/api/v1/remedy.routes.js) | 5 | Yes | [Remedies](../src/modules/remedy/models/remedy.model.js) |
| report | [report.routes.js](../src/api/v1/report.routes.js) | 15 | Yes | [ReportPurchase](../src/modules/report/models/report-purchase.model.js), [Report](../src/modules/report/models/report.model.js) |
| salary | [salary.routes.js](../src/api/v1/salary.routes.js) | 4 | Yes | Uses other domain models |
| skill | [skill.routes.js](../src/api/v1/skill.routes.js) | 5 | Yes | [Skill](../src/modules/skill/models/skill.model.js) |
| system | [system.routes.js](../src/api/v1/system.routes.js) | 1 | None needed | Uses other domain models |
| wallet | [wallet.routes.js](../src/api/v1/wallet.routes.js) | 5 | Yes | [ConsultantWallet](../src/modules/wallet/models/consultant-wallet.model.js), [CustomerWallet](../src/modules/wallet/models/customer-wallet.model.js) |
| welcome-message | [welcome-message.routes.js](../src/api/v1/welcome-message.routes.js) | 6 | Yes | [WelcomeMessage](../src/modules/welcome-message/models/welcome-message.model.js) |

## Model and relationship invariants

- Each model has one file and a descriptive schema variable. `src/shared/models/index.js` retains the named registry of default model exports.
- All 41 complete model ASTs compare equal to the pre-refactor models: fields, defaults, validation, Mongoose registration/collection identity, references, indexes and hooks remain unchanged. Filename moves require no database migration.
- Blog and Report retain `categoryId` ObjectId references to Category and their existing publication/status fields and slug routes. AT-specific category/content structures were not substituted.
- Customer/Consultant identity, profile/address links, consultation history/chat links and customer/consultant wallet references remain unchanged.
- AppointmentBooking, Recharge and ReportPurchase retain their existing payment status transitions, reference numbers, currency rules, pricing, ledger links and provider ordering.
- Public response projections, Admin contact visibility and anonymous-customer naming remain at their existing boundaries.

## Shared and infrastructure owners

| Owner | Source | Maintained contract |
| --- | --- | --- |
| HTTP serialization | `shared/utils/api-response.utils.js` | Expected errors, status/result omission and endpoint-specific catch mappings |
| Common helpers | `shared/utils/common.utils.js` | Strings, phone/currency/amounts, references and opaque tokens |
| Dates | `shared/utils/date.utils.js` | Existing IST/default-timezone conversion formulas |
| File cleanup | `shared/utils/file.utils.js` | Synchronous exists/unlink sequence at original workflow position/path |
| List pagination | `shared/utils/list-pagination.js` | Existing endpoint, opt-in page/limit, stable sorting and result metadata |
| Admin lists | `shared/utils/admin-list-pagination.js` | Existing search/projection and bounded-summary behavior |
| Socket state | `infrastructure/socket/socket.service.js` and consultation socket module | One process-local state owner, multi-tab sets and existing timers |
| Socket publishing | `infrastructure/socket/socket-event.publisher.js` | Existing configured server/socket resolver and event delivery |
| Cache state | `infrastructure/cache/` | K-API ownership: exchange rates use Redis with a last-known local fallback; platform settings retain local storage |
| Redis connection/cache | `config/redis.config.js`, `infrastructure/cache/redis-cache.service.js` | Explicit connect/disconnect, RR namespace, JSON TTL and bounded operations |
| BullMQ infrastructure | `config/bullmq.config.js`, `infrastructure/queue/bullmq.service.js` | Reusable factories; bootstrap initializes the Admin push producer and optional worker |
| Admin push delivery | `modules/notification/constants/`, `modules/notification/jobs/` | One job per deduplicated token, queue acceptance response, expiry, selective retry, owned lifecycle and dedicated runner |
| Messaging constants | `infrastructure/messaging/brevo-email.constants.js` | Existing template IDs 5, 8 and 9 through 16 |
| Scheduling | `infrastructure/scheduling/scheduler.service.js` | No overlap, owned stop/drain and no import-time execution |
| Bootstrap | `core/bootstrap.js` | Redis connection after MongoDB, then concrete jobs; drain/disconnect and partial-start rollback |

Paths in this table are relative to `src/`. Provider enable/debug switches remain environment-owned. Raw provider diagnostics and consultation tokens/chat payloads were removed from the identified logging sites without changing provider request/return contracts.

## Routing and compatibility

The 33 domain routes use `{ Router }`, a main `router`, explicit child groups and final mounting. The 272 v1 registrations retain methods, paths, actual middleware order, health/maintenance bodies and handler identity. Public routes stay before authentication. Existing role/record checks, uploads and unknown-path behavior remain compatible. `/api/v1`, `/api/v2` and the legacy `/api/*` alias remain.

Grouping does not add new authorization policies. Model/source organization does not authorize record-ownership, role-policy, response-shape or product removals. Existing RR horoscope, profile and system-reset modules remain. No alternate pagination endpoints were introduced.

## Deliberately retained behavior and runtime limits

- `customerLogout` and `consultantLogout` remain the pre-existing empty handlers. A functional logout contract was not invented during organization.
- Wallet/payment write ordering and existing transaction boundaries are retained. This work does not make non-transactional operations atomic or promise exactly-once provider delivery.
- Existing timezone formulas and stored file paths remain, including their legacy semantics. Organization is not a date/path correction or a data migration.
- Exchange-rate snapshots use Redis with the explicitly requested K-API fallback: missing/invalid/unavailable Redis data returns the last-known local rates even when old. Reads never fetch the provider, and expired local snapshots do not reset Redis TTL. Valid provider results remain usable locally if Redis persistence fails; failed/invalid provider results preserve previous rates. Settlement reads one snapshot per payout. Cache owners live under `infrastructure/cache/`, and `jobs/exchange-rate.job.js` retains AT's scheduler lifecycle. Platform-settings/socket storage remains process-local.
- The separately requested Admin push queue intentionally changes `/notification/users/notify` delivery semantics: HTTP 200 acknowledges `QUEUED`, with campaign/queued counts instead of immediate delivery totals. Role checks, all/selected/excluded recipients, deduplication and existing payload fields are preserved. Queue failure returns 503 with no direct-send fallback. Worker retries transient Firebase errors and rejects permanent ones; TTL-expired jobs are skipped. Only Admin-originated pushes use this queue; OTP, payments, consultation pushes and messaging channels retain their current transports. No new MongoDB model or collection was introduced.
- Local verification uses fixtures and an ignored baseline. Live database/provider/device/process-manager acceptance has not been run. The README records coverage and the boundary.

## Operational source

Application import discovery excludes root `scripts/migrations/` and `scripts/maintenance/`. Their static imports were relocated; execution stays explicit. Database-copy tools use the separate migration environment group and require both URIs. Maintenance retains the implemented customer/blog/report schema fixes, phone normalization and anonymous-name conversion; the unused commented cleaner and deprecated email-index placeholder were removed. Local test/validation/load/one-off tools and generated output remain ignored. Existing useful client handovers remain in place.

No Git, deployment, production operation or data migration was executed. Future schema/API/policy changes need their own compatibility and rollout record here.
