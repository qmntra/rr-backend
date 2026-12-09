# Consultation V1: Technical Status and Remaining Work

Last synced: 3 November 2026 (Asia/Kolkata). This is a current-source companion to [the hotfix explanation](./CONSULTATION_HOTFIX_REVIEW.md), not an untouched historical audit or a claim that every finding is fixed.

Reference baseline: local HEAD `278ac23`, plus staged user changes and subsequent unstaged changes. Current source is authoritative; source links below intentionally omit historical line numbers.

## 1. Scope and invariants

Review covers instant chat/voice/video execution and pending/ongoing notification recovery. Scheduled appointments, pricing-source review, currency-formula redesign, role/auth redesign and adjacent wallet/profile work are not included in this implementation.

- Preserve routes, socket event names, successful initiation payload and normal chat/call flow.
- Chat predefined messages may precede manual consultant messages by several minutes. Manual-message billing start stays unchanged.
- No accepted-start timeout is installed. The only 120-count request deadline discussed here is pending expiry before acceptance.
- Replay uses `socket.join(roomId)` directly for delivery subscription; it does not call the join event's billing-start logic.
- No transaction, distributed lock, durable session recovery or universal provider isolation was added.

## 2. Current execution trace

### Initiate and room preparation

`initiateConsultationRequest()` checks the existing customer ongoing session through `getActiveOngoingConsultationRequest()`, then validates data/availability and pending state. History is saved before pending admission; initial chat Firebase writes are still awaited before admission.

`pendingConsultationRequest()` repeats customer/consultant pending checks and validates room ID. It calls synchronous `createConsultationRoom()` before any incoming notification. The cached platform settings getter is synchronous, so room preparation adds no asynchronous admission gap. Preparation failure returns structured `failed` before pending entries/timer or notifications are installed.

Room fields, including price/duration and commission expression, were moved from the old client-create handler into the shared helper. The normal call uses the backend-generated `message_data`; fallback uses a matching server-stored pending payload. This does not represent a new review of pricing policy or all HTTP input authority.

Both pending entries share a timer and carry room identity. Incoming socket sends happen first, then Firebase attempts are awaited, then the controller saves busy status and returns. The late busy save remains a race, not an implemented fix.

### Client create event

```text
No room ID -> ignore
Room already exists -> ignore; preserve progress
Room absent + active pending with matching room ID -> create from pending.message.data
Room absent + no matching active pending -> ignore
```

A stale create after cancellation/expiry cannot normally resurrect a terminal room once pending cleanup completed. This guard does not serialize concurrent terminal handlers or solve a failed DB transition.

### Expiry and replay

Timer counts 120 one-second callbacks. On zero: stop interval -> clear both matching pending entries -> call missed handler with fallback participant IDs. If missed finalization fails, replay memory is already cleared, but history/availability may need repair.

`getActivePendingConsultationRequest()` validates positive `time_left` and a room ID. It is not an absolute `expires_at`/wall-clock guard and does not independently verify DB status.

The missing-room missed branch conditionally updates Initiated history to Missed with `end_time` and restores busy modes online. Room-present missed, cancelled and rejected paths retain their older notification-before-finalization ordering. Their writes are not all conditional and do not all set `end_time`.

### Accept, start and billing

Accept clears matching pending and stores ongoing state before loading participants and sending accepted notifications. Ongoing is immediately published to both users. No accept lock, terminal-state claim or confirmed media-readiness marker was added.

Calls use the existing join signal; chat uses manual consultant `send-message`. One join still inserts both actor IDs into `room.users`; participant count therefore cannot prove two real joins. The 200 ms call-start callback and 3-second started notification remain in place without general lifecycle guards.

Ticks are async interval callbacks. Customer debits are still unawaited read/modify/save calls; their amounts are recorded in memory before confirmed write success. Backend timer ownership does not imply durable, atomic or exactly-once billing.

### End and ongoing recovery

`endConsultation()` now awaits billed settlement before its close notification path. Settlement itself clears the timer, emits stop, updates history/consultant, emits invoice, writes ledgers, then deletes the room. These operations are not a single transaction and no Completed/idempotency guard was introduced.

Matching ongoing markers clear before final close pushes. Duplicate end can still launch more than one settlement because there is no shared `end_promise`/lock.

`getActiveOngoingConsultationRequest()` requires both a marker and an existing room; it clears matching stale markers for absent rooms. It does not reconstruct a lost marker from MongoDB. Connect/listen replays the marker, subscribes the new socket to the room and sends `total_time` (zero before chat billing).

`checkOngoingConsultation()` rejects a different requested room with 409 without erasing the real marker. It returns `room_found: false` when there is no valid ongoing marker/room. The pre-existing customer ongoing initiation guard was retained and made stale-safe; it was not newly invented by this patch.

## 3. Historical finding IDs reconciled with current source

| ID | Topic | Current status |
| --- | --- | --- |
| HF-01 | Actor authentication/authorization | Outside this hotfix. Existing identity rules were not redesigned; the entire module is not declared authorized/safe. |
| HF-02 | Client room parameters | Room preparation now uses backend request data and client fallback uses saved pending data. Pricing/HTTP authority redesign is not claimed. |
| HF-03 | One join counted as both participants | Open; join/readiness logic intentionally unchanged. |
| HF-04 | Missing-room timeout leaves pending stuck | Fixed for timeout replay cleanup; final DB failure recovery remains open. |
| HF-05 | Pending admission and duplicate undefined result | Customer/consultant pending checks, explicit results and room-scoped cleanup implemented. Atomic cross-process reservation and late busy-write races remain open. |
| HF-06 | End not awaited / duplicate settlement | Await fixed. Duplicate end, partial-write recovery and idempotent settlement remain open. |
| HF-07 | Cancel/reject/delete after billing | Open; these paths lack complete lifecycle-state protection. |
| HF-08 | Debit/final accounting consistency | Open; no atomic debit, debit reconciliation or transaction added. |
| HF-09 | Accepted-but-not-started/disconnect policy | Blanket 120-second start deadline removed to preserve chat policy. Actual join tracking is separate work. Restart/rejoin is recovery assistance, not proof of media connection. |
| HF-10 | Create overwrite / raw delete | Existing-room overwrite and stale-create resurrection guarded. Active raw delete and delayed-start races remain open. |
| HF-11 | Async tick and zero-tick boundaries | Open; no tick serialization or new billing clock. |
| HF-12 | Wrong room removes valid ongoing state | Fixed for inspected marker/check/replay paths. Durable reconstruction and concurrent lifecycle races are separate. |
| HF-13 | History detail uses undefined id | Existing detail handlers still use `findById(id)` instead of supplied `consultationId`; not changed here. |
| HF-14 | Currency rounding | Deferred; outside the latest requested execution scope, not marked fixed. |
| HF-15 | Configuration/formula policy | Deferred; room helper preserves existing commission fallback and formulas. |
| HF-16 | Notification waits/errors | Open; waits and several unawaited socket-handler calls remain. |
| HF-17 | Invoice expiry/removal | Open; stored `timer_interval` versus removal's `timer` mismatch and old-invoice callback isolation not fixed. |
| HF-18 | Restart/multiple workers | Open; process-memory ownership and no durable reconciliation. |
| HF-19 | Adjacent profile/wallet authority | Historical adjacent-module audit, outside this patch and not revalidated as a current implementation result. |
| HF-20 | Invoice numbering/history reporting | `countDocuments()` invoice numbering remains; reporting redesign outside this patch. |

## 4. Execution gaps still requiring work

### A. Competing actions and accepted-session protection

Accept, cancel, reject, missed and delete do not share one conditional final decision. Duplicate accept can send repeated acceptance; late terminal action can delete a billable room. The delete-room handler clears timers/pending and only conditionally cancels Initiated history, but does not settle an Ongoing room or reliably finalize its ongoing/availability state.

A delayed 3-second accepted notification can still publish started after an end. The room-create fix does not fix that callback or all late actions. Required check: simultaneous actions, delayed user lookups and old events after a new request.

### B. Busy status and external waits

Notifications are sent before the controller's busy save. A fast accepted/cancelled/missed outcome may happen while the initial Firebase call is unresolved; the late controller save can re-busy a terminated request. Existing room-present missed/reject/cancel handlers await providers before their final DB/room updates. Firebase adapters catch many errors as failure results, but delayed/never-resolving calls can still hold the lifecycle.

History already exists when initial chat Firebase work runs. An exception there or another thrown admission/delivery failure goes to controller catch; structured blocked/failed compensation is not universal exception compensation.

### C. Settlement and start boundary

One or more end calls can race running ticks and unawaited customer debits. Awaiting final settlement fixes premature outer close notifications, not overlapping writers, partial saves, repeated payouts or duplicate ledgers. A zero-tick started room can still hit settlement's positive-duration validation. Test actual DB concurrency before a financial-safety claim.

### D. Missing-room direct cancel/reject

Socket wrappers and helpers still require an existing room before direct Cancel/Reject work. API action also returns 404 for a missing room. Normal initiation now creates that room before delivery, reducing this gap, but absence from another path still relies on pending timeout cleanup. It is incorrect to say every missing-room terminal operation now cleans immediately.

## 5. Client delivery/action gaps

| Path | Verified source behavior | Remaining implication |
| --- | --- | --- |
| Customer Web/RR initiated popup | Socket notification sets state; HTTP response alone does not open waiting popup. | Socket outage can hide immediate waiting UI. Reconnect can replay a still-valid pending or ongoing request; it does not acknowledge a lost cancel action. |
| Consultant Web actions | `IncomingRequest` emits accept/reject and clears/navigates without action API confirmation. | Disconnected event may not reach backend. No HTTP fallback or action acknowledgement is implemented. |
| Expert app foreground Notifee | `App.jsx` dispatches action; saga `postAPI` attaches bearer token. | Socket not required for action transport, but API/auth success remains required. |
| Expert app background Notifee | `index.js` uses direct Axios for protected action and token URLs without Authorization. | Backend auth middleware returns 401 without a header. No global Axios auth interceptor/default was found. This needs an app fix and real background-device check; do not describe this path as unconditionally successful. |
| Expert app cold start | `getInitialNotification()` dispatch does not include action. | Action API may receive no valid action; this path has not been repaired. |
| Expert app voice/video action | Agora token requested before action API for both accept and reject. | Token failure can prevent even rejection from reaching the backend. |
| Web session closed/reconnect | Socket handler now clears sticky ongoing state on existing close event and requests fresh ongoing state on each connect. | These Web changes were not replicated into mobile client handlers; inspected mobile close-event handlers differ. Real mobile reopening behavior still needs verification. |

FCM delivery and Socket.IO delivery are distinct. FCM can deliver with no socket. Rejoin/updates/billing-start signals still use the existing socket flow. Browser push click only opens/focuses the site; it does not directly accept/reject.

Sources: [Web incoming UI](../../RR-Web/src/app/consultation/components/IncomingRequest.jsx), [Web sockets](../../RR-Web/src/services/socket-service/index.js), [RR sockets](../../RR/src/services/socket-service/index.js), [expert foreground action](../../RR-Experts/src/redux/saga/consultationSaga.js), [expert bindings](../../RR-Experts/App.jsx), [expert background](../../RR-Experts/index.js), [protected routes](../src/api/v1/consultation.routes.js), [auth middleware](../src/shared/middlewares/auth.middleware.js).

## 6. Verification evidence and exclusions

Current-session focused checks execute actual source-body functions with mocked dependencies. No real provider or DB initialization is imported.

| Check group | Observed local result |
| --- | --- |
| Pending helper/expiry | Explicit blocked result; missing-room Cancel/Reject still leave entries until timeout; 120 ticks remove both pending entries/timer. |
| Duplicate-action inspection | Duplicate accept and duplicate end processing reproduced before the latest room-preparation refactor; no lock was subsequently added. |
| Ongoing/backend recovery | Valid pre-billing rejoin, socket subscription, timer snapshot, wrong-room protection, stale pair cleanup and awaited settlement ordering passed isolated checks. |
| Web sticky behavior | Reconnect requests ongoing data, clears stale state, replay restores button and session-closed clears it in a mocked socket check. |
| Room-before-notification | Immediate acceptance while initiate push wait is unresolved, immediate cancellation, duplicate-create preservation, terminal late-create suppression, active-pending fallback and preparation failure passed isolated checks. |
| Syntax/whitespace | Both backend files passed `node --check`; touched diffs passed whitespace checks. |

These are focused ad-hoc observations, not a fully integrated test-suite result. The ignored local `tests/consultation-pending.test.js` still reflects the old broader implementation; its former 47-pass claim is withdrawn as a current baseline. No new claim of live MongoDB rollback, exactly-once settlement or device delivery is supported.

Real Express/Socket.IO transport, foreground/background mobile actions with valid tokens, actual browser refresh, Agora media, provider timeouts, MongoDB concurrency, deployment state and multi-worker topology still need verification. A local source-body assertion cannot establish production delivery or financial correctness.

## 7. Compatibility and next decisions

No new socket event name or normal initiation response was required. The server-side room-first change allows existing customer create emitters to remain in place. The Web sticky handler has a small sync change; customer/expert mobile code was inspected but not modified.

Next execution work should address action confirmation/authorization, one terminal winner, duplicate settlement, late busy writes and client transport failures using the current contracts where feasible. Any real customer-join guard must use actual participant identity/readiness; it must not use delayed manual chat billing as a proxy for presence.

Sources for backend implementation: [socket lifecycle](../src/modules/consultation/socket/consultation.socket.js), [controller](../src/modules/consultation/controllers/consultation.controller.js), [Socket.IO registry](../src/infrastructure/socket/socket.service.js). Server restarts lose business maps; client app restart merely reconnects to the same surviving backend state. Restart is not a general repair strategy.
