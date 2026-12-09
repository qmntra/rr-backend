# Admin notification recipients

## Send to everyone in a customer filter, except specific people

1. Open Admin > Notifications and choose Customer.
2. Open Show customer filters, choose the desired filters, then click Apply filters.
3. Enable Send to all. This means all active customers matching the applied filters.
4. In Exclude recipients, choose anyone who should not receive this notification. Search by name, phone or email. Multiple exclusions are supported.
5. Check the displayed remaining-recipient and exclusion counts before sending.

For consultants, choose Consultant and enable Send to all. Exclude recipients works the same way; the all-mode scope is all active consultants. Customer-specific audience filters do not apply to consultants.

## Send only to 2-4 selected people

1. Choose the recipient type. For customers, apply the desired audience filters first.
2. Leave Send to all off.
3. Select each person in Select recipients. The menu stays open and existing chips remain selected when searching for another person.
4. Review "Will send only to N selected recipients." Only those selected IDs are submitted.

The dropdown renders ten matching choices at a time and adds more on scrolling. Search checks the complete loaded customer audience, including choices beyond the first ten. Consultant search uses the existing directory endpoint; searching finds people outside its initial results.

## Selection and error handling

- Applying filters, switching recipient type or switching all/manual mode clears old selections and exclusions. Reset also clears applied filters and the message.
- Editing customer filters requires Apply filters before selection or submission. This avoids sending to an older audience with newer filters displayed.
- Customer load failures block sending and provide Retry loading recipients.
- Manual mode requires at least one selected person. Excluding the complete matching customer audience also blocks sending.
- The count describes targeted accounts. Actual delivery still depends on valid Firebase tokens and provider results; it is not a delivery receipt.

## Implementation

- `../RR-Admin/src/pages/management/notifications/index.js`: separate selected/excluded state, count, validation and payload.
- `../RR-Admin/src/hooks/useNotificationRecipients.js`: independent customer audience loading, stale-request guards, local search, ten-choice rendering and consultant directory search.
- `src/modules/notification/controllers/notification.controller.js`: Admin/Superadmin gate, ID validation and exclusions enforced in the active-user database query before tokens are collected.

`POST /api/v1/notification/users/notify` accepts the existing message and recipient fields plus optional `exclude_user_ids`. The backend also accepts `excluded_user_ids` as an alias. Exclusions are deduplicated and applied with `$nin`; explicit IDs use `$in` together with `$nin`. Existing callers without exclusions keep their behavior.

Customer all-mode deliberately sends the complete filtered ID set minus exclusions, with `send_to_all: false`. This preserves all customer audience filters, which the notification endpoint itself does not implement. Consultant all-mode uses `send_to_all: true` plus exclusions. Manual mode sends only selected IDs and an empty exclusion array.

## Verification (local)

Run from RR-Backend:

```powershell
node scripts/validation/admin-notifications-test.cjs
node scripts/validation/notification-exclusions.test.cjs
node scripts/validation/admin-build.cjs
```

- Seven Admin tests pass using the real page and audience hook with mocked APIs/dispatch: full audience exclusions, four selected filtered recipients, contact search retaining selection, unapplied filters, empty audience, consultant modes and failed-load retry.
- Four backend tests pass with fake user models and mocked Firebase: exclusions in both recipient types, selected IDs plus exclusions, empty remaining audience and invalid ID rejection.
- Existing five Admin pagination tests pass. Source parsing passes across 664 files. Production Admin build succeeds with existing lint and browser-data warnings.
- Brave interaction with the actual ReactSelect controls and 25 synthetic customers verified four retained selection chips and a four-ID payload. All-mode excluding customer 01 and searched customer 25 produced exactly 23 target IDs and both exclusion IDs.
- Browser fixture styling/layout is separate from the authenticated full Admin shell. These checks do not prove Firebase delivery or a real-database integration.

The isolated browser fixture is reproducible with `node scripts/validation/admin-notification-browser-qa.cjs` at `http://127.0.0.1:5597`. It imports the real notification page, uses synthetic recipients and captures Redux dispatch into a visible payload preview. No saga/delivery service is connected. Stop it after use.

No real notifications, production writes, deployment or Git commands were performed.
