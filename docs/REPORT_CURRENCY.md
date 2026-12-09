# Report currency and recharge wording

Implemented on 2 December 2026 for the customer app, website and Backend.

Reports retain their existing HTTP array/object response shapes and both stored price fields: `price` is INR and `price_usd` is USD. Admin editing still receives these original fields.

- Native report list, details and final amount use the customer wallet currency, with existing platform display currency as a fallback. A shared pure helper selects the corresponding stored field. Missing prices never borrow the other denomination; purchase controls are disabled when unavailable.
- Website report prices on Home, listing, details and checkout use the existing platform-settings API's session/country display currency. All price components share that endpoint's session-specific RTK cache. Login/logout changes the session key; loading and errors hide stale currency amounts. Server-rendered report content/metadata remain, while browser pricing waits for the actual viewer currency.
- Backend payment initiation uses valid token currency first, then the customer's wallet currency. It rejects invalid account currency or missing/invalid selected-currency prices before creating an order or purchase. Client-supplied amount/currency do not set the charged amount. Report payment responses retain major currency units; the existing shared Razorpay adapter and app/web checkout perform their established integer-subunit mapping.
- Website recharge badges now match the app exactly: `+10% extra value`, rather than a bare `10%`. Percentage and bonus calculations are unchanged.

Verification uses isolated provider/model fixtures and actual client helpers/components: both denominations, missing/invalid prices, session changes, checkout disable states and server-authoritative orders. No real payment was created during these checks. Local test/validation files remain ignored.
