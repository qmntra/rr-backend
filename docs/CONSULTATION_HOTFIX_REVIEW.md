# Consultation V1 Hotfix: Current Flow and Reported Issues

Last synced: 3 November 2026 (Asia/Kolkata).

This document describes the current local working tree, including the user's staged hotfix and subsequent unstaged changes. It does not confirm deployment or production recovery. Technical remaining work is tracked in [the technical review](./CONSULTATION_HOTFIX_TECHNICAL_REVIEW.md).

## 1. The two reported production issues

1. Consultant ko same Accept/Reject request notification baar-baar milti thi. Accept kaam nahi karta tha; backend restart se repeated notifications rukti thi.
2. Usi consultant ke liye initiation par `Cannot read properties of undefined (reading 'status')` aata tha.

### Why pending cleanup was skipped before the staged fix

Old missed handler mein cleanup already tha, lekin room lookup ke baad:

```js
const room = consultation_rooms[roomId];
if (!room) return;
clearPendingRequest(room.customerId);
clearPendingRequest(room.consultantId);
```

Room present tha toh cleanup hota tha. Room missing tha toh early return ke karan customer/consultant ki pending entries memory mein bachti thi. Old reconnect/listener code stored entry ko validity check ke bina resend karta tha. Timer stopped hone ke baad bhi entry resend ho sakti thi; this was replay on reconnect/listen, not an independent repeating push interval.

Room and pending request are separate process-memory objects. Room delete hone ka matlab pending entry delete hona nahi tha. Room create hi na hua ho tab bhi pending entry exist kar sakti thi.

### Why the room could be missing

Old order:

```text
Initiate API -> history + pending entries
-> consultant/customer socket notifications
-> wait for Firebase calls -> save consultant busy -> HTTP response
-> customer emits create-consultation-room -> backend creates room
```

Consultant immediate Accept ya customer popup se immediate Cancel HTTP response se pehle aa sakta tha, jab room abhi bana hi nahi tha. Customer disconnect/refresh ya lost client create event bhi room creation prevent kar sakte the. The old raw delete-room handler also removed only the room. Which path caused the production incident is not established without incident logs.

### Why result.status crashed

Old duplicate-consultant branch used bare `return`, giving `undefined`. Controller then read `result.status`. A stale pending entry made later requests repeatedly enter this branch.

## 2. What is implemented now

| Area | Current implementation |
| --- | --- |
| Room readiness | `pendingConsultationRequest()` calls synchronous `createConsultationRoom(message_data)` before installing pending timer/entries and before sending any incoming notification. |
| Duplicate create | Existing client event remains supported. Existing room is left untouched, including its timer/progress. |
| Missing room fallback | Client create may recreate a room only from a matching active pending entry's server-stored payload. No active matching pending means no creation. A cancelled/expired request cannot be recreated by that late event. |
| Pending expiry | At 120 countdown ticks, interval and both matching pending entries are cleared before calling the missed handler. Missing room no longer prevents this timeout cleanup. |
| Pending identity | Entries include `roomId` and `counterpartId`. Cleanup and countdown updates match room identity. An old room's pending cleanup does not remove a newer request. |
| Pending replay | Connect and `listen-consultation-request` use `getActivePendingConsultationRequest()`. It requires positive `time_left` and room identity, and clears invalid/zero-time matching entries. |
| Duplicate initiation | Customer and consultant pending pre-checks run before history creation; pending helper repeats the checks and returns explicit `blocked`. The existing customer ongoing guard now validates that its room still exists. |
| Controller results | `result?.status` avoids the reported undefined access. Blocked returns 409; structured preparation/delivery failure returns 503. A newly created blocked/failed history is marked Cancelled with `end_time`. |
| Missing-room missed history | Matching Initiated history is marked Missed with `end_time`; busy consultant modes are restored online when found. This fallback is distinct from the ordinary room-present missed path. |
| Ongoing replay | Accept stores ongoing state and immediately sends the existing ongoing notification to both actors. Connect/listen validates room existence, joins the new socket to the room and sends the current timer snapshot. This subscription does not execute the billing-start event. |
| Rejoin check | Old/wrong requested room returns 409 while preserving another valid ongoing marker. Missing rooms remove matching stale markers. |
| End ordering | The billed end path now awaits settlement. Matching ongoing entries clear before final close pushes. This does not add duplicate-end locks or transactional settlement. |
| Web sticky state | Every socket connect requests ongoing state; stale local sticky state is reset and valid replay restores it. Existing session-closed notification clears the sticky state. |

### Current initiation order

```text
Validate request and existing pending/ongoing state
-> create ConsultationHistory
-> chat only: await initial Firebase chat messages
-> pending helper re-checks duplicates
-> create server room
-> store pending entries and start pending countdown
-> send consultant/customer socket notifications
-> await Firebase push attempts
-> controller saves consultant busy
-> return existing success response
-> client's create event arrives and leaves existing room unchanged
```

The ordering gap where a normal incoming notification preceded room creation is fixed. Initial chat writes, notification waits and the late controller busy save still exist; their failure/race risks are not claimed fixed.

### Current duplicate messages

```json
{ "status": false, "message": "Consultant already has a pending consultation request." }
```

```json
{ "status": false, "message": "You already have a pending consultation request." }
```

Both use HTTP 409. Existing customer ongoing conflict remains HTTP 404. Sending notifications does not prove a device received/read them; `delivered` means a socket emission was attempted to a connected user socket, while `queued` is the helper's result when no such emission was reported, not a durable-delivery guarantee.

## 3. App and website behavior

| Actor/client | Incoming waiting UI | Accept/Reject transport |
| --- | --- | --- |
| Customer website | Socket `consultation-request` sets `initiated: true`; popup can open before HTTP response. | Customer Cancel is a socket event. |
| Customer app (RR) | Same socket event sets initiated popup state; API response triggers client create event, not the popup. | Customer Cancel is socket-based in the inspected flow. |
| Consultant website | Socket notification opens incoming popup. Browser push is separate. | Accept/Reject socket events; no HTTP action fallback in current popup. |
| Consultant app (RR-Experts), foreground | FCM data -> Notifee incoming notification. Pending listener can also restore Notifee notification. | Foreground Notifee action -> saga -> authenticated API helper. |
| Consultant app, background | FCM background handler -> Notifee incoming notification. | Background Notifee action -> direct Axios action API. Authorization gap below still needs correction/verification. |

FCM delivery does not require an active Socket.IO connection, but valid token, device/network delivery and permission conditions still apply. The existence of an API action path alone does not guarantee authenticated action success.

**App gap found during synchronization:** RR-Experts background handler uses raw Axios without an Authorization header for the protected action/token routes. The backend middleware returns 401 when no token is supplied. No global Axios authorization defaults/interceptor was found in the inspected app source. Foreground API helpers do attach a bearer token. Background Accept/Reject therefore must not be documented as guaranteed to work merely because FCM was delivered.

Voice/video app actions currently request an Agora token before the action API, including Reject. Token failure can prevent the actual action request. The cold-start `getInitialNotification()` dispatch also omits `action`. These are remaining client issues, not fixes included in this backend patch.

## 4. Chat billing and refresh/rejoin

Chat accept, opening the chat screen and predefined expert messages do not define the billable start. The existing manual consultant message socket signal starts the chat timer. The expert may intentionally wait 5-6 minutes before that message.

**There is no accepted-to-billing-start 120-second timeout.** A temporary implementation of that timeout was removed because it broke this intended chat flow. The pending decision countdown still exists before acceptance.

Calls retain the existing join-based start signal. The handler currently adds both participant IDs even for one joining socket; it is not reliable proof of actual customer/Agora media connection. That readiness logic was not changed.

After a valid accept, browser refresh or app reopen can reconnect, receive ongoing state and restore rejoin UI while the same backend process retains the session. A server-side replay subscription does not start billing. Once started, timer/debits run on the backend; initial start still needs the existing client socket signal.

Refresh is not a universal repair: terminal sessions have no valid rejoin, server restart loses these memory maps, failed authentication is not repaired by replay, and never-delivered start/cancel/end signals are not automatically made successful.

## 5. Remaining execution gaps

- Missing-room Cancel/Reject still return before direct cleanup; normal requests now have server-created rooms, and the pending timeout is a backstop, but immediate terminal cleanup without a room is not universally implemented.
- Duplicate Accept/End and competing Accept/Cancel/Reject/Missed do not have one atomic winner or shared in-flight lock. Late started notifications remain possible.
- Consultant busy is still saved after push waits; a fast cancel/expiry can be followed by a late busy write.
- Cancel/Reject/Delete do not fully protect an accepted/billable session from inappropriate terminalization or settlement bypass.
- External notification waits can delay DB finalization/room cleanup. Debit/tick and final ledger operations are not made atomic or idempotent by this patch.
- Client socket-only actions lack acknowledgement/retry guarantees. The background app auth/action issues above remain open.
- Pending countdown is tick-based, not an absolute wall-clock deadline; event-loop delays can extend real elapsed time.
- Rooms, ongoing/pending maps, timers and invoices remain process-local. Backend restart and multiple-worker recovery are not implemented.

These are separate from the identified root paths for the two reported bugs. Do not claim the whole consultation lifecycle is now free of loopholes.

## 6. Validation and release checks

Focused ad-hoc source-body checks in this session used fake sockets/models/providers and controlled timers. They covered:

- Duplicate result handling, missing-room Cancel/Reject behavior and timeout cleanup.
- Ongoing replay before manual chat billing, socket subscription/timer snapshot, wrong-room protection and stale-room marker cleanup.
- Web reconnect sticky reset/replay and existing session-closed handling.
- Server room readiness before notifications, immediate accept/cancel before initiation resolves, duplicate create preserving room progress, late create not resurrecting a cancelled room, fallback using server pending payload and preparation failure without notifications/pending timer.

Syntax checks for both backend runtime files and whitespace checks passed during implementation. No live DB/providers, actual Socket.IO transport, real device/browser, Agora media or deployment was exercised by these fixtures.

The old claim of 47 passing regression tests is not a current acceptance result. The local ignored `tests/consultation-pending.test.js` targets an older, broader implementation (including removed start timeout and transaction behavior); it needs synchronization before it can serve as the current regression suite. The ad-hoc checks above are not that suite.

Before release, run two-client checks for immediate Accept, immediate Cancel, customer socket offline at initiate, request expiry, app background authenticated actions, refresh/rejoin before and after manual chat billing, normal end and simultaneous terminal actions. Verify backend restart separately; it is not covered by ordinary client restart recovery.

## 7. Source map and change boundary

- [Backend socket lifecycle](../src/modules/consultation/socket/consultation.socket.js): room helper, pending expiry, accept, start, end and replay.
- [Backend controller](../src/modules/consultation/controllers/consultation.controller.js): initiation result handling and ongoing check.
- [Web socket service](../../RR-Web/src/services/socket-service/index.js): popup notification and sticky reconnect handling.
- [Web incoming actions](../../RR-Web/src/app/consultation/components/IncomingRequest.jsx): socket-only consultant actions.
- [Web initiated popup](../../RR-Web/src/app/consultation/components/InitiatedRequest.jsx): socket state and customer cancel.
- [Customer app saga](../../RR/src/redux/saga/consultationSaga.js): create event after initiate response.
- [Customer app socket service](../../RR/src/services/socket-service/index.js): initiated/ongoing notifications.
- [Expert app foreground action saga](../../RR-Experts/src/redux/saga/consultationSaga.js), [foreground Notifee binding](../../RR-Experts/App.jsx), [background binding](../../RR-Experts/index.js).

Current runtime work in this discussion touched the two backend files and the Web socket-service file. RR and RR-Experts were inspected; they were not edited. Existing route names, event names, success response shape and billing formulas were preserved. Pricing-source and join-origin/auth redesign are outside this hotfix.
