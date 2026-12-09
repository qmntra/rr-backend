# Consultant Happy Hours banner

Implemented locally on 1–2 December 2026 across RR-Backend, RR-Admin, RR-Web and RR-Expert. This switch controls a promotional banner only; prices, commissions, discounts and consultation availability are unchanged. Customer screens do not render it.

## Admin operation

1. Open **Management → Platform Settings**.
2. Find **Consultant Happy Hours → Show Happy Hours Banner**.
3. Enable or disable the checkbox, then click **Save**.
4. After the flag changes successfully, the backend emits `happy-hours-updated` with `{ happy_hours_enabled: true/false }`. Connected consultant clients update their existing Redux/RTK state directly; no extra HTTP request is made for that event.
5. Opening / refreshing Profile on web or Home in the app reads the existing settings API. Foreground / focus / network reconnection also refresh current settings. Socket connection / reconnection reads the API to recover any missed changes. There is no Happy Hours polling timer.

Default is **off**. Existing documents need no migration. Older clients omitting the field preserve the stored value. Updates accept JSON booleans `true`/`false`; strings are rejected.

## Data and files

| Responsibility | Location / contract |
| --- | --- |
| Stored field | `PlatformSettings.happy_hours_enabled`, Boolean, default `false` |
| Admin read/write | Existing `GET` / `POST /api/v1/platform-setting` |
| Client read | Existing `GET /api/v1/platform-setting/details`, `result.happy_hours_enabled` |
| Backend persistence / cache refresh | `src/modules/platform-settings/services/platform-settings.service.js` |
| Backend validation | `src/modules/platform-settings/validators/platform-settings.validator.js` |
| Admin toggle / Save payload | `RR-Admin/src/pages/management/platform-settings/index.js` |
| App banner / open and foreground reads | `RR-Expert/src/screens/main/home/HappyHoursBanner.jsx` |
| Web settings query | `RR-Web/src/store/api/commonApi.js` |
| Web banner | `RR-Web/src/app/(dashboard)/components/HappyHoursBanner.jsx` |
| Profile-only web placement | `RR-Web/src/app/(dashboard)/consultant-dashboard/profile/page.jsx` |
| Socket publication | `src/infrastructure/socket/socket-event.publisher.js`, called by the settings service after save/cache refresh |
| App socket state update | `RR-Expert/src/services/socket-service/index.js` and common reducer `UPDATE_HAPPY_HOURS` |
| Web socket cache update | `RR-Web/src/services/socket-service/index.js`, `commonApi.util.updateQueryData` |

The existing settings cache remains process-local and reloads after Save. The details API reads this one live flag from the persisted record with a one-field projection; open/reconnect reads therefore recover the latest value independently of another server's cache. Other settings keep their cache behavior. Publication happens only when an explicitly supplied flag changes, after existing write/cache steps complete. The broadcast contains only this already-public boolean, and consultant clients consume it without showing a notification toast. Multiple socket server processes require the deployment's existing shared Socket.IO adapter for cross-process delivery; this change does not add a Redis Socket.IO adapter.

## Placement and artwork

- **App:** an absolute overlay inside the existing **Important Announcement – New** box on Home. It covers that box, without adding another row or pushing availability / earnings content down. With the switch off, the same announcement is visible again. The overlay fills the parent's measured bounds; its Image has explicit 100% width/height. Compact artwork places all meaningful text, logo and bell in the center safe band so a wide announcement box can center-crop only the background. This final layout was checked on the connected physical Android phone.
- **Web:** only on consultant **Profile**, between the dark profile summary card and Revenue / Quick Actions. It uses the same available width and section spacing. Other dashboard pages do not mount it. The global ongoing-session button has higher stacking priority.
- Source images are **2172 × 724 pixels**. Web uses Next Image; app bundles its compact local image with content composed specifically for the thin announcement box. Both have accessibility descriptions.

The built-in image generation tool (`imagegen` skill) created the artwork. Inspected outputs are saved at:

- `RR-Expert/src/assets/images/home/happy-hours-app-join-us.png`
- `RR-Web/public/images/banners/happy-hours-web-join-us.png`

Current copy is **Dear Experts, Join us / Happy Hours Started**. The original company logo is rendered as a separate image over the blank logo space in the artwork, preserving its exact source bytes rather than asking the generator to redraw the brand. Web uses `public/assets/images/logo/logo.png`; app uses its identical copy at `src/assets/images/logo/revive-brand.png`.

### Generation prompt set

**Web:** Use case: ads-marketing. Create a finished ultra-wide 4:1 landscape banner for Revive Readings consultant web dashboard. Match the user's reference style: warm ivory cream background, elegant glossy deep teal rounded pill, bold white and warm gold italic headline, a shiny golden notification bell at right, subtle blurred plant at far right and cropped teal coffee mug at bottom. At left a small circular dark teal badge with neat text 'Re-vive'. Exact main typography: upper line 'Dear Experts,'; below small 'Join our'; large central pill 'Happy Hours Started' with 'Happy Hours' white and 'Started' golden yellow. Professional polished celebratory artwork, very readable, restrained decorative elements, generous safe padding, no other text, no watermark. Deliver 2400 x 600 or same 4:1 ratio.

**App:** Use case: ads-marketing. New compact mobile announcement banner for Revive Readings consultants. Warm ivory cream backdrop with glossy deep teal horizontal rounded pill, golden notification bell on far right, tiny teal Re-vive circular badge at far left, no plant or mug clutter. Critical production constraint: output a 3:1 landscape canvas, but ALL meaningful content must fit inside ONLY the central horizontal 44% of its height, with large plain cream safe bands above and below. This image will be center-cropped to a VERY WIDE 6.5:1 strip in a mobile announcement bar, so absolutely no important text/logo/bell outside the central 44% height. Inside this central band: small single top line 'Dear Experts, join our' and one main bold large line 'Happy Hours Started', white 'Happy Hours' and golden yellow 'Started' inside deep teal pill. All text centered, clear sans serif italic, no extra text, no watermark. Keep logo and bell small enough to also fit that central band. Match earlier reference palette and polished style. Need a thin horizontal composition readable when shown 360 x 56 pixels, not a tall poster. Canvas 2172x724, active content within y=205 through y=519 only.

Web preserves the source aspect ratio; app uses the intentionally composed center strip within the announcement box.

### Final copy / brand edit prompts

The built-in tool edited the preceding artwork with these prompts, and the original company logo was then layered by the components:

**App final edit:** Edit this compact mobile banner. Make ONLY two changes: (1) Change the small heading exactly to 'Dear Experts, Join us'. Replace 'join our' completely, never leave 'our'. (2) REMOVE the invented circular Re-vive badge at the left, leaving that entire former badge area clean matching ivory cream background. Do not generate any replacement logo or text there: the application will overlay its original brand asset at that exact position. Preserve everything else: the teal pill, main text 'Happy Hours Started', bell, cream palette, canvas dimensions, all positions, sizes, and especially the central narrow safe band with large plain cream bands above/below. This is center cropped into a 360 x 56 mobile announcement box. Do not add vertical padding inside the active center band or move content out of it.

**Web final edit:** Edit this web banner with ONLY two changes: (1) Replace the second-line words 'Join our' with EXACT text 'Join us'. Keep the same position, font and size. (2) Remove the invented circular Re-vive badge in the upper left, filling the former badge area with clean matching ivory cream background. Leave this space blank; do not invent another logo, wordmark or symbol, because the real company logo will be placed there as an original image asset by the website. Keep 'Dear Experts,' and 'Happy Hours Started', the teal pill, golden bell, mug, plant, lighting, colors, margins, dimensions and the entire rest of the composition unchanged.

## Global ongoing-session strip in RR-Expert

`src/navigation/stack-navigation/index.js` mounts one authenticated strip; the duplicate Home mount was removed. `src/screens/main/consultation/components/OngoingConsultation.jsx` follows AT-Astro's right-edge teal pill design, with rounded left corners, white copy and arrow. It is fixed 120 pixels above the content bottom plus any unconsumed safe-area inset, with higher elevation / z-index than the banner.

It appears on authenticated screens whenever existing socket state says a session is ongoing, and hides on Login and active chat / voice-call / video-call screens. Navigation state/readiness listeners are removed on unmount. Existing room verification, expired-room clearing, chat navigation and call deep links are preserved.

## Verification and rollout

Isolated tests cover persistence, old documents, omitted-field preservation, invalid types, cache refresh, changed-only publication, absent socket transport, socket-driven client state updates without HTTP, open / foreground refresh without polling, Admin payloads, Profile-only placement and ongoing-session resume behavior. Tests do not send notifications or create consultations. Compile checks are separate from physical-device end-to-end verification.

A separate loopback-only smoke check verified the real Socket.IO publisher sends both `true` and `false` to two connected local clients, without starting the application, connecting MongoDB or calling external providers.

Physical Android visual evidence: `.pagination-qa/happy-hours-phone.png` (before) and `.pagination-qa/happy-hours-phone-final.png` (final compact overlay, original brand logo and Join us copy). This confirms the app banner layout after Fast Refresh; it does not establish a production Admin-to-device end-to-end test.

### Live sync regression fix — 2 December 2026

Existing app sockets now rebind exactly one Happy Hours listener and one settings-on-connect listener instead of returning before registering them. Re-initializing a disconnected socket also reconnects it. A private Redux `happyHoursRevision` counter records socket updates; the settings saga captures its starting revision so an older in-flight API response cannot overwrite a newer socket flag. Other settings fields still refresh from that response. No polling timer was added.

Verified against the running local Admin (`localhost:5502`), local development API (`5501`) and the connected physical Android phone after reloading the updated app bundle: Admin **ON → Save** displayed the banner without refreshing the app; **OFF → Save** removed it and restored the announcement, again without an app refresh. The original OFF value was restored. Evidence: `.pagination-qa/happy-hours-live-on.png` and `.pagination-qa/happy-hours-live-off.png`. The updated eight focused client checks include repeated listener binding, reconnect and stale-response ordering; ten existing compatibility groups also pass. This is local development verification, not a production deployment.

After deploying backend and clients together, toggle on/off and Save; verify immediate updates on connected app Home and web Profile. Disconnect, change the setting, then reopen/reconnect and verify API recovery. Check that other dashboard pages have no banner. During an existing test consultation, visit Profile / Followers / history and resume through the floating strip. No deployment or production-setting update is included in this local change.
