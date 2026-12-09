# Revive Readings infinite-scroll pagination

Local implementation record — 1 December 2026.

## Behavior

- List screens request 10 records at a time. Existing rows stay visible while the next batch loads.
- Scrolling near the end automatically requests the next page; normal browsing does not need page-number or Load More buttons.
- Records are deduplicated by their persistent IDs. A failed request can be retried on the same page.
- Search/filter changes and app focus refresh restart at page 1. Responses from superseded requests are ignored.
- A short native list continues loading until it fills the viewport or reaches its final page.
- The API's total is used for counts; loading ten rows does not reduce the displayed overall total to ten.
- Historical chat messages use Firebase key cursors, ten messages plus lookahead, rather than downloading an entire archived conversation.

## Coverage

| Surface | Lists wired to automatic pagination |
| --- | --- |
| Customer app `RR` | Consultants and filters; blogs and search/category filters; report catalog/category; consultant profile reviews; wallet, appointment, report and consultation histories; followed and previously consulted consultants; archived chat messages |
| Consultant app `RR-Expert` | Wallet and consultation histories; clients; followers; received reviews; past/applied leave requests; saved welcome messages; archived chat messages |
| Public website `RR-Web` | Consultant and expertise listings; blogs and categories/search; report catalog and categories; consultant profile reviews |
| Customer website dashboard | Wallet, appointments, purchased reports, consultation histories; followed and previously consulted consultants; archived chat messages |
| Consultant website dashboard | Revenue ledger; consultation history; clients with existing search/type/count filters; followers; received reviews; saved welcome messages; archived chat messages |

Home/profile sections that deliberately show a few preview cards remain previews and link to their full lists. Consultant app network counters read pagination totals. Fixed choices such as categories, languages, zodiac signs, appointment plans and the 30-day leave calendar are not growing record feeds. The existing website leave page renders a calendar, rather than a saved-request list. Ongoing realtime consultation chat keeps its existing transport. Existing Admin recent-activity scrolling is separate from these app/website changes.

## Shared implementation

- Backend: `src/shared/utils/list-pagination.js` centralizes opt-in query/aggregation paging. Existing clients omitting both `page` and `limit` keep the legacy response behavior. New paginated responses retain `result` and add `pagination` with page, limit, total documents/pages and next-page status. Maximum shared page size is 50.
- Backend controllers: wallet, consultation history/previous consultants, appointment history, report catalog/purchases, ratings, followers, leave requests and welcome messages. Ownership filters remain applied before counting or slicing. Appointment view filtering remains `all`, `upcoming` or `past`; completed counts cover the matching full dataset.
- Public consultant/blog sort orders have persistent-ID tie breakers. The existing consultant-clients endpoint's camelCase pagination metadata is supported by the feeds.
- Apps: `src/hooks/useHistoryFeed.js`, `src/hooks/useChatHistoryFeed.js`, and `src/components/features/PagedScrollView.jsx` in each app. The customer consultant catalog also has its currency/filter-aware `useConsultantList.js`.
- Website: `src/store/hooks/useHistoryFeed.js`, `useChatHistoryFeed.js`, and `src/components/content/HistoryMore.jsx`. `useCustomer` and `useConsultant` expose the corresponding feed alongside the established data/action names.
- Public server-rendered lists seed page 1; browser requests start at page 2. Route-specific keys reset seeded lists when changing category or consultant.
- Follow, leave and welcome-message actions refresh their affected paginated feeds. Public reviews retain their public field allowlist; private contact fields were not added.

### Installed mobile apps and update coexistence

Checked locally on 2 December 2026. Backend rollout must support users who keep the installed customer or consultant app without updating from the store. Website refresh behavior does not provide that guarantee for native apps.

- Newly paginated list endpoints preserve the original `result` array and full-list response when both `page` and `limit` are omitted. Opted-in requests add sibling `pagination`; they do not replace the array with a feed object.
- Consultant and blog catalogs already use `result.data` plus catalog metadata and already receive page/limit from retained legacy callers. Their existing nested shape is preserved. The customer consultant route builder defaults to `limit=100`; this catalog still returns up to 100 records for that request, independently of the shared new-list page-size cap.
- Existing unpaginated empty-list behavior is preserved, including 404 responses for following/followers, consultant reviews and current leave requests. Paginated empty/end pages return a successful empty list with no next page.
- The updated native feed explicitly sends `page` and `limit=10` and reads the appropriate existing array/catalog shape. Website facade objects such as `customerAppointmentHistory.data` are frontend state adapters, not changes to the HTTP response consumed by installed apps.

The ignored offline suite `scripts/testing/unit/backend-mobile-pagination-compatibility.test.cjs` exercises 19 actual controller/service list paths with mocked persistence, both populated and empty legacy requests, retained customer/consultant Redux saga response handling, three new pages plus an exhausted page, empty paginated responses, and the legacy consultant limit of 100. It also compares legacy HTTP bodies/statuses and query/pipeline calls to the available local architecture snapshot. Twenty groups pass. It is included in `npm test`.

The local snapshot already contains pagination and is not the exact published application source/APK. These checks establish the available source contracts and isolated runtime behavior; they do not certify an unknown Play Store build. No store upload, production backend deployment or real-device test using a preserved published APK was performed in this audit. The same retained published APK should be tested against staging before a production rollout; it must continue working without an app update, then the new build must be checked for scrolling and refresh.

### Website dashboard API consolidation

The 15 customer/consultant dashboard list definitions in `customerApi.js` and `consultantApi.js` now own pagination through their existing endpoint names and backend URLs. They use RTK infinite queries with page/limit (10), one cache per endpoint/filter set, and the original mutation invalidation tags. The unused parallel `getConsultantCustomersPage` definition was removed. The clients page passes its search/type/count filters through `useConsultant` to that same customers endpoint.

The appointment-history scope no longer also requests the unused latest-successful appointment. That distinct query is available through the explicit `latest_appointment` scope when needed.

`src/store/api/pagination.js` contains the shared endpoint options and `toHistoryFeed` response adapter. Each dashboard list is now returned under its original single key, such as `customerAppointmentHistory` or `consultantFollowers`. That object contains `data`, `isLoading`, `loading` (any page request), `error`, `hasMore`, `pagination`, `summary`, `loadMore` and `refetch`. Separate top-level Feed and list-loading keys were removed. The adapter owns no fetching or local copy of the list. `HistoryMore` receives the same object and continues to request the next page automatically. The generic URL-based `useHistoryFeed` remains for public server-seeded blog/report/review lists, and is no longer used by these dashboard facades.

```jsx
const { customerAppointmentHistory } = useCustomer({ scope: ["appointments"] });

customerAppointmentHistory.data.map(renderAppointment);
customerAppointmentHistory.isLoading;
customerAppointmentHistory.pagination.total_document;
customerAppointmentHistory.loadMore();
```

The same object contract is used by all 15 customer/consultant paginated lists. All 16 consuming dashboard pages, including profile preview sections, use dot access. Profile/details/catalog queries and mutation controls retain their existing separate contracts.

Follow, leave and welcome-message wrappers retain their mutation payloads and alerts. Their former manual feed refresh calls were removed because the original endpoint tags now refresh the subscribed infinite query. This prevents an invalidation refresh plus a second manual refresh.

`node scripts/testing/unit/web-api-consolidation.test.cjs` passes six focused offline tests using actual RTK API definitions/reducers/middleware: all 15 existing list definitions page correctly; repeated subscriptions share the first-page request; scrolling requests pages 1/2/3 and stops; a failed page retries the same page; filters isolate caches; duplicate records are deduplicated; original mutation tags cause one refresh; facade scopes enable only their named query and expose one nested result key. The consumer test renders all 16 actual page components in populated, empty, loading and failed states (64 render cases) with synthetic results and mocked external components. The 18 updated facade/page files pass undefined-variable, JSX and hooks lint without errors or warnings. These tests make no HTTP/provider connections and do not establish visual or native-device behavior.

For this consolidation, all five focused and thirteen existing regression tests pass; the six changed frontend files pass focused hooks lint, and 665 source files parse successfully. A separate Next production compile was attempted without changing the development server: the first sandboxed run could not spawn its worker; the permitted isolated run was stopped after roughly six minutes without a final compile result. A successful complete production build and live browser Network inspection are not claimed for this follow-up.

## Verification

Run from `RR-Backend`:

```powershell
node scripts/validation/pagination.test.cjs
node scripts/testing/unit/web-api-consolidation.test.cjs
node scripts/validation/pagination-source.cjs
node scripts/validation/pagination-bundle.cjs RR
node scripts/validation/pagination-bundle.cjs RR-Expert
```

The behavioral suite passes 12 checks covering both apps and the website: serialized requests, appending/deduplication, same-page retry, end-of-list, filter resets, stale responses, server-rendered initial pages, blog response metadata, short native lists filling the viewport, chat cursor boundaries, backend ownership/view filters and public-review privacy. Database operations and Firebase are mocked in these checks; they do not contact real accounts.

All 527 JS/JSX source files across the three frontends and backend parse successfully. Targeted website ESLint has no errors; existing image recommendations and a request-version cleanup-ref warning remain.

An isolated website copy was tested in Brave using 25 synthetic report records and a local-only HTTP fixture. Actual scrolling appended 10 → 20 → 25 records. Accessibility inspection confirmed 25 unique records and the final-page stop. Fixture request logs confirmed page 2 and page 3 with `limit=10`. The user's existing development server was left running.

Both customer and consultant Android JavaScript bundles compiled successfully. The isolated website production build compiled successfully and generated all 43 static pages. Initial server-fetch failures in report/review/blog lists fall back to the client request and its retry state, rather than being treated as empty final pages.

Validation limits: the protected dashboard screens have not each been manually exercised with real account data, and a new APK/native-device end-to-end pass was not performed. No real database migration, production deployment, payment or notification test was performed. No Git commands were run.
