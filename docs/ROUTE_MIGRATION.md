# Route Migration Map

For the role-combined and module-wise frontend migration view, see [ROUTE_MIGRATION_MATRIX.md](./ROUTE_MIGRATION_MATRIX.md).

This document tracks routes moved from role-based route files into domain modules.
Controller method bodies are intentionally unchanged during this migration.

Important URL rule: the old frontend API base was `/api`; the new frontend API base is `/api/v1`. Therefore every `Old route` below starts with `/api/...`, while every `New route` starts with `/api/v1/...`.

## Complete legacy route ownership map

The old mixed route files and their current domain owners are mapped below. These are the original pre-migration route groups, not intermediate route names.

| Original old route group | Current new route group | Domain |
| --- | --- | --- |
| `/api/common/create-consultant-enquiry` | `POST /api/v1/consultant/enquiry` | Consultant |
| `/api/common/subscribe-newsletter` | `POST /api/v1/newsletter/subscribe` | Newsletter |
| `/api/common/get-platform-settings` | `GET /api/v1/platform-setting/details` | Platform Settings |
| `/api/common/get-appointment-plans` | `GET /api/v1/appointment/plans` | Appointment |
| `/api/common/get-celebrity-consultants` | `GET /api/v1/consultant/celebrity` | Consultant |
| `/api/common/get-consultants` | `GET /api/v1/consultant/list` | Consultant |
| `/api/common/get-consultants-by-expertise` | `GET /api/v1/consultant/expertise` | Consultant |
| `/api/common/get-consultant` | `GET /api/v1/consultant/detail` | Consultant |
| `/api/common/get-consultant-by-slug` | `GET /api/v1/consultant/profile/slug` | Consultant |
| `/api/common/get-consultant-ratings` | `GET /api/v1/rating/consultant` | Ratings |
| `/api/common/get-recharge-plans` | `GET /api/v1/recharge/plans` | Recharge |
| `/api/common/get-reports` | `GET /api/v1/report/catalog` | Reports |
| `/api/common/get-expertises` | `GET /api/v1/expertise` | Expertise |
| `/api/common/get-categories-by-module` | `GET /api/v1/category/module/categories` | Categories |
| `/api/common/get-blogs` | `GET /api/v1/blog/published` | Blogs |
| `/api/common/get-blog-by-title` | `GET /api/v1/blog/published/title` | Blogs |
| `/api/common/get-blog-by-slug` | `GET /api/v1/blog/published/slug` | Blogs |
| `/api/common/get-landing-ratings` | `GET /api/v1/rating/featured` | Ratings |
| `/api/common/increment-blog-view` | `PATCH /api/v1/blog/view` | Blogs |
| `/api/common/like-blog` | `PATCH /api/v1/blog/like` | Blogs |
| `/api/common/get-static-page` | `GET /api/v1/content/static-page` | Content |
| `/api/common/mark-offline-consultant-status` | `PATCH /api/v1/consultant/availability/offline` | Consultant |
| `/api/common/razorpay-recharge-webhook` | `POST /api/v1/recharge/payment/webhook` | Recharge |
| `/api/common/razorpay-report-payment-webhook` | `POST /api/v1/report/payment/webhook` | Reports |
| `/api/common/razorpay-appointment-payment-webhook` | `POST /api/v1/appointment/payment/webhook` | Appointment |

The old `/api/content`, `/api/customer`, `/api/consultant`, `/api/management`, `/api/master`, `/api/report`, and `/api/consultation` route groups are also split into the current domain routes documented in the tables below. Routes that remain in the same domain keep their endpoint purpose; only the module ownership and `/api/v1` base change.

## Completed migrations

| Old route | New route | Domain | Access |
| --- | --- | --- | --- |
| `POST /api/customer/initiate-appointment-payment` | `POST /api/v1/appointment/payment/initiate` | Appointment | Customer |
| `POST /api/customer/verify-appointment-payment` | `POST /api/v1/appointment/payment/verify` | Appointment | Customer |
| `POST /api/customer/cancel-appointment-payment` | `POST /api/v1/appointment/payment/cancel` | Appointment | Customer |
| `GET /api/customer/last-successful-appointment-booking` | `GET /api/v1/appointment/booking/last-successful` | Appointment | Customer |
| `GET /api/customer/appointment-booking-history` | `GET /api/v1/appointment/booking/history` | Appointment | Customer |
| `GET /api/management/appointment-booking` | `GET /api/v1/appointment/booking` | Appointment | Admin |
| `PATCH /api/management/assign-appointment` | `PATCH /api/v1/appointment/booking/assign` | Appointment | Admin |
| `PATCH /api/management/update-appointment-status` | `PATCH /api/v1/appointment/booking/status/manage` | Appointment | Admin |
| `POST /api/common/razorpay-appointment-payment-webhook` | `POST /api/v1/appointment/payment/webhook` | Appointment | Public webhook |
| `POST /api/customer/initiate-recharge` | `POST /api/v1/recharge/payment/initiate` | Recharge | Customer |
| `POST /api/customer/verify-recharge-payment` | `POST /api/v1/recharge/payment/verify` | Recharge | Customer |
| `POST /api/customer/cancel-recharge-payment` | `POST /api/v1/recharge/payment/cancel` | Recharge | Customer |
| `GET /api/customer/get-recharge-history` | `GET /api/v1/recharge/transactions` | Recharge | Customer |
| `POST /api/customer/manage-customer-wallet` | `POST /api/v1/wallet/customer/adjust` | Wallet | Admin |
| `POST /api/common/razorpay-recharge-webhook` | `POST /api/v1/recharge/payment/webhook` | Recharge | Public webhook |
| `GET /api/customer/get-address-book` | `GET /api/v1/address-book` | Address Book | Customer |
| `GET /api/customer/get-active-address-book` | `GET /api/v1/address-book/active` | Address Book | Customer |
| `POST /api/customer/create-address-book` | `POST /api/v1/address-book` | Address Book | Customer |
| `PATCH /api/customer/update-address-book` | `PATCH /api/v1/address-book` | Address Book | Customer |
| `DELETE /api/customer/delete-address-book` | `DELETE /api/v1/address-book` | Address Book | Customer |
| `PATCH /api/customer/select-address-book` | `PATCH /api/v1/address-book/select` | Address Book | Customer |
| `GET /api/customer/get-newsletter-subscriptions` | `GET /api/v1/newsletter/subscriptions` | Newsletter | Admin |
| `GET /api/report/summary/dashboard` | `GET /api/v1/analytics/dashboard` | Analytics | Admin |
| `GET /api/report/summary/recent-activity` | `GET /api/v1/analytics/recent-activity` | Analytics | Admin |
| `GET /api/report/customers/recent-activity` | `GET /api/v1/analytics/customers/recent-activity` | Analytics | Admin |
| `GET /api/report/consultants/recent-activity` | `GET /api/v1/analytics/consultants/recent-activity` | Analytics | Admin |
| `GET /api/report/summary/recharge` | `GET /api/v1/analytics/recharge/report` | Analytics | Admin |
| `GET /api/report/summary/instant-consultation` | `GET /api/v1/analytics/instant-consultation/report` | Analytics | Admin |
| `GET /api/report/history/instant-counsultation` | Removed as unused; no replacement route | — | — |
| `GET /api/report/history/customer-wallet` | Removed as unused; no replacement route | — | — |

## Product reports

The customer report purchase APIs, admin report catalog APIs, and purchased-report management APIs now belong to the product `reports` domain and are mounted under `/api/v1/report`.

## Completed domain extraction

The mixed `common` and `management` modules are no longer used by the API routes. Consultant public query logic is under the Consultant module; categories, platform settings, admin users, notifications, salary, wallet, content, announcements, predefined messages, ratings, blogs, recharge, reports, appointments, and analytics each have domain-owned route/controller files.

The legacy `src/modules/common`, `src/modules/management`, and `src/modules/master` directories have been removed after their source files were migrated.

The domain extraction and route ownership audit is complete.

Additional ownership moves:

| Existing route | Owning controller |
| --- | --- |
| `/api/v1/consultation/customer/history` | `modules/consultation/controllers/consultation.controller.js#getCustomerConsultationHistory` |
| `/api/v1/consultation/consultant/history` | `modules/consultation/controllers/consultation.controller.js#getConsultantConsultationHistory` |
| `/api/v1/rating/submit` | `modules/rating/controllers/rating.controller.js#submitCustomerRating` |
| `/api/v1/rating/consultant` | `modules/rating/controllers/rating.controller.js#getConsultantRatings` |
| `/api/v1/rating/received` | `modules/rating/controllers/rating.controller.js#getReceivedRatings` |
| `/api/v1/wallet/customer` | `modules/wallet/controllers/wallet.controller.js#getCustomerWalletLedger` |
| `/api/v1/wallet/consultant` | `modules/wallet/controllers/wallet.controller.js#getConsultantWalletLedger` |
| `/api/v1/newsletter/subscriptions` | `modules/newsletter/controllers/newsletter.controller.js#getNewsletterSubscriptions` |

Role-miscellaneous cleanup:
    
- Customer consultation-history/wallet/rating/follower methods were removed from the customer miscellaneous controller after moving to their owning domains.
- Consultant dashboard logic now lives in `modules/consultant/controllers/consultant.controller.js` and is exposed at `/api/v1/consultant/overview`.
- Consultant history, customer-list, rating, and follower route handlers use Consultation, Ratings, and Followers domain controllers.
- Consultation public endpoints are declared before one grouped protected middleware boundary; customer and consultant protected endpoints follow it.
- Wallet history controller now contains only wallet-ledger handlers; the unused consultation-report handler was removed.
- System reset is owned by `modules/system/controllers/system.controller.js`; the active salary routes use salary handlers only.

Blog routes and controller methods are now separated:

| Old route group | New route group | Controller |
| --- | --- | --- |
| `/api/content/*blog*` | `/api/v1/blog/...` | `modules/blog/controllers/blog.controller.js` |

Website/In-house blog listing uses separate methods and logic in the same domain controller:

| Route | Controller |
| --- | --- |
| `/api/v1/blog/list` | `modules/blog/controllers/blog.controller.js#getBlogList` |
| `/api/v1/blog/published` | `modules/blog/controllers/blog.controller.js#getPublishedBlogs` |
| `/api/v1/blog/published/title` | `modules/blog/controllers/blog.controller.js#getPublishedBlogByTitle` |
| `/api/v1/blog/published/slug` | `modules/blog/controllers/blog.controller.js#getPublishedBlogBySlug` |

The Admin `GET /api/v1/blog` route uses `blog.controller.js#getBlogs`; it is not interchangeable with the published website listing.

Current admin blog routes:

| Method | Current route | Handler |
| --- | --- | --- |
| `GET` | `/api/v1/blog` | `blog.controller.js#getBlogs` |
| `GET` | `/api/v1/blog/detail?blogId=:blogId` | `blog.controller.js#getBlogDetail` |
| `POST` | `/api/v1/blog` | `blog.controller.js#createBlog` |
| `PATCH` | `/api/v1/blog` | `blog.controller.js#updateBlog` |
| `DELETE` | `/api/v1/blog` | `blog.controller.js#deleteBlog` |
| `PATCH` | `/api/v1/blog/status/toggle` | `blog.controller.js#toggleBlogStatus` |

Legacy common blog URLs are migrated to the Blogs domain. The complete old-to-new mapping is:

| Original old route | Current new route | Controller |
| --- | --- | --- |
| `GET /api/common/get-blogs` | `GET /api/v1/blog/published` | `blog.controller.js#getPublishedBlogs` |
| `GET /api/common/get-blog` | `GET /api/v1/blog/detail?blogId=:blogId` | `blog.controller.js#getBlogDetail` |
| `GET /api/common/get-blog-by-title` | `GET /api/v1/blog/published/title` | `blog.controller.js#getPublishedBlogByTitle` |
| `GET /api/common/get-blog-by-slug` | `GET /api/v1/blog/published/slug` | `blog.controller.js#getPublishedBlogBySlug` |

- `/get-blogs` → `blog.controller.js#getPublishedBlogs`
- `/get-blog` → `blog.controller.js`
- `/get-blog-by-title` → `blog.controller.js#getPublishedBlogByTitle`
- `/get-blog-by-slug` → `blog.controller.js#getPublishedBlogBySlug`

## Master route migrations

The old `/api/master/...` routes are now split into domain routes. Controller implementations also live in the named domain modules:

| Route group | Controller module |
| --- | --- |
| `/api/master/get-skills` and related Skill routes | `GET /api/v1/skill` and related routes → `modules/skill/controllers/skill.controller.js` |
| `/api/master/get-remedies` and related Remedies routes | `GET /api/v1/remedy` and related routes → `modules/remedy/controllers/remedy.controller.js` |
| `/api/master/get-expertises` and related Expertise routes | `GET /api/v1/expertise` and related routes → `modules/expertise/controllers/expertise.controller.js` |
| `/api/master/get-languages` and related Language routes | `GET /api/v1/language` and related routes → `modules/language/controllers/language.controller.js` |
| `/api/master/get-gifts` and related Gift routes | `GET /api/v1/gift` and related routes → `modules/gift/controllers/gift.controller.js` |
| `/api/master/create-master-image` and related image routes | `GET /api/v1/master-image` and related routes → `modules/master-image/controllers/master-image.controller.js` |
Recharge plans are now merged into the Recharge domain:

| Old route | New route | Domain |
| --- | --- | --- |
| `/api/master/get-recharge-plans` | `GET /api/v1/recharge/plans` | Recharge |
| `/api/master/create-recharge-plan` | `POST /api/v1/recharge/plans` | Recharge |
| `/api/master/create-update-recharge-plan` | `POST /api/v1/recharge/plans/manage` | Recharge |
| `/api/master/update-recharge-plan` | `PATCH /api/v1/recharge/plans` | Recharge |
| `/api/master/delete-recharge-plan` | `DELETE /api/v1/recharge/plans` | Recharge |
| `/api/master/change-recharge-plan-status` | `PATCH /api/v1/recharge/plans/status/toggle` | Recharge |

## Content migrations

Content now owns only static pages. Public static-page reads are above the auth middleware and admin writes are below it. Testimonials are not present in the current RR-Backend controller/model set, so no placeholder logic was added.

| Old route | New route | Domain |
| --- | --- | --- |
| `/api/content/get-announcements` | `GET /api/v1/announcement` | Announcement |
| `/api/content/get-predefined-messages` | `GET /api/v1/predefined-message` | Predefined Message |
| `/api/content/get-ratings` | `GET /api/v1/rating` | Ratings |

## Current route-file convention

Every V1 domain route file follows this order:

1. Normal imports
2. Multer/upload configuration, where required
3. Router declaration
4. `GET /health` module health endpoint
5. Public routes
6. `//* Middleware - Protected`
7. `// Todo: Admin`, then `// Todo: Customer`, then `// Todo: Consultant`

The old `GET /` route that returned `This is ... routes` has been removed from module route files. The frontend should use actual module endpoints at `/`, and module diagnostics at `/health`.

### Route naming cleanup

The generic `/list` suffix is no longer used in V1 route files. The table below documents the previously planned/intermediate paths only for frontend reference; the left column is not the original pre-migration route map. Collection endpoints now use `/` or a meaningful resource name:

| Previous/intermediate route | Current route | Purpose |
| --- | --- | --- |
| `GET /api/v1/category/list` | `GET /api/v1/category` | Category collection |
| `GET /api/v1/skill/list` | `GET /api/v1/skill` | Skill collection |
| `GET /api/v1/expertise/list` | `GET /api/v1/expertise` | Expertise collection |
| `GET /api/v1/language/list` | `GET /api/v1/language` | Language collection |
| `GET /api/v1/remedy/list` | `GET /api/v1/remedy` | Remedies collection |
| `GET /api/v1/gift/list` | `GET /api/v1/gift` | Gift collection |
| `GET /api/v1/master-image/list` | `GET /api/v1/master-image` | Master image collection |
| `GET /api/v1/rating/list` | `GET /api/v1/rating` | Rating collection |
| `GET /api/v1/predefined-message/list` | `GET /api/v1/predefined-message` | Predefined message collection |
| `GET /api/v1/profile/list` | `GET /api/v1/profile` | Customer profile collection |
| `GET /api/v1/welcome-message/list` | `GET /api/v1/welcome-message` | Welcome message collection |
| `GET /api/v1/address-book/list` | `GET /api/v1/address-book` | Customer address collection |
| `GET /api/v1/consultant/list` | `GET /api/v1/consultant/list` | Public consultant collection |

### Module health routes

Each V1 module exposes `GET /api/v1/<module>/health`. For example:

```text
GET /api/v1/blog/health
GET /api/v1/report/health
GET /api/v1/recharge/health
GET /api/v1/consultation/health
```

## Canonical frontend route names

These are the current routes to use after migration. The module prefix is already the resource name, so generic `/list` and module root health routes are not used.

| Feature | Public/current route | Protected/current route |
| --- | --- | --- |
| Blogs | `GET /api/v1/blog/published`, `GET /api/v1/blog/published/title`, `GET /api/v1/blog/published/slug` | `GET /api/v1/blog`, `GET /api/v1/blog/detail?blogId=:blogId`, `POST /api/v1/blog`, `PATCH /api/v1/blog`, `DELETE /api/v1/blog` |
| Reports | `GET /api/v1/report/catalog`, `GET /api/v1/report/catalog/detail`, `POST /api/v1/report/payment/webhook` | Admin `GET /api/v1/report/purchases`, `PATCH /api/v1/report/purchases/mark-delivered`, `GET/POST/PATCH/DELETE /api/v1/report`, `PATCH /api/v1/report/status`; Customer `POST /api/v1/report/payment/initiate`, `POST /api/v1/report/payment/verify`, `POST /api/v1/report/payment/cancel`, `GET /api/v1/report/purchase/latest-successful`, `GET /api/v1/report/purchases/history` |
| Recharge | `GET /api/v1/recharge/plans`, `POST /api/v1/recharge/payment/webhook` | Admin `POST /api/v1/recharge/plans`, `POST /api/v1/recharge/plans/manage`, `PATCH /api/v1/recharge/plans`, `DELETE /api/v1/recharge/plans`, `PATCH /api/v1/recharge/plans/status/toggle`; Customer `POST /api/v1/recharge/payment/initiate`, `POST /api/v1/recharge/payment/verify`, `POST /api/v1/recharge/payment/cancel`, `GET /api/v1/recharge/transactions` |
| Wallet | — | Admin `GET /api/v1/wallet/customer/ledger`, `GET /api/v1/wallet/consultant/ledger`, `POST /api/v1/wallet/customer/adjust`; Customer `GET /api/v1/wallet/customer`; Consultant `GET /api/v1/wallet/consultant` |
| Analytics | — | Admin `GET /api/v1/analytics/dashboard`, `GET /api/v1/analytics/recent-activity`, `GET /api/v1/analytics/customers/recent-activity`, `GET /api/v1/analytics/consultants/recent-activity`, `GET /api/v1/analytics/recharge/report`, `GET /api/v1/analytics/instant-consultation/report` |
| Categories | — | `GET /api/v1/category`, `GET /api/v1/category/details?categoryId=:categoryId`, `GET /api/v1/category/modules`, `GET /api/v1/category/module/categories` |
| Consultant discovery | `GET /api/v1/consultant/list`, `GET /api/v1/consultant/celebrity`, `GET /api/v1/consultant/expertise`, `GET /api/v1/consultant/profile/slug`, `POST /api/v1/consultant/enquiry` | `GET /api/v1/consultant`, `GET /api/v1/consultant/active`, `GET /api/v1/consultant/detail`, `POST /api/v1/consultant`, `PATCH /api/v1/consultant`, `DELETE /api/v1/consultant` |
| Address Book | — | `GET /api/v1/address-book`, `GET /api/v1/address-book/active`, `POST /api/v1/address-book` |
| Platform Settings | `GET /api/v1/platform-setting/details` | Admin `GET/POST /api/v1/platform-setting`, `GET /api/v1/platform-setting/exchange-rates`, `POST /api/v1/platform-setting/exchange-rates/refresh` |

For every module, the diagnostic endpoint is separate from business routes:

```text
GET /api/v1/<module>/health
```

## Legacy module splits

### Customer routes

Current customer-owned routes:

| Method | Current route | Handler |
| --- | --- | --- |
| `GET` | `/api/v1/customer/get-customers` | `customer.controller.js#getCustomers` |
| `GET` | `/api/v1/customer/get-customer` | `customer.controller.js#getCustomer` |
| `PATCH` | `/api/v1/customer/status/toggle` | `customer.controller.js#toggleCustomerStatus` |
| `GET` | `/api/v1/customer/profile` | `customer.controller.js#getCustomerProfile` |
| `PATCH` | `/api/v1/customer/profile` | `customer.controller.js#updateCustomerProfile` |
| `PATCH` | `/api/v1/customer/fcm-token` | `customer.controller.js#updateFCMToken` |
| `GET` | `/api/v1/consultation/customer/consultants` | `consultation.controller.js#getCustomerConsultants` |


| Original old route | Current new route |
| --- | --- |
| `/api/customer/get-customer*` | `/api/v1/customer/...` |
| `/api/customer/initiate-recharge`, `/verify-recharge-payment`, `/cancel-recharge-payment`, `/get-recharge-history` | `/api/v1/recharge/payment/...`, `/api/v1/recharge/transactions` |
| `/api/customer/initiate-report-payment`, `/verify-report-payment`, `/cancel-report-payment` | `/api/v1/report/payment/...` |
| `/api/customer/last-successful-report-purchase`, `/purchase-report-history` | `/api/v1/report/purchase/latest-successful`, `/api/v1/report/purchases/history` |
| `/api/customer/initiate-appointment-payment`, `/verify-appointment-payment`, `/cancel-appointment-payment` | `/api/v1/appointment/payment/...` |
| `/api/customer/last-successful-appointment-booking`, `/appointment-booking-history` | `/api/v1/appointment/booking/last-successful`, `/api/v1/appointment/booking/history` |
| `/api/customer/get-consultation-history*` | `/api/v1/consultation/customer/history*` |
| `/api/customer/get-wallet-history` | `/api/v1/wallet/customer` |
| `/api/customer/submit-rating` | `/api/v1/rating/submit` |
| `/api/customer/get-consultants-by-customer` | `/api/v1/consultation/customer/consultants` |
| `/api/customer/follow-unfollow-consultant`, `/get-followed-consultants`, `/is-following` | `/api/v1/follower/toggle`, `/my-following`, `/check-status` |
| `/api/customer/get-address-book*`, `/create-address-book`, `/update-address-book`, `/delete-address-book`, `/select-address-book` | `/api/v1/address-book/...` |
| `/api/customer/get-profiles*`, `/create-profile`, `/update-profile`, `/delete-profile` | `/api/v1/profile/...` |
| `/api/customer/get-matching-profiles*`, `/create-matching-profile`, `/update-matching-profile`, `/delete-matching-profile` | `/api/v1/profile/matching...` |

### Consultant routes

Current consultant-owned routes:

| Audience | Method | Current route | Handler |
| --- | --- | --- | --- |
| Public | `GET` | `/api/v1/consultant/list` | `consultant.controller.js#getConsultantList` |
| Public | `GET` | `/api/v1/consultant/celebrity` | `consultant.controller.js#getCelebrityConsultants` |
| Public | `GET` | `/api/v1/consultant/expertise` | `consultant.controller.js#getConsultantsByExpertise` |
| Public | `GET` | `/api/v1/consultant/contacts` | `consultant.controller.js#getConsultantContacts` |
| Public | `GET` | `/api/v1/consultant/profile/slug` | `consultant.controller.js#getConsultantProfileBySlug` |
| Public | `POST` | `/api/v1/consultant/enquiry` | `consultant.controller.js#createConsultantEnquiry` |
| Admin | `GET` | `/api/v1/consultant` | `consultant.controller.js#getConsultants` |
| Admin | `GET` | `/api/v1/consultant/active` | `consultant.controller.js#getActiveConsultants` |
| Admin | `GET` | `/api/v1/consultant/detail` | `consultant.controller.js#getConsultantDetail` |
| Admin | `POST` | `/api/v1/consultant` | `consultant.controller.js#createConsultant` |
| Admin | `PATCH` | `/api/v1/consultant` | `consultant.controller.js#updateConsultant` |
| Admin | `DELETE` | `/api/v1/consultant` | `consultant.controller.js#deleteConsultant` |
| Admin | `PATCH` | `/api/v1/consultant/status/toggle` | `consultant.controller.js#toggleConsultantStatus` |
| Admin | `PATCH` | `/api/v1/consultant/availability/toggle/admin` | `consultant.controller.js#toggleConsultantAvailability` |
| Admin | `GET` | `/api/v1/consultant/enquiry` | `consultant.controller.js#getConsultantEnquiry` |
| Consultant | `GET` | `/api/v1/consultant/profile` | `consultant.controller.js#getConsultantProfile` |
| Consultant | `PATCH` | `/api/v1/consultant/profile` | `consultant.controller.js#updateConsultantProfile` |
| Consultant | `PATCH` | `/api/v1/consultant/fcm-token` | `consultant.controller.js#updateFCMToken` |
| Consultant | `PATCH` | `/api/v1/consultant/availability/toggle` | `consultant.controller.js#toggleMyAvailability` |
| Consultant | `GET` | `/api/v1/consultant/overview` | `consultant.controller.js#getConsultantOverview` |
| Consultant | `PATCH` | `/api/v1/consultant/availability/offline` | `consultant.controller.js#setConsultantAvailabilityOffline` |

| Original old route | Current new route |
| --- | --- |
| `/api/consultant/get-consultant-enquiry`, `/get-consultants*`, `/create-consultant`, `/update-consultant`, `/delete-consultant`, `/change-consultant-status` | `/api/v1/consultant/...` under the Admin section |
| `/api/consultant/get-consultant-detail`, `/update-consultant-profile`, `/update-consultant-fcm-token`, `/update-consultation-profile-status` | `/api/v1/consultant/...` under the Consultant section |
| `/api/consultant/get-welcome-messages*`, `/create-welcome-message`, `/update-welcome-message`, `/delete-welcome-message`, `/select-welcome-message` | `/api/v1/welcome-message/...` |
| `/api/consultant/get-leave-request`, `/get-past-leave-request`, `/get-applied-leave-request`, `/create-leave-request`, `/delete-leave-request` | `/api/v1/leave-request/...` |
| `/api/consultant/get-dashboard` | `/api/v1/consultant/overview` |
| `/api/consultant/get-consultation-history*` | `/api/v1/consultation/consultant/history*` |
| `/api/consultant/get-wallet-history` | `/api/v1/wallet/consultant` |
| `/api/consultant/get-ratings` | `/api/v1/rating/consultant` |
| `/api/consultant/get-followers` | `/api/v1/follower/my-followers` |

### Management, master, and content routes

| Original old route group | Current new route group |
| --- | --- |
| `/api/management/salary/*` | `/api/v1/salary/*` |
| `/api/management/ledger/*`, `/api/management/history/*` | `/api/v1/wallet/*`, `/api/v1/analytics/*` |
| `/api/management/purchased-report`, `/mark-purchased-report-delivered` | `/api/v1/report/purchases`, `/api/v1/report/purchases/mark-delivered` |
| `/api/management/appointment-*` | `/api/v1/appointment/*` |
| `/api/management/get-platform-settings`, `/manage-platform-settings`, `/get-exchange-rates`, `/refresh-exchange-rates` | `/api/v1/platform-setting/...` |
| `/api/management/get-categories*`, `/get-category`, `/create-update-category`, `/delete-category`, `/change-category-status` | `/api/v1/category/...` |
| `/api/management/get-users`, `/create-user`, `/update-user`, `/delete-user` | `/api/v1/admin/...` |
| `/api/management/get-static-page`, `/create-or-update-static-page` | `/api/v1/content/static-page` |
| `/api/management/send-notification-to-users` | `/api/v1/notification/users/notify` |
| `/api/management/full-system-reset` | `/api/v1/system/full-reset` |
| `/api/master/get-reports*`, `/create-report`, `/update-report`, `/delete-report`, `/change-report-status` | `/api/v1/report/catalog`, `/api/v1/report/catalog/detail`, `/api/v1/report`, `/api/v1/report/status` |
| `/api/master/get-skills*` and Skill CRUD | `/api/v1/skill...` |
| `/api/master/get-remedies*` and Remedies CRUD | `/api/v1/remedy...` |
| `/api/master/get-expertises*` and Expertise CRUD | `/api/v1/expertise...` |
| `/api/master/get-languages*` and Language CRUD | `/api/v1/language...` |
| `/api/master/get-gifts*` and Gift CRUD | `/api/v1/gift...` |
| `/api/master/*master-image*` | `/api/v1/master-image...` |
| `/api/content/*blog*` | `/api/v1/blog/...` |
| `/api/content/*predefined-message*` | `/api/v1/predefined-message/...` |
| `/api/content/*announcement*` | `/api/v1/announcement/...` |
| `/api/content/*rating*` | `/api/v1/rating/...` |

## Complete old-to-new endpoint connection

The following mapping is based on the original route reference supplied for RR-Backend. The old path is the frontend path before this migration; the new path is the path currently registered in `src/api/v1`.

### Auth and unchanged core routes

| Old route | New route |
| --- | --- |
| `/api/auth/create-super-admin` | `/api/v1/auth/super-admin/create` |
| `/api/auth/one-login` | `/api/v1/auth/one-login` |
| `/api/auth/one-me` | `/api/v1/auth/one-me` |
| `/api/auth/send-otp-to-customer` | `/api/v1/auth/customer/otp/send` |
| `/api/auth/verify-customer-otp` | `/api/v1/auth/customer/otp/verify` |
| `/api/auth/send-email-otp-to-customer` | `/api/v1/auth/customer/email-otp/send` |
| `/api/auth/verify-customer-email-otp` | `/api/v1/auth/customer/email-otp/verify` |
| `/api/auth/customer-logout` | `/api/v1/auth/customer/logout` |
| `/api/auth/customer-details` | `/api/v1/auth/customer/details` |
| `/api/auth/consultant-login` | `/api/v1/auth/consultant/login` |
| `/api/auth/consultant-logout` | `/api/v1/auth/consultant/logout` |
| `/api/auth/consultant-details` | `/api/v1/auth/consultant/details` |
| `/api/auth/change-password` | `/api/v1/auth/password/change` |
| `/api/consultation/*` | `/api/v1/consultation/*` |
| `/api/astrology-insights/*` | `/api/v1/astrology-insight/*` |

### Content domain split

| Old route | New route |
| --- | --- |
| `/api/content/get-blogs` | `GET /api/v1/blog` |
| `/api/content/get-blog` | `GET /api/v1/blog/detail?blogId=:blogId` |
| `/api/content/create-blog` | `POST /api/v1/blog` |
| `/api/content/update-blog` | `PATCH /api/v1/blog` |
| `/api/content/delete-blog` | `DELETE /api/v1/blog` |
| `/api/content/change-blog-status` | `PATCH /api/v1/blog/status/toggle` |
| `/api/content/get-consultant-predefined-messages` | `GET /api/v1/predefined-message/consultant` |
| `/api/content/get-predefined-messages` | `GET /api/v1/predefined-message` |
| `/api/content/get-predefined-message` | `GET /api/v1/predefined-message/details` |
| `/api/content/create-predefined-message` | `POST /api/v1/predefined-message` |
| `/api/content/update-predefined-message` | `PATCH /api/v1/predefined-message` |
| `/api/content/delete-predefined-message` | `DELETE /api/v1/predefined-message` |
| `/api/content/get-announcements` | `GET /api/v1/announcement` |
| `/api/content/create-announcement` | `POST /api/v1/announcement` |
| `/api/content/delete-announcement` | `DELETE /api/v1/announcement` |
| `/api/content/get-ratings` | `GET /api/v1/rating` |
| `/api/content/create-rating` | `POST /api/v1/rating` |
| `/api/content/update-rating` | `PATCH /api/v1/rating` |
| `/api/content/delete-rating` | `DELETE /api/v1/rating` |

### Management and master domain split

| Old route | New route |
| --- | --- |
| `/api/management/full-system-reset` | `POST /api/v1/system/full-reset` |
| `/api/management/salary/get-pending-salary-consultants` | `GET /api/v1/salary/pending-consultants` |
| `/api/management/salary/get-settled-salary-consultants` | `GET /api/v1/salary/settled-consultants` |
| `/api/management/salary/process-last-month-salary` | `POST /api/v1/salary/process-last-month` |
| `/api/management/salary/get-salary-deduction-report` | `GET /api/v1/salary/deduction-report` |
| `/api/management/ledger/customer-wallet-ledger` | `GET /api/v1/wallet/customer/ledger` (`wallet.controller.js#getCustomerWalletLedger`) |
| `/api/management/ledger/consultant-wallet-ledger` | `GET /api/v1/wallet/consultant/ledger` (`wallet.controller.js#getConsultantWalletLedger`) |
| `/api/management/history/instant-counsultation` | Removed as unused; no replacement route |
| `/api/management/purchased-report` | `GET /api/v1/report/purchases` |
| `/api/management/mark-purchased-report-delivered` | `PATCH /api/v1/report/purchases/mark-delivered` |
| `/api/management/get-platform-settings` | `GET /api/v1/platform-setting/` |
| `/api/management/manage-platform-settings` | `POST /api/v1/platform-setting` |
| `/api/management/get-exchange-rates` | `GET /api/v1/platform-setting/exchange-rates` |
| `/api/management/refresh-exchange-rates` | `POST /api/v1/platform-setting/exchange-rates/refresh` |
| `/api/management/get-categories` | `GET /api/v1/category` |
| `/api/management/get-categories-module` | `GET /api/v1/category/modules` |
| `/api/management/get-categories-by-module` | `GET /api/v1/category/module/categories` |
| `/api/management/get-category` | `GET /api/v1/category/detail?categoryId=:categoryId` |
| `/api/management/create-update-category` | `POST /api/v1/category` |
| `/api/management/delete-category` | `DELETE /api/v1/category` |
| `/api/management/change-category-status` | `DELETE /api/v1/category/status` |
| `/api/management/get-users` | `GET /api/v1/admin` |
| `/api/management/create-user` | `POST /api/v1/admin` |
| `/api/management/update-user` | `PATCH /api/v1/admin` |
| `/api/management/delete-user` | `DELETE /api/v1/admin` |
| `/api/management/get-static-page` | `GET /api/v1/content/static-page` |
| `/api/management/create-or-update-static-page` | `POST /api/v1/content/static-page` |
| `/api/management/send-notification-to-users` | `POST /api/v1/notification/users/notify` |
| `/api/master/get-reports` | `GET /api/v1/report/catalog` |
| `/api/master/get-report` | `GET /api/v1/report/catalog/detail?reportId=:reportId` |
| `/api/master/create-report` | `POST /api/v1/report` |
| `/api/master/update-report` | `PATCH /api/v1/report` |
| `/api/master/delete-report` | `DELETE /api/v1/report` |
| `/api/master/change-report-status` | `PATCH /api/v1/report/status` |
| `/api/master/get-skills` | `GET /api/v1/skill` |
| `/api/master/create-skill`, `/update-skill`, `/delete-skill`, `/change-skill-status` | `POST/PATCH/DELETE /api/v1/skill`, `PATCH /api/v1/skill/status` |
| `/api/master/get-remedies` | `GET /api/v1/remedy` |
| `/api/master/create-remedies`, `/update-remedies`, `/delete-remedies`, `/change-remedies-status` | `POST/PATCH/DELETE /api/v1/remedy`, `PATCH /api/v1/remedy/status` |
| `/api/master/get-expertises`, `/get-expertise-details` | `GET /api/v1/expertise`, `GET /api/v1/expertise/details` |
| `/api/master/create-expertise`, `/update-expertise`, `/delete-expertise`, `/change-expertise-status` | `POST/PATCH/DELETE /api/v1/expertise`, `PATCH /api/v1/expertise/status` |
| `/api/master/get-languages` | `GET /api/v1/language` |
| `/api/master/create-language`, `/update-language`, `/delete-language`, `/change-language-status` | `POST/PATCH/DELETE /api/v1/language`, `PATCH /api/v1/language/status` |
| `/api/master/get-gifts` | `GET /api/v1/gift` |
| `/api/master/create-gift`, `/update-gift`, `/delete-gift`, `/change-gift-status` | `POST/PATCH/DELETE /api/v1/gift`, `PATCH /api/v1/gift/status` |
| `/api/master/get-master-images`, `/create-master-image`, `/delete-master-image` | `GET/POST/DELETE /api/v1/master-image` |

For customer and consultant routes, the detailed split tables above cover every route from the supplied old reference. Their unchanged profile/admin endpoints remain under the same resource name with the new `/api/v1` base, while recharge, reports, appointment, consultation, wallet, rating, follower, address-book, profiles, welcome-message, and leave-request endpoints use their dedicated domain routes.

## Current V1 route source of truth

The following list reflects the routes currently registered in `src/api/v1`. It supersedes any older intermediate path shown above.

For the audience-wise, module-wise current route reference, see [ROUTE_MIGRATION_BY_AUDIENCE.md](./ROUTE_MIGRATION_BY_AUDIENCE.md).

| Module | Current route groups |
| --- | --- |
| `auth` | `GET /health`; public Admin, Customer and Consultant auth routes; protected `/one-me`, `/password/change`, `/customer/details`, `/consultant/details` |
| `consultant` | Public `/list`, `/celebrity`, `/expertise`, `/contacts`, `/profile/slug`, `/enquiry`; Admin `/`, `/active`, `/detail`, `/status/toggle`, `/availability/toggle/admin`, `/enquiry`; Consultant `/dashboard`, `/profile`, `/fcm-token`, `/availability/toggle`, `/availability/offline` |
| `customer` | Admin `GET /`, `GET /detail`, `PATCH /status/toggle`; Customer `GET/PATCH /profile`, `PATCH /fcm-token` |
| `consultation` | Public `/notification/socket`, `/notification/firebase`; Customer `/request/initiate`, `/ongoing/check`, `/agora/token/generate`, `/customer/history`, `/customer/history/detail`, `/customer/consultants`; Consultant `/consultant/request/action`, `/consultant/history`, `/consultant/history/detail`, `/consultant/customers`; Customer & Consultant `/current-request`, `/files/store` |
| `content` | Public `GET /static-page`; Admin `POST /static-page` |
| `astrology-insight` | Public horoscope routes; Admin horoscope create/update/delete routes |
| `appointment` | Public `GET /plans`, `POST /payment/webhook`; Admin `/bookings`, `/booking/assign`, `/booking/status/manage`; Customer `/payment/initiate`, `/payment/verify`, `/payment/cancel`, `/booking/latest-successful`, `/booking/history` |
| `recharge` | Public `/payment/webhook`, `GET /plans`; Admin plan CRUD; Customer `/payment/initiate`, `/payment/verify`, `/payment/cancel`, `/transactions` |
| `report` | Public `/catalog`, `/catalog/detail`, `/payment/webhook`; Admin `/purchases`, `/purchases/mark-delivered`, report CRUD `/`, `/status`; Customer `/payment/initiate`, `/payment/verify`, `/payment/cancel`, `/purchase/latest-successful`, `/purchases/history` |
| `analytics` | Admin `/dashboard`, `/recent-activity`, `/customers/recent-activity`, `/consultants/recent-activity`, `/recharge/report`, `/instant-consultation/report` |
| `platform-setting` | Public `GET /details`; Admin `GET/POST /`, `GET /exchange-rates`, `POST /exchange-rates/refresh` |
| `category` | Admin category collection, `/modules`, `/module/categories`, `/details`, create/update/delete/status |
| `admin` | Admin user CRUD at `/` |
| `newsletter` | Public `POST /subscribe`; Admin `GET /subscriptions` |
| `notification` | Admin `POST /users/notify` |
| `salary` | Admin `/pending-consultants`, `/settled-consultants`, `/process-last-month`, `/deduction-report` |
| `system` | Admin `POST /full-reset` |
| `profile` | Customer profile and matching-profile routes |
| `follower` | Customer `/toggle`, `/my-following`, `/check-status`; Consultant `/my-followers` |
| `rating` | Public `/featured`, `/consultant`; Customer `/submit`; Consultant `/received`; Admin CRUD at `/` |
| `welcome-message` | Admin welcome-message collection, `/active`, `/select` and CRUD |
| `leave-request` | Consultant `/current`, `/past`, `/applied` and CRUD |
| `blog` | Public `/published`, `/published/title`, `/published/slug`, `/views/increment`, `/likes/toggle`; Admin `/`, `/detail`, `/status/toggle` and CRUD |
| `skill` | Public `GET /`; Admin CRUD and `/status` |
| `remedy` | Public `GET /`; Admin CRUD and `/status` |
| `expertise` | Public `/`, `/details`; Admin CRUD and `/status` |
| `language` | Public `GET /`; Admin CRUD and `/status` |
| `gift` | Public `GET /`; Admin CRUD and `/status` |
| `master-image` | Public `GET /`; Admin `POST/DELETE /` |
| `announcement` | Public `GET /`; Admin `POST/DELETE /` |
| `predefined-message` | Public `/consultant/messages`, `/`, `/details`; Admin CRUD at `/` |

Every module also exposes `GET /api/v1/<module>/health` for module health checks. These health routes are separate from business routes.

## Exact current endpoint inventory

The following endpoints are listed with their exact current paths and controller handlers. This inventory supplements the grouped route tables above.

| Method | Current route | Controller handler |
| --- | --- | --- |
| `GET` | `/api/v1/appointment/bookings` | `appointment.controller.js#getAppointmentBookings` |
| `GET` | `/api/v1/appointment/booking/latest-successful` | `appointment.controller.js#getLatestSuccessfulBooking` |
| `GET` | `/api/v1/astrology-insight/horoscope/rashi-list` | `astrology-insight.controller.js#getHoroscopeRashiList` |
| `GET` | `/api/v1/astrology-insight/horoscope/rashis` | `astrology-insight.controller.js#getHoroscopeRashis` |
| `GET` | `/api/v1/astrology-insight/horoscope/rashi-headings` | `astrology-insight.controller.js#getHoroscopeRashiHeadings` |
| `GET` | `/api/v1/astrology-insight/horoscope/duration-types` | `astrology-insight.controller.js#getHoroscopeDurationTypes` |
| `GET` | `/api/v1/astrology-insight/horoscope/content` | `astrology-insight.controller.js#getHoroscopeContent` |
| `GET` | `/api/v1/astrology-insight/horoscope` | `astrology-insight.controller.js#getHoroscope` |
| `POST` | `/api/v1/astrology-insight/horoscope/rashis` | `astrology-insight.controller.js#createUpdateHoroscopeRashi` |
| `DELETE` | `/api/v1/astrology-insight/horoscope/rashis` | `astrology-insight.controller.js#deleteHoroscopeRashi` |
| `POST` | `/api/v1/astrology-insight/horoscope/rashi-headings` | `astrology-insight.controller.js#createUpdateHoroscopeRashiHeading` |
| `DELETE` | `/api/v1/astrology-insight/horoscope/rashi-headings` | `astrology-insight.controller.js#deleteHoroscopeRashiHeading` |
| `POST` | `/api/v1/astrology-insight/horoscope/duration-types` | `astrology-insight.controller.js#createUpdateHoroscopeDurationType` |
| `DELETE` | `/api/v1/astrology-insight/horoscope/duration-types` | `astrology-insight.controller.js#deleteHoroscopeDurationType` |
| `POST` | `/api/v1/astrology-insight/horoscope/content` | `astrology-insight.controller.js#createUpdateHoroscopeContent` |
| `POST` | `/api/v1/astrology-insight/horoscope` | `astrology-insight.controller.js#createHoroscope` |
| `GET` | `/api/v1/blog/list` | `blog.controller.js#getBlogList` |
| `PATCH` | `/api/v1/blog/views/increment` | `blog.controller.js#incrementBlogViews` |
| `PATCH` | `/api/v1/blog/likes/toggle` | `blog.controller.js#toggleBlogLike` |
| `POST` | `/api/v1/consultation/notification/socket` | `consultation.controller.js#sendSocketNotification` |
| `POST` | `/api/v1/consultation/notification/firebase` | `consultation.controller.js#sendFirebaseNotification` |
| `POST` | `/api/v1/consultation/request/initiate` | `consultation.controller.js#initiateConsultationRequest` |
| `POST` | `/api/v1/consultation/ongoing/check` | `consultation.controller.js#checkOngoingConsultation` |
| `GET` | `/api/v1/consultation/agora/token/generate` | `consultation.controller.js#generateAgoraToken` |
| `GET` | `/api/v1/consultation/customer/history` | `consultation.controller.js#getCustomerConsultationHistory` |
| `GET` | `/api/v1/consultation/customer/history/detail` | `consultation.controller.js#getCustomerConsultationHistoryDetail` |
| `GET` | `/api/v1/consultation/customer/consultants` | `consultation.controller.js#getCustomerConsultants` |
| `POST` | `/api/v1/consultation/consultant/request/action` | `consultation.controller.js#acceptRejectConsultationRequest` |
| `GET` | `/api/v1/consultation/consultant/history` | `consultation.controller.js#getConsultantConsultationHistory` |
| `GET` | `/api/v1/consultation/consultant/history/detail` | `consultation.controller.js#getConsultantConsultationHistoryDetail` |
| `GET` | `/api/v1/consultation/consultant/customers` | `consultation.controller.js#getCustomersByConsultant` |
| `GET` | `/api/v1/consultation/current-request` | `consultation.controller.js#currentConsultationRequest` |
| `POST` | `/api/v1/consultation/files/store` | `consultation.controller.js#storeConsultationFile` |
| `GET` | `/api/v1/customer/detail` | `customer.controller.js#getCustomerDetails` |
| `GET` | `/api/v1/follower/my-following` | `follower.controller.js#getMyFollowing` |
| `GET` | `/api/v1/follower/check-status` | `follower.controller.js#checkFollowStatus` |
| `GET` | `/api/v1/leave-request/current` | `leave-request.controller.js#getLeaveRequest` |
| `GET` | `/api/v1/leave-request/past` | `leave-request.controller.js#getPastLeaveRequest` |
| `GET` | `/api/v1/leave-request/applied` | `leave-request.controller.js#getAppliedLeaveRequest` |
| `GET` | `/api/v1/predefined-message/consultant/messages` | `predefined-message.controller.js#getConsultantPredefinedMessages` |
| `GET` | `/api/v1/profile/detail` | `profile.controller.js#getProfileDetail` |
| `GET` | `/api/v1/profile/matching/detail` | `profile.controller.js#getMatchingProfileDetail` |
| `GET` | `/api/v1/welcome-message/active` | `welcome-message.controller.js#getActiveWelcomeMessage` |
| `PATCH` | `/api/v1/welcome-message/select` | `welcome-message.controller.js#selectWelcomeMessage` |
