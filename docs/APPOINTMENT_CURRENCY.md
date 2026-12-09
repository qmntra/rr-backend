# Appointment INR/USD flow

Local source review and fixes: 2 December 2026. No Git commands, deployment, database migration or real payment was run.

## Currency and prices

- Appointment plan API: `GET /api/v1/appointment/plans` uses a valid authenticated `currency` first, then geolocation currency, then USD. This matches recharge and the consultant listing.
- Payment initiation uses authenticated token currency, then the customer's stored `wallet_currency`. An invalid/missing currency produces an error instead of silently choosing INR. Client-submitted currency and amount do not determine the charge.
- `PlatformSettings.appointment_plans[].price` stores INR prices; `price_usd` stores USD prices. These are separately configured prices, not exchange-rate conversions.
- A missing, negative or invalid price in one currency is not replaced with the other currency's number. Such a plan is omitted from that currency's catalogue and cannot initiate a payment. Existing zero-price validation is unchanged; the payment gateway still requires a positive payable amount.
- Booking records retain `amount` in major units and `currency`. App and website history format these stored fields; they do not convert historical payments into the viewer's current currency.

## Website

Home appointment cards, the appointment listing, the Book Now link and checkout use the same client appointment-plan endpoint and shared RTK Query cache. Authorization is supplied by `clientApi`; the session is a cache key, not a currency override.

This replaces server-fetched visible prices that had no browser login token or visitor geo headers. Initial server rendering, a changed session, loading and failed requests do not show an old account's price. Login/logout triggers the same auth-change event pattern used by recharge. Checkout payment is disabled while its current plan cannot be loaded. Duplicate server appointment-price requests were removed from Home and the appointment landing page.

Booking metadata continues to derive its canonical expert/duration route. Client-side plan validation handles availability using the viewer's current currency rather than validating it against an anonymous server-side USD catalogue. The existing sitemap catalogue helper remains available.

Files: `RR-Web/src/store/api/appointmentApi.js`, `src/store/hooks/useAppointment.js`, the appointment module components, Home, booking page and appointment history.

## Payment amounts

Backend `RazorpayService.createOrder` already converts major units to integer currency subunits. App and web checkout now accept the server's `amount` (appointments/reports) or `final_amount_to_pay` (recharge) and convert their major-unit response to subunits exactly once for SDK options. Recharge's payable amount takes priority if both fields exist.

Examples:

| Server amount | Currency | Order / SDK amount |
| --- | --- | --- |
| 2000 | INR | 200000 paise |
| 30 | USD | 3000 cents |
| 30.25 | USD | 3025 cents |

The displayed price, stored booking amount and analytics remain in major units. Only the order/checkout interfaces use subunits. See the [Razorpay checkout documentation](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/build-integration/).

## Verification and remaining runtime check

Isolated tests cover token/geo priority, INR/USD prices, missing currency-specific prices, trusted server pricing, stored booking currency, order units, app/web SDK options, recharge response compatibility, login/logout price refresh, visible card/checkout values and disabled loading state. No provider or live database is used by these tests.

After deployment, verify with INR and USD customer accounts: Home cards → appointment plans → booking summary → gateway → successful booking/history. Confirm that the merchant account supports international payments for USD; no merchant-dashboard capability or live charge was tested here.
