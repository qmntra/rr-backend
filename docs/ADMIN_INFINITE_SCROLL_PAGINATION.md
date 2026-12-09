# Admin lists: automatic pagination and fixed headers

Local implementation, 1 December 2026. No Git commands, deployment, production configuration changes or data migrations were performed.

## User-visible behavior

- A data list starts with 10 records and appends the next 10 near the bottom of the page. A short list can load another batch automatically to fill the viewport.
- Previously loaded records remain visible during subsequent requests. IDs deduplicate overlapping batches. Only one page request is in flight per feed.
- A failed page keeps existing records and offers Retry for that same page. Automatic loading pauses on failure and stops at the last page.
- Changing a search, applied filter or selected wallet owner resets the feed. Results from older requests cannot overwrite the new filter.
- Search runs before backend pagination, including selected populated names/contact fields. It is debounced by 350 ms. Existing filter forms, URL search aliases and row action handlers remain in place.
- Export fetches every page for the current matching query, even when only some rows have been loaded on screen. A failed export reports an error instead of downloading an incomplete result. Existing export formatting remains unchanged.
- The main Admin header is explicitly fixed at the top. Table headings remain visible below it while that table is being scrolled. Mirrored headings track real column widths and horizontal position; they are excluded from keyboard tab order. The original accessible table remains present.
- Successful POST/PUT/PATCH/DELETE responses refresh mounted feeds. Existing Redux mutations and confirmation/business handlers remain unchanged.

## Coverage

The source inventory contains **35 shared tables on 34 screens**: **29 API-backed tables**, two bounded date-summary tables and four pre-existing legacy placeholders. Archived chat and existing recent-activity feeds are additional non-table lists.

| Area | API-backed automatic lists |
| --- | --- |
| Customers | Customer audience with existing filters; appointment bookings; purchased reports; combined newsletter/customer email list |
| Consultants | Consultant list; enquiries |
| Master | Skills; remedies; expertises; languages; gifts; master images; recharge plans; reports |
| Content | Blogs; reviews; predefined messages; announcements |
| Management | Panel users; platform categories |
| Accounts | Pending salary; settled salary; salary deduction report |
| History | Consultation history; selected customer wallet ledger; selected consultant wallet ledger |
| Horoscope setup | Rashis; duration types; rashi headings |

Additional handling:

- **Recharge and consultation date summaries:** existing weekly/monthly/yearly APIs produce at most 31 daily or 12 monthly buckets. The shared table displays these bounded arrays in scroll batches of 10, keeping full-range summary cards/totals. Optional API paging is available without changing legacy responses.
- **Archived chat:** Firebase key cursors fetch 10 messages, with one look-ahead record and cursor overlap exclusion. Room changes/unmounts invalidate pending results. Rendering, attachments, chronology and user identity mapping are retained.
- **Recent activity:** existing page-10 activity pagination, hover details and person-specific feeds are retained.
- **Notification recipients:** the existing full matching audience used by “send to all” is intentionally retained. It must not silently become “send to the currently loaded page.” Directory/search dropdowns, fixed configuration forms and dashboard summary counts are not converted into data tables.
- **Legacy placeholders:** customer issues, consultant issues, consultant leave requests and consultant roles lack matching implemented list APIs/actions in the current source (some point at old `api/...` URLs; roles calls an absent action). The shared table can append any supplied local data, but no new domain API was invented. These screens require their original feature/API work before a real server-paged feed can be connected.

## Salary selection

Pending-salary selections are now explicit checkboxes, with a selected-count label on Process Salary. Loading another batch preserves the selected IDs. A fresh first-page response clears old selections, so hidden cached Redux rows are not automatically included in a financial action. No salary processing was executed during validation.

The deduction report retains paired month/year validation, consultant selection and full filtered totals. Manual Page/Limit fields were removed. Its grouping includes a stable consultant/month identity and tie-break sort; deduction count is included in the projection used by its summary facet.

## Source locations and extension pattern

All Admin paths below are relative to `../RR-Admin`:

| File | Responsibility |
| --- | --- |
| `src/hooks/useAdminScrollFeed.js` | Batch size, response metadata, deduplication, request serialization, reset/stale guards, retry, write refresh and complete export |
| `src/hooks/useScrollSentinel.js` | IntersectionObserver using `admin-content-scroll`, including short-list viewport fill |
| `src/components/features/ReactDatatable.jsx` | Remote feed integration, server search, local bounded-array batching, loading/error/end UI and export |
| `src/components/features/StickyTableHeader.jsx` | Visible heading mirror, measured alignment and listener/observer cleanup |
| `src/hooks/useChatHistoryFeed.js` | Firebase archive cursor paging |
| `src/utils/api-function/index.js` | Successful mutation notification for mounted feeds |
| `src/layouts/header/index.js` | Explicit fixed top/left position |

For a simple list, pass `endpoint='api/v1/...'` to `ReactDatatable` and remove that screen's initial full-list dispatch. For a complex filtered screen, build the endpoint from its **applied** filters, call `useAdminScrollFeed(endpoint)` and pass `feed={feed}`. An absent selected wallet owner must use a null endpoint so old ledger rows clear and no unscoped request is sent.

Backend locations:

- `src/shared/utils/list-pagination.js`: existing opt-in bounded page/query/aggregate contract.
- `src/shared/utils/admin-list-pagination.js`: literal bounded search on an explicit readable-field allowlist, relation search respecting population projections, stable sorting and compatible paging.
- Existing list controller methods preserve their filters, role checks and population selections and return optional `pagination` with the original `result` shape. Requests omitting page/limit retain the legacy complete-array behavior for existing option/catalog consumers.
- Query lists apply skip/limit in MongoDB and count the same filter. Aggregated lists use a facet after search. The paged newsletter branch unions newsletter and customer email sources, normalizes/deduplicates email and then searches/pages the merged rows, using the most recent customer details for duplicate email records.
- Consultation history retains selected-person, type, status and date scope; its filtered count is derived from the same aggregation. Public review populations still exclude Admin-only contact fields.

The frontend understands `has_next_page`/`total_document`/`total_pages` and existing `total`/`totalPages` or `totalRecords` metadata. Backend helpers bound shared pages to 50; Admin requests 10.

## Verification

Run from RR-Backend:

```powershell
node scripts/validation/admin-pagination.test.cjs
node scripts/validation/admin-horizontal-header.test.cjs
node scripts/validation/pagination.test.cjs
node scripts/validation/pagination-source.cjs
node scripts/validation/admin-notifications-test.cjs
node scripts/validation/admin-build.cjs
```

Evidence collected:

- Five Admin behavior/contract tests pass: serialized append/dedup/retry, stale-filter protection, mutation refresh, disabled selection clearing, complete/failed export, scoped query counts/search/projections, facet paging, totals and role/privacy checks.
- Thirteen cross-surface regression tests pass, including Admin archive chat cursor paging through 25 unique messages.
- Four notification-recipient tests pass with API mocks: all matching active recipients, empty audience rejection, clearing previous manual selections on Apply, and rejecting unapplied filters. Tests follow the current Show filters/Apply filters workflow and perform no real send.
- JavaScript/JSX parsing passes across 663 source files in the five projects.
- Production Admin build passes with lint warnings; output is isolated under `.pagination-qa/admin-build`.
- Actual Brave interaction with the real shared Admin table and 25 **synthetic local** records verified page requests 1/2/3 at limit 10, retained rows, final stop, fixed top/column headings during scrolling, a failing page 2 followed by same-page Retry, search for record 25 and resetting to a 3-record filter.
- Horizontal-header follow-up: the immediate table parent was a layout wrapper rather than the horizontal scroller. The header now finds the actual overflow viewport, measures the original header's screen position, clips against the page/sidebar/browser bounds and captures nested scroll events. `min-w-0` on the Admin content flex item keeps overflow inside the table. Horizontal wheel/Shift-wheel over the fixed heading forwards to the real table scroller. Three geometry regression tests pass; Brave verification with a narrow table confirms Email/Status and Status/Description alignment after horizontal plus vertical scrolling, and S.No./Consultant alignment after returning left.
- Clicking Export while the UI had only 20 rows fetched pages 1/2/3 for all 25 records. The browser reached its save dialog; that dialog was cancelled, so no saved workbook file was inspected. Complete export data is also covered by the automated test.

The fixture is reproducible with `node scripts/validation/admin-browser-qa.cjs` at `http://127.0.0.1:5597`; it contacts no real API and uses no credentials. Stop it after testing.

These checks do not constitute a full authenticated walkthrough of every Admin action or a real-database integration/load test of every aggregation. No notifications, salary processing, payment or production write was executed.
