# RR-Backend Route Migration Matrix

Source of old routes: docs/ROUTE_MIGRATION.md and the original pre-migration route reference.

Every row contains one original old route followed by one current new route.

## 1. Public routes - combined

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| appointment | Public | GET | /api/common/get-appointment-plans | GET /api/v1/appointment/plans |
| appointment | Public | POST | /api/common/razorpay-appointment-payment-webhook | POST /api/v1/appointment/payment/webhook |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-rashis | GET /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-rashi-headings | GET /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-duration-types | GET /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-content | GET /api/v1/astrology-insight/horoscope/content |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-horoscope | GET /api/v1/astrology-insight/horoscope |
| blog | Public | GET | /api/common/get-blogs | GET /api/v1/blog/published |
| blog | Public | GET | /api/common/get-blog-by-title | GET /api/v1/blog/published/title |
| blog | Public | GET | /api/common/get-blog-by-slug | GET /api/v1/blog/published/slug |
| blog | Public | PATCH | /api/common/increment-blog-view | PATCH /api/v1/blog/views/increment |
| blog | Public | PATCH | /api/common/like-blog | PATCH /api/v1/blog/likes/toggle |
| consultant | Public | GET | /api/common/get-consultants | GET /api/v1/consultant/list |
| consultant | Public | GET | /api/common/get-celebrity-consultants | GET /api/v1/consultant/celebrity |
| consultant | Public | GET | /api/common/get-consultants-by-expertise | GET /api/v1/consultant/expertise |
| consultant | Public | GET | /api/common/get-consultant-by-slug | GET /api/v1/consultant/profile/slug |
| consultant | Public | POST | /api/common/create-consultant-enquiry | POST /api/v1/consultant/enquiry |
| content | Public | GET | /api/common/get-static-page | GET /api/v1/content/static-page |
| expertise | Public | GET | /api/common/get-expertises | GET /api/v1/expertise |
| expertise | Public | GET | /api/master/get-expertise-details | GET /api/v1/expertise/details |
| gift | Public | GET | /api/master/get-gifts | GET /api/v1/gift |
| language | Public | GET | /api/master/get-languages | GET /api/v1/language |
| master-image | Public | GET | /api/master/get-master-images | GET /api/v1/master-image |
| newsletter | Public | POST | /api/common/subscribe-newsletter | POST /api/v1/newsletter/subscribe |
| consultation | Public | POST | /api/consultation/send-socket-notification | POST /api/v1/consultation/notification/socket |
| consultation | Public | POST | /api/consultation/send-firebase-notification | POST /api/v1/consultation/notification/firebase |
| platform-setting | Public | GET | /api/common/get-platform-settings | GET /api/v1/platform-setting/details |
| rating | Public | GET | /api/common/get-landing-ratings | GET /api/v1/rating/featured |
| rating | Public | GET | /api/common/get-consultant-ratings | GET /api/v1/rating/consultant |
| recharge | Public | GET | /api/common/get-recharge-plans | GET /api/v1/recharge/plans |
| recharge | Public | POST | /api/common/razorpay-recharge-webhook | POST /api/v1/recharge/payment/webhook |
| report | Public | GET | /api/common/get-reports | GET /api/v1/report/catalog |
| report | Public | GET | /api/master/get-report | GET /api/v1/report/catalog/detail |
| report | Public | POST | /api/common/razorpay-report-payment-webhook | POST /api/v1/report/payment/webhook |
| remedy | Public | GET | /api/master/get-remedies | GET /api/v1/remedy |
| skill | Public | GET | /api/master/get-skills | GET /api/v1/skill |

## 2. Customer routes - combined

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| announcement | Customer | GET | /api/content/get-announcements | GET /api/v1/announcement |
| predefined-message | Customer | GET | /api/content/get-consultant-predefined-messages | GET /api/v1/predefined-message/consultant/messages |
| predefined-message | Customer | GET | /api/content/get-predefined-messages | GET /api/v1/predefined-message |
| predefined-message | Customer | GET | /api/content/get-predefined-message | GET /api/v1/predefined-message/details |
| address-book | Customer | GET | /api/customer/get-address-book | GET /api/v1/address-book |
| address-book | Customer | GET | /api/customer/get-active-address-book | GET /api/v1/address-book/active |
| address-book | Customer | POST | /api/customer/create-address-book | POST /api/v1/address-book |
| address-book | Customer | PATCH | /api/customer/update-address-book | PATCH /api/v1/address-book |
| address-book | Customer | DELETE | /api/customer/delete-address-book | DELETE /api/v1/address-book |
| address-book | Customer | PATCH | /api/customer/select-address-book | PATCH /api/v1/address-book/select |
| appointment | Customer | POST | /api/customer/initiate-appointment-payment | POST /api/v1/appointment/payment/initiate |
| appointment | Customer | POST | /api/customer/verify-appointment-payment | POST /api/v1/appointment/payment/verify |
| appointment | Customer | POST | /api/customer/cancel-appointment-payment | POST /api/v1/appointment/payment/cancel |
| appointment | Customer | GET | /api/customer/last-successful-appointment-booking | GET /api/v1/appointment/booking/latest-successful |
| appointment | Customer | GET | /api/customer/appointment-booking-history | GET /api/v1/appointment/booking/history |
| auth | Customer | POST | /api/auth/send-otp-to-customer | POST /api/v1/auth/customer/otp/send |
| auth | Customer | POST | /api/auth/verify-customer-otp | POST /api/v1/auth/customer/otp/verify |
| auth | Customer | POST | /api/auth/send-email-otp-to-customer | POST /api/v1/auth/customer/email-otp/send |
| auth | Customer | POST | /api/auth/verify-customer-email-otp | POST /api/v1/auth/customer/email-otp/verify |
| auth | Customer | POST | /api/auth/customer-logout | POST /api/v1/auth/customer/logout |
| auth | Customer | GET | /api/auth/customer-details | GET /api/v1/auth/customer/details |
| consultation | Customer | POST | /api/consultation/initiate-consultation-request | POST /api/v1/consultation/request/initiate |
| consultation | Customer | POST | /api/consultation/check-ongoing-consultation | POST /api/v1/consultation/ongoing/check |
| consultation | Customer | GET | /api/consultation/generate-agora-token | GET /api/v1/consultation/agora/token/generate |
| consultation | Customer | GET | /api/customer/get-consultation-history | GET /api/v1/consultation/customer/history |
| consultation | Customer | GET | /api/customer/get-consultation-history-detail | GET /api/v1/consultation/customer/history/detail |
| consultation | Customer | GET | /api/customer/get-consultants-by-customer | GET /api/v1/consultation/customer/consultants |
| customer | Customer | GET | /api/customer/get-customer-detail | GET /api/v1/customer/profile |
| customer | Customer | PATCH | /api/customer/update-customer-profile | PATCH /api/v1/customer/profile |
| customer | Customer | PATCH | /api/customer/update-customer-fcm-token | PATCH /api/v1/customer/fcm-token |
| follower | Customer | POST | /api/customer/follow-unfollow-consultant | POST /api/v1/follower/toggle |
| follower | Customer | GET | /api/customer/get-followed-consultants | GET /api/v1/follower/my-following |
| follower | Customer | GET | /api/customer/is-following | GET /api/v1/follower/check-status |
| profile | Customer | GET | /api/customer/get-profiles | GET /api/v1/profile |
| profile | Customer | GET | /api/customer/get-profile | GET /api/v1/profile/detail |
| profile | Customer | POST | /api/customer/create-profile | POST /api/v1/profile |
| profile | Customer | PATCH | /api/customer/update-profile | PATCH /api/v1/profile |
| profile | Customer | DELETE | /api/customer/delete-profile | DELETE /api/v1/profile |
| profile | Customer | GET | /api/customer/get-matching-profiles | GET /api/v1/profile/matching |
| profile | Customer | GET | /api/customer/get-matching-profile | GET /api/v1/profile/matching/detail |
| profile | Customer | POST | /api/customer/create-matching-profile | POST /api/v1/profile/matching |
| profile | Customer | PATCH | /api/customer/update-matching-profile | PATCH /api/v1/profile/matching |
| profile | Customer | DELETE | /api/customer/delete-matching-profile | DELETE /api/v1/profile/matching |
| rating | Customer | POST | /api/customer/submit-rating | POST /api/v1/rating/submit |
| recharge | Customer | POST | /api/customer/initiate-recharge | POST /api/v1/recharge/payment/initiate |
| recharge | Customer | POST | /api/customer/verify-recharge-payment | POST /api/v1/recharge/payment/verify |
| recharge | Customer | POST | /api/customer/cancel-recharge-payment | POST /api/v1/recharge/payment/cancel |
| recharge | Customer | GET | /api/customer/get-recharge-history | GET /api/v1/recharge/transactions |
| report | Customer | POST | /api/customer/initiate-report-payment | POST /api/v1/report/payment/initiate |
| report | Customer | POST | /api/customer/verify-report-payment | POST /api/v1/report/payment/verify |
| report | Customer | POST | /api/customer/cancel-report-payment | POST /api/v1/report/payment/cancel |
| report | Customer | GET | /api/customer/last-successful-report-purchase | GET /api/v1/report/purchase/latest-successful |
| wallet | Customer | GET | /api/customer/get-wallet-history | GET /api/v1/wallet/customer |
| consultant | Customer | PATCH | /api/common/mark-offline-consultant-status | PATCH /api/v1/consultant/availability/offline |
| follower | Customer | GET | /api/consultant/get-followers | GET /api/v1/follower/my-followers |
| appointment | Customer | GET | /api/management/appointment-booking | GET /api/v1/appointment/bookings |
| appointment | Customer | PATCH | /api/management/assign-appointment | PATCH /api/v1/appointment/booking/assign |
| appointment | Customer | PATCH | /api/management/update-appointment-status | PATCH /api/v1/appointment/booking/status/manage |
| blog | Customer | GET | /api/content/get-blogs | GET /api/v1/blog |
| blog | Customer | GET | /api/content/get-blog | GET /api/v1/blog/detail |
| category | Customer | GET | /api/management/get-categories | GET /api/v1/category |
| category | Customer | GET | /api/management/get-categories-module | GET /api/v1/category/modules |
| category | Customer | GET | /api/common/get-categories-by-module | GET /api/v1/category/module/categories |
| category | Customer | GET | /api/management/get-category | GET /api/v1/category/details |
| consultant | Customer | PATCH | /api/consultant/change-consultant-status | PATCH /api/v1/consultant/status/toggle |
| consultant | Customer | PATCH | /api/consultant/update-consultant-consultation-profile-status | PATCH /api/v1/consultant/availability/toggle/admin |
| customer | Customer | GET | /api/customer/get-customers | GET /api/v1/customer |
| customer | Customer | GET | /api/customer/get-customer | GET /api/v1/customer/detail |
| customer | Customer | PATCH | /api/customer/change-customer-status | PATCH /api/v1/customer/status/toggle |
| expertise | Customer | POST | /api/master/create-expertise | POST /api/v1/expertise |
| expertise | Customer | PATCH | /api/master/update-expertise | PATCH /api/v1/expertise |
| expertise | Customer | DELETE | /api/master/delete-expertise | DELETE /api/v1/expertise |
| expertise | Customer | PATCH | /api/master/change-expertise-status | PATCH /api/v1/expertise/status |
| gift | Customer | POST | /api/master/create-gift | POST /api/v1/gift |
| gift | Customer | PATCH | /api/master/update-gift | PATCH /api/v1/gift |
| gift | Customer | DELETE | /api/master/delete-gift | DELETE /api/v1/gift |
| gift | Customer | PATCH | /api/master/change-gift-status | PATCH /api/v1/gift/status |
| language | Customer | POST | /api/master/create-language | POST /api/v1/language |
| language | Customer | PATCH | /api/master/update-language | PATCH /api/v1/language |
| language | Customer | DELETE | /api/master/delete-language | DELETE /api/v1/language |
| language | Customer | PATCH | /api/master/change-language-status | PATCH /api/v1/language/status |
| master-image | Customer | POST | /api/master/create-master-image | POST /api/v1/master-image |
| master-image | Customer | DELETE | /api/master/delete-master-image | DELETE /api/v1/master-image |
| newsletter | Customer | GET | /api/customer/get-newsletter-subscriptions | GET /api/v1/newsletter/subscriptions |
| predefined-message | Customer | POST | /api/content/create-predefined-message | POST /api/v1/predefined-message |
| predefined-message | Customer | PATCH | /api/content/update-predefined-message | PATCH /api/v1/predefined-message |
| predefined-message | Customer | DELETE | /api/content/delete-predefined-message | DELETE /api/v1/predefined-message |
| rating | Customer | GET | /api/content/get-ratings | GET /api/v1/rating |
| rating | Customer | POST | /api/content/create-rating | POST /api/v1/rating |
| rating | Customer | PATCH | /api/content/update-rating | PATCH /api/v1/rating |
| rating | Customer | DELETE | /api/content/delete-rating | DELETE /api/v1/rating |
| recharge | Customer | POST | /api/master/create-recharge-plan | POST /api/v1/recharge/plans |
| recharge | Customer | POST | /api/master/create-update-recharge-plan | POST /api/v1/recharge/plans/manage |
| recharge | Customer | PATCH | /api/master/update-recharge-plan | PATCH /api/v1/recharge/plans |
| recharge | Customer | DELETE | /api/master/delete-recharge-plan | DELETE /api/v1/recharge/plans |
| recharge | Customer | PATCH | /api/master/change-recharge-plan-status | PATCH /api/v1/recharge/plans/status/toggle |
| report | Customer | PATCH | /api/master/change-report-status | PATCH /api/v1/report/status |
| remedy | Customer | POST | /api/master/create-remedies | POST /api/v1/remedy |
| remedy | Customer | PATCH | /api/master/update-remedies | PATCH /api/v1/remedy |
| remedy | Customer | DELETE | /api/master/delete-remedies | DELETE /api/v1/remedy |
| remedy | Customer | PATCH | /api/master/change-remedies-status | PATCH /api/v1/remedy/status |
| skill | Customer | POST | /api/master/create-skill | POST /api/v1/skill |
| skill | Customer | PATCH | /api/master/update-skill | PATCH /api/v1/skill |
| skill | Customer | DELETE | /api/master/delete-skill | DELETE /api/v1/skill |
| skill | Customer | PATCH | /api/master/change-skill-status | PATCH /api/v1/skill/status |

## 3. Consultant routes - combined

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| auth | Consultant | POST | /api/auth/consultant-login | POST /api/v1/auth/consultant/login |
| auth | Consultant | POST | /api/auth/consultant-logout | POST /api/v1/auth/consultant/logout |
| auth | Consultant | GET | /api/auth/consultant-details | GET /api/v1/auth/consultant/details |
| consultation | Consultant | POST | /api/consultation/accept-reject-consultation-request | POST /api/v1/consultation/consultant/request/action |
| consultation | Consultant | GET | /api/consultant/get-consultation-history | GET /api/v1/consultation/consultant/history |
| consultation | Consultant | GET | /api/consultant/get-consultation-history-detail | GET /api/v1/consultation/consultant/history/detail |
| consultation | Consultant | GET | /api/consultant/get-customers-by-consultant | GET /api/v1/consultation/consultant/customers |
| consultant | Consultant | GET | /api/consultant/get-dashboard | GET /api/v1/consultant/overview |
| consultant | Consultant | GET | /api/consultant/get-consultant-detail | GET /api/v1/consultant/profile |
| consultant | Consultant | PATCH | /api/consultant/update-consultant-profile | PATCH /api/v1/consultant/profile |
| consultant | Consultant | PATCH | /api/consultant/update-consultant-fcm-token | PATCH /api/v1/consultant/fcm-token |
| consultant | Consultant | PATCH | /api/consultant/update-consultation-profile-status | PATCH /api/v1/consultant/availability/toggle |
| leave-request | Consultant | GET | /api/consultant/get-leave-request | GET /api/v1/leave-request/current |
| leave-request | Consultant | GET | /api/consultant/get-past-leave-request | GET /api/v1/leave-request/past |
| leave-request | Consultant | GET | /api/consultant/get-applied-leave-request | GET /api/v1/leave-request/applied |
| leave-request | Consultant | POST | /api/consultant/create-leave-request | POST /api/v1/leave-request |
| leave-request | Consultant | DELETE | /api/consultant/delete-leave-request | DELETE /api/v1/leave-request |
| rating | Consultant | GET | /api/consultant/get-ratings | GET /api/v1/rating/received |
| wallet | Consultant | GET | /api/consultant/get-wallet-history | GET /api/v1/wallet/consultant |
| welcome-message | Consultant | GET | /api/consultant/get-welcome-messages | GET /api/v1/welcome-message |
| welcome-message | Consultant | GET | /api/consultant/get-active-welcome-message | GET /api/v1/welcome-message/active |
| welcome-message | Consultant | POST | /api/consultant/create-welcome-message | POST /api/v1/welcome-message |
| welcome-message | Consultant | PATCH | /api/consultant/update-welcome-message | PATCH /api/v1/welcome-message |
| welcome-message | Consultant | DELETE | /api/consultant/delete-welcome-message | DELETE /api/v1/welcome-message |
| welcome-message | Consultant | PATCH | /api/consultant/select-welcome-message | PATCH /api/v1/welcome-message/select |

## 4. Admin routes - combined

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| report | Admin | GET | /api/customer/purchase-report-history | GET /api/v1/report/purchases/history |
| admin | Admin | GET | /api/management/get-users | GET /api/v1/admin |
| admin | Admin | POST | /api/management/create-user | POST /api/v1/admin |
| admin | Admin | PATCH | /api/management/update-user | PATCH /api/v1/admin |
| admin | Admin | DELETE | /api/management/delete-user | DELETE /api/v1/admin |
| analytics | Admin | GET | /api/report/summary/dashboard | GET /api/v1/analytics/dashboard |
| analytics | Admin | GET | /api/report/summary/recent-activity | GET /api/v1/analytics/recent-activity |
| analytics | Admin | GET | /api/report/customers/recent-activity | GET /api/v1/analytics/customers/recent-activity |
| analytics | Admin | GET | /api/report/consultants/recent-activity | GET /api/v1/analytics/consultants/recent-activity |
| analytics | Admin | GET | /api/report/summary/recharge | GET /api/v1/analytics/recharge/report |
| analytics | Admin | GET | /api/report/summary/instant-consultation | GET /api/v1/analytics/instant-consultation/report |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-rashi | POST /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-rashi | DELETE /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-rashi-heading | POST /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-rashi-heading | DELETE /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-duration-type | POST /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-duration-type | DELETE /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-content | POST /api/v1/astrology-insight/horoscope/content |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-horoscope | POST /api/v1/astrology-insight/horoscope |
| blog | Admin | POST | /api/content/create-blog | POST /api/v1/blog |
| blog | Admin | PATCH | /api/content/update-blog | PATCH /api/v1/blog |
| blog | Admin | DELETE | /api/content/delete-blog | DELETE /api/v1/blog |
| blog | Admin | PATCH | /api/content/change-blog-status | PATCH /api/v1/blog/status/toggle |
| category | Admin | POST | /api/management/create-update-category | POST /api/v1/category |
| category | Admin | DELETE | /api/management/delete-category | DELETE /api/v1/category |
| category | Admin | DELETE | /api/management/change-category-status | DELETE /api/v1/category/status |
| consultant | Admin | GET | /api/consultant/get-consultants | GET /api/v1/consultant |
| consultant | Admin | GET | /api/consultant/get-active-consultants | GET /api/v1/consultant/active |
| consultant | Admin | GET | /api/consultant/get-consultant-detail | GET /api/v1/consultant/detail |
| consultant | Admin | POST | /api/consultant/create-consultant | POST /api/v1/consultant |
| consultant | Admin | PATCH | /api/consultant/update-consultant | PATCH /api/v1/consultant |
| consultant | Admin | DELETE | /api/consultant/delete-consultant | DELETE /api/v1/consultant |
| consultant | Admin | GET | /api/consultant/get-consultant-enquiry | GET /api/v1/consultant/enquiry |
| content | Admin | POST | /api/management/create-or-update-static-page | POST /api/v1/content/static-page |
| notification | Admin | POST | /api/management/send-notification-to-users | POST /api/v1/notification/users/notify |
| platform-setting | Admin | GET | /api/management/get-platform-settings | GET /api/v1/platform-setting |
| platform-setting | Admin | POST | /api/management/manage-platform-settings | POST /api/v1/platform-setting |
| platform-setting | Admin | GET | /api/management/get-exchange-rates | GET /api/v1/platform-setting/exchange-rates |
| platform-setting | Admin | POST | /api/management/refresh-exchange-rates | POST /api/v1/platform-setting/exchange-rates/refresh |
| report | Admin | GET | /api/management/purchased-report | GET /api/v1/report/purchases |
| report | Admin | PATCH | /api/management/mark-purchased-report-delivered | PATCH /api/v1/report/purchases/mark-delivered |
| report | Admin | GET | /api/master/get-reports | GET /api/v1/report |
| report | Admin | POST | /api/master/create-report | POST /api/v1/report |
| report | Admin | PATCH | /api/master/update-report | PATCH /api/v1/report |
| report | Admin | DELETE | /api/master/delete-report | DELETE /api/v1/report |
| salary | Admin | GET | /api/management/salary/get-pending-salary-consultants | GET /api/v1/salary/pending-consultants |
| salary | Admin | GET | /api/management/salary/get-settled-salary-consultants | GET /api/v1/salary/settled-consultants |
| salary | Admin | POST | /api/management/salary/process-last-month-salary | POST /api/v1/salary/process-last-month |
| salary | Admin | GET | /api/management/salary/get-salary-deduction-report | GET /api/v1/salary/deduction-report |
| system | Admin | POST | /api/management/full-system-reset | POST /api/v1/system/full-reset |
| wallet | Admin | GET | /api/management/ledger/customer-wallet-ledger | GET /api/v1/wallet/customer/ledger |
| wallet | Admin | GET | /api/management/ledger/consultant-wallet-ledger | GET /api/v1/wallet/consultant/ledger |
| wallet | Admin | POST | /api/customer/manage-customer-wallet | POST /api/v1/wallet/customer/adjust |
| auth | Admin | POST | /api/auth/create-super-admin | POST /api/v1/auth/super-admin/create |
| auth | Admin | POST | /api/auth/one-login | POST /api/v1/auth/one-login |
| auth | Admin | GET | /api/auth/one-me | GET /api/v1/auth/one-me |
| auth | Admin | POST | /api/auth/change-password | POST /api/v1/auth/password/change |

## 5. Customer and Consultant routes - combined

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| consultation | Customer and Consultant | GET | /api/consultation/current-consultation-request | GET /api/v1/consultation/current-request |
| consultation | Customer and Consultant | POST | /api/consultation/store-consultation-file | POST /api/v1/consultation/files/store |

## 6. Module-wise complete route mapping

### address-book

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| address-book | Customer | GET | /api/customer/get-address-book | GET /api/v1/address-book |
| address-book | Customer | GET | /api/customer/get-active-address-book | GET /api/v1/address-book/active |
| address-book | Customer | POST | /api/customer/create-address-book | POST /api/v1/address-book |
| address-book | Customer | PATCH | /api/customer/update-address-book | PATCH /api/v1/address-book |
| address-book | Customer | DELETE | /api/customer/delete-address-book | DELETE /api/v1/address-book |
| address-book | Customer | PATCH | /api/customer/select-address-book | PATCH /api/v1/address-book/select |

### admin

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| admin | Admin | GET | /api/management/get-users | GET /api/v1/admin |
| admin | Admin | POST | /api/management/create-user | POST /api/v1/admin |
| admin | Admin | PATCH | /api/management/update-user | PATCH /api/v1/admin |
| admin | Admin | DELETE | /api/management/delete-user | DELETE /api/v1/admin |

### analytics

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| analytics | Admin | GET | /api/report/summary/dashboard | GET /api/v1/analytics/dashboard |
| analytics | Admin | GET | /api/report/summary/recent-activity | GET /api/v1/analytics/recent-activity |
| analytics | Admin | GET | /api/report/customers/recent-activity | GET /api/v1/analytics/customers/recent-activity |
| analytics | Admin | GET | /api/report/consultants/recent-activity | GET /api/v1/analytics/consultants/recent-activity |
| analytics | Admin | GET | /api/report/summary/recharge | GET /api/v1/analytics/recharge/report |
| analytics | Admin | GET | /api/report/summary/instant-consultation | GET /api/v1/analytics/instant-consultation/report |

### announcement

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| announcement | Customer | GET | /api/content/get-announcements | GET /api/v1/announcement |

### appointment

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| appointment | Public | GET | /api/common/get-appointment-plans | GET /api/v1/appointment/plans |
| appointment | Public | POST | /api/common/razorpay-appointment-payment-webhook | POST /api/v1/appointment/payment/webhook |
| appointment | Customer | POST | /api/customer/initiate-appointment-payment | POST /api/v1/appointment/payment/initiate |
| appointment | Customer | POST | /api/customer/verify-appointment-payment | POST /api/v1/appointment/payment/verify |
| appointment | Customer | POST | /api/customer/cancel-appointment-payment | POST /api/v1/appointment/payment/cancel |
| appointment | Customer | GET | /api/customer/last-successful-appointment-booking | GET /api/v1/appointment/booking/latest-successful |
| appointment | Customer | GET | /api/customer/appointment-booking-history | GET /api/v1/appointment/booking/history |
| appointment | Customer | GET | /api/management/appointment-booking | GET /api/v1/appointment/bookings |
| appointment | Customer | PATCH | /api/management/assign-appointment | PATCH /api/v1/appointment/booking/assign |
| appointment | Customer | PATCH | /api/management/update-appointment-status | PATCH /api/v1/appointment/booking/status/manage |

### astrology-insight

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-rashis | GET /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-rashi-headings | GET /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-duration-types | GET /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-content | GET /api/v1/astrology-insight/horoscope/content |
| astrology-insight | Public | GET | /api/astrology-insights/horoscope/get-horoscope | GET /api/v1/astrology-insight/horoscope |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-rashi | POST /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-rashi | DELETE /api/v1/astrology-insight/horoscope/rashis |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-rashi-heading | POST /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-rashi-heading | DELETE /api/v1/astrology-insight/horoscope/rashi-headings |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-duration-type | POST /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Admin | DELETE | /api/astrology-insights/horoscope/delete-duration-type | DELETE /api/v1/astrology-insight/horoscope/duration-types |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-content | POST /api/v1/astrology-insight/horoscope/content |
| astrology-insight | Admin | POST | /api/astrology-insights/horoscope/create-update-horoscope | POST /api/v1/astrology-insight/horoscope |

### auth

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| auth | Customer | POST | /api/auth/send-otp-to-customer | POST /api/v1/auth/customer/otp/send |
| auth | Customer | POST | /api/auth/verify-customer-otp | POST /api/v1/auth/customer/otp/verify |
| auth | Customer | POST | /api/auth/send-email-otp-to-customer | POST /api/v1/auth/customer/email-otp/send |
| auth | Customer | POST | /api/auth/verify-customer-email-otp | POST /api/v1/auth/customer/email-otp/verify |
| auth | Customer | POST | /api/auth/customer-logout | POST /api/v1/auth/customer/logout |
| auth | Customer | GET | /api/auth/customer-details | GET /api/v1/auth/customer/details |
| auth | Consultant | POST | /api/auth/consultant-login | POST /api/v1/auth/consultant/login |
| auth | Consultant | POST | /api/auth/consultant-logout | POST /api/v1/auth/consultant/logout |
| auth | Consultant | GET | /api/auth/consultant-details | GET /api/v1/auth/consultant/details |
| auth | Admin | POST | /api/auth/create-super-admin | POST /api/v1/auth/super-admin/create |
| auth | Admin | POST | /api/auth/one-login | POST /api/v1/auth/one-login |
| auth | Admin | GET | /api/auth/one-me | GET /api/v1/auth/one-me |
| auth | Admin | POST | /api/auth/change-password | POST /api/v1/auth/password/change |

### blog

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| blog | Public | GET | /api/common/get-blogs | GET /api/v1/blog/published |
| blog | Public | GET | /api/common/get-blog-by-title | GET /api/v1/blog/published/title |
| blog | Public | GET | /api/common/get-blog-by-slug | GET /api/v1/blog/published/slug |
| blog | Public | PATCH | /api/common/increment-blog-view | PATCH /api/v1/blog/views/increment |
| blog | Public | PATCH | /api/common/like-blog | PATCH /api/v1/blog/likes/toggle |
| blog | Customer | GET | /api/content/get-blogs | GET /api/v1/blog |
| blog | Customer | GET | /api/content/get-blog | GET /api/v1/blog/detail |
| blog | Admin | POST | /api/content/create-blog | POST /api/v1/blog |
| blog | Admin | PATCH | /api/content/update-blog | PATCH /api/v1/blog |
| blog | Admin | DELETE | /api/content/delete-blog | DELETE /api/v1/blog |
| blog | Admin | PATCH | /api/content/change-blog-status | PATCH /api/v1/blog/status/toggle |

### category

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| category | Customer | GET | /api/management/get-categories | GET /api/v1/category |
| category | Customer | GET | /api/management/get-categories-module | GET /api/v1/category/modules |
| category | Customer | GET | /api/common/get-categories-by-module | GET /api/v1/category/module/categories |
| category | Customer | GET | /api/management/get-category | GET /api/v1/category/details |
| category | Admin | POST | /api/management/create-update-category | POST /api/v1/category |
| category | Admin | DELETE | /api/management/delete-category | DELETE /api/v1/category |
| category | Admin | DELETE | /api/management/change-category-status | DELETE /api/v1/category/status |

### consultant

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| consultant | Public | GET | /api/common/get-consultants | GET /api/v1/consultant/list |
| consultant | Public | GET | /api/common/get-celebrity-consultants | GET /api/v1/consultant/celebrity |
| consultant | Public | GET | /api/common/get-consultants-by-expertise | GET /api/v1/consultant/expertise |
| consultant | Public | GET | /api/common/get-consultant-by-slug | GET /api/v1/consultant/profile/slug |
| consultant | Public | POST | /api/common/create-consultant-enquiry | POST /api/v1/consultant/enquiry |
| consultant | Consultant | GET | /api/consultant/get-dashboard | GET /api/v1/consultant/overview |
| consultant | Consultant | GET | /api/consultant/get-consultant-detail | GET /api/v1/consultant/profile |
| consultant | Consultant | PATCH | /api/consultant/update-consultant-profile | PATCH /api/v1/consultant/profile |
| consultant | Consultant | PATCH | /api/consultant/update-consultant-fcm-token | PATCH /api/v1/consultant/fcm-token |
| consultant | Consultant | PATCH | /api/consultant/update-consultation-profile-status | PATCH /api/v1/consultant/availability/toggle |
| consultant | Customer | PATCH | /api/common/mark-offline-consultant-status | PATCH /api/v1/consultant/availability/offline |
| consultant | Admin | GET | /api/consultant/get-consultants | GET /api/v1/consultant |
| consultant | Admin | GET | /api/consultant/get-active-consultants | GET /api/v1/consultant/active |
| consultant | Admin | GET | /api/consultant/get-consultant-detail | GET /api/v1/consultant/detail |
| consultant | Admin | POST | /api/consultant/create-consultant | POST /api/v1/consultant |
| consultant | Admin | PATCH | /api/consultant/update-consultant | PATCH /api/v1/consultant |
| consultant | Admin | DELETE | /api/consultant/delete-consultant | DELETE /api/v1/consultant |
| consultant | Customer | PATCH | /api/consultant/change-consultant-status | PATCH /api/v1/consultant/status/toggle |
| consultant | Customer | PATCH | /api/consultant/update-consultant-consultation-profile-status | PATCH /api/v1/consultant/availability/toggle/admin |
| consultant | Admin | GET | /api/consultant/get-consultant-enquiry | GET /api/v1/consultant/enquiry |

### consultation

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| consultation | Public | POST | /api/consultation/send-socket-notification | POST /api/v1/consultation/notification/socket |
| consultation | Public | POST | /api/consultation/send-firebase-notification | POST /api/v1/consultation/notification/firebase |
| consultation | Customer | POST | /api/consultation/initiate-consultation-request | POST /api/v1/consultation/request/initiate |
| consultation | Customer | POST | /api/consultation/check-ongoing-consultation | POST /api/v1/consultation/ongoing/check |
| consultation | Customer | GET | /api/consultation/generate-agora-token | GET /api/v1/consultation/agora/token/generate |
| consultation | Customer | GET | /api/customer/get-consultation-history | GET /api/v1/consultation/customer/history |
| consultation | Customer | GET | /api/customer/get-consultation-history-detail | GET /api/v1/consultation/customer/history/detail |
| consultation | Customer | GET | /api/customer/get-consultants-by-customer | GET /api/v1/consultation/customer/consultants |
| consultation | Consultant | POST | /api/consultation/accept-reject-consultation-request | POST /api/v1/consultation/consultant/request/action |
| consultation | Consultant | GET | /api/consultant/get-consultation-history | GET /api/v1/consultation/consultant/history |
| consultation | Consultant | GET | /api/consultant/get-consultation-history-detail | GET /api/v1/consultation/consultant/history/detail |
| consultation | Consultant | GET | /api/consultant/get-customers-by-consultant | GET /api/v1/consultation/consultant/customers |
| consultation | Customer and Consultant | GET | /api/consultation/current-consultation-request | GET /api/v1/consultation/current-request |
| consultation | Customer and Consultant | POST | /api/consultation/store-consultation-file | POST /api/v1/consultation/files/store |

### content

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| content | Public | GET | /api/common/get-static-page | GET /api/v1/content/static-page |
| content | Admin | POST | /api/management/create-or-update-static-page | POST /api/v1/content/static-page |

### customer

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| customer | Customer | GET | /api/customer/get-customer-detail | GET /api/v1/customer/profile |
| customer | Customer | PATCH | /api/customer/update-customer-profile | PATCH /api/v1/customer/profile |
| customer | Customer | PATCH | /api/customer/update-customer-fcm-token | PATCH /api/v1/customer/fcm-token |
| customer | Customer | GET | /api/customer/get-customers | GET /api/v1/customer |
| customer | Customer | GET | /api/customer/get-customer | GET /api/v1/customer/detail |
| customer | Customer | PATCH | /api/customer/change-customer-status | PATCH /api/v1/customer/status/toggle |

### expertise

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| expertise | Public | GET | /api/common/get-expertises | GET /api/v1/expertise |
| expertise | Public | GET | /api/master/get-expertise-details | GET /api/v1/expertise/details |
| expertise | Customer | POST | /api/master/create-expertise | POST /api/v1/expertise |
| expertise | Customer | PATCH | /api/master/update-expertise | PATCH /api/v1/expertise |
| expertise | Customer | DELETE | /api/master/delete-expertise | DELETE /api/v1/expertise |
| expertise | Customer | PATCH | /api/master/change-expertise-status | PATCH /api/v1/expertise/status |

### follower

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| follower | Customer | POST | /api/customer/follow-unfollow-consultant | POST /api/v1/follower/toggle |
| follower | Customer | GET | /api/customer/get-followed-consultants | GET /api/v1/follower/my-following |
| follower | Customer | GET | /api/customer/is-following | GET /api/v1/follower/check-status |
| follower | Customer | GET | /api/consultant/get-followers | GET /api/v1/follower/my-followers |

### gift

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| gift | Public | GET | /api/master/get-gifts | GET /api/v1/gift |
| gift | Customer | POST | /api/master/create-gift | POST /api/v1/gift |
| gift | Customer | PATCH | /api/master/update-gift | PATCH /api/v1/gift |
| gift | Customer | DELETE | /api/master/delete-gift | DELETE /api/v1/gift |
| gift | Customer | PATCH | /api/master/change-gift-status | PATCH /api/v1/gift/status |

### language

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| language | Public | GET | /api/master/get-languages | GET /api/v1/language |
| language | Customer | POST | /api/master/create-language | POST /api/v1/language |
| language | Customer | PATCH | /api/master/update-language | PATCH /api/v1/language |
| language | Customer | DELETE | /api/master/delete-language | DELETE /api/v1/language |
| language | Customer | PATCH | /api/master/change-language-status | PATCH /api/v1/language/status |

### leave-request

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| leave-request | Consultant | GET | /api/consultant/get-leave-request | GET /api/v1/leave-request/current |
| leave-request | Consultant | GET | /api/consultant/get-past-leave-request | GET /api/v1/leave-request/past |
| leave-request | Consultant | GET | /api/consultant/get-applied-leave-request | GET /api/v1/leave-request/applied |
| leave-request | Consultant | POST | /api/consultant/create-leave-request | POST /api/v1/leave-request |
| leave-request | Consultant | DELETE | /api/consultant/delete-leave-request | DELETE /api/v1/leave-request |

### master-image

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| master-image | Public | GET | /api/master/get-master-images | GET /api/v1/master-image |
| master-image | Customer | POST | /api/master/create-master-image | POST /api/v1/master-image |
| master-image | Customer | DELETE | /api/master/delete-master-image | DELETE /api/v1/master-image |

### newsletter

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| newsletter | Public | POST | /api/common/subscribe-newsletter | POST /api/v1/newsletter/subscribe |
| newsletter | Customer | GET | /api/customer/get-newsletter-subscriptions | GET /api/v1/newsletter/subscriptions |

### notification

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| notification | Admin | POST | /api/management/send-notification-to-users | POST /api/v1/notification/users/notify |

### platform-setting

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| platform-setting | Public | GET | /api/common/get-platform-settings | GET /api/v1/platform-setting/details |
| platform-setting | Admin | GET | /api/management/get-platform-settings | GET /api/v1/platform-setting |
| platform-setting | Admin | POST | /api/management/manage-platform-settings | POST /api/v1/platform-setting |
| platform-setting | Admin | GET | /api/management/get-exchange-rates | GET /api/v1/platform-setting/exchange-rates |
| platform-setting | Admin | POST | /api/management/refresh-exchange-rates | POST /api/v1/platform-setting/exchange-rates/refresh |

### predefined-message

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| predefined-message | Customer | GET | /api/content/get-consultant-predefined-messages | GET /api/v1/predefined-message/consultant/messages |
| predefined-message | Customer | GET | /api/content/get-predefined-messages | GET /api/v1/predefined-message |
| predefined-message | Customer | GET | /api/content/get-predefined-message | GET /api/v1/predefined-message/details |
| predefined-message | Customer | POST | /api/content/create-predefined-message | POST /api/v1/predefined-message |
| predefined-message | Customer | PATCH | /api/content/update-predefined-message | PATCH /api/v1/predefined-message |
| predefined-message | Customer | DELETE | /api/content/delete-predefined-message | DELETE /api/v1/predefined-message |

### profile

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| profile | Customer | GET | /api/customer/get-profiles | GET /api/v1/profile |
| profile | Customer | GET | /api/customer/get-profile | GET /api/v1/profile/detail |
| profile | Customer | POST | /api/customer/create-profile | POST /api/v1/profile |
| profile | Customer | PATCH | /api/customer/update-profile | PATCH /api/v1/profile |
| profile | Customer | DELETE | /api/customer/delete-profile | DELETE /api/v1/profile |
| profile | Customer | GET | /api/customer/get-matching-profiles | GET /api/v1/profile/matching |
| profile | Customer | GET | /api/customer/get-matching-profile | GET /api/v1/profile/matching/detail |
| profile | Customer | POST | /api/customer/create-matching-profile | POST /api/v1/profile/matching |
| profile | Customer | PATCH | /api/customer/update-matching-profile | PATCH /api/v1/profile/matching |
| profile | Customer | DELETE | /api/customer/delete-matching-profile | DELETE /api/v1/profile/matching |

### rating

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| rating | Public | GET | /api/common/get-landing-ratings | GET /api/v1/rating/featured |
| rating | Public | GET | /api/common/get-consultant-ratings | GET /api/v1/rating/consultant |
| rating | Customer | POST | /api/customer/submit-rating | POST /api/v1/rating/submit |
| rating | Consultant | GET | /api/consultant/get-ratings | GET /api/v1/rating/received |
| rating | Customer | GET | /api/content/get-ratings | GET /api/v1/rating |
| rating | Customer | POST | /api/content/create-rating | POST /api/v1/rating |
| rating | Customer | PATCH | /api/content/update-rating | PATCH /api/v1/rating |
| rating | Customer | DELETE | /api/content/delete-rating | DELETE /api/v1/rating |

### recharge

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| recharge | Public | GET | /api/common/get-recharge-plans | GET /api/v1/recharge/plans |
| recharge | Public | POST | /api/common/razorpay-recharge-webhook | POST /api/v1/recharge/payment/webhook |
| recharge | Customer | POST | /api/customer/initiate-recharge | POST /api/v1/recharge/payment/initiate |
| recharge | Customer | POST | /api/customer/verify-recharge-payment | POST /api/v1/recharge/payment/verify |
| recharge | Customer | POST | /api/customer/cancel-recharge-payment | POST /api/v1/recharge/payment/cancel |
| recharge | Customer | GET | /api/customer/get-recharge-history | GET /api/v1/recharge/transactions |
| recharge | Customer | POST | /api/master/create-recharge-plan | POST /api/v1/recharge/plans |
| recharge | Customer | POST | /api/master/create-update-recharge-plan | POST /api/v1/recharge/plans/manage |
| recharge | Customer | PATCH | /api/master/update-recharge-plan | PATCH /api/v1/recharge/plans |
| recharge | Customer | DELETE | /api/master/delete-recharge-plan | DELETE /api/v1/recharge/plans |
| recharge | Customer | PATCH | /api/master/change-recharge-plan-status | PATCH /api/v1/recharge/plans/status/toggle |

### remedy

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| remedy | Public | GET | /api/master/get-remedies | GET /api/v1/remedy |
| remedy | Customer | POST | /api/master/create-remedies | POST /api/v1/remedy |
| remedy | Customer | PATCH | /api/master/update-remedies | PATCH /api/v1/remedy |
| remedy | Customer | DELETE | /api/master/delete-remedies | DELETE /api/v1/remedy |
| remedy | Customer | PATCH | /api/master/change-remedies-status | PATCH /api/v1/remedy/status |

### report

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| report | Public | GET | /api/common/get-reports | GET /api/v1/report/catalog |
| report | Public | GET | /api/master/get-report | GET /api/v1/report/catalog/detail |
| report | Public | POST | /api/common/razorpay-report-payment-webhook | POST /api/v1/report/payment/webhook |
| report | Customer | POST | /api/customer/initiate-report-payment | POST /api/v1/report/payment/initiate |
| report | Customer | POST | /api/customer/verify-report-payment | POST /api/v1/report/payment/verify |
| report | Customer | POST | /api/customer/cancel-report-payment | POST /api/v1/report/payment/cancel |
| report | Customer | GET | /api/customer/last-successful-report-purchase | GET /api/v1/report/purchase/latest-successful |
| report | Admin | GET | /api/customer/purchase-report-history | GET /api/v1/report/purchases/history |
| report | Admin | GET | /api/management/purchased-report | GET /api/v1/report/purchases |
| report | Admin | PATCH | /api/management/mark-purchased-report-delivered | PATCH /api/v1/report/purchases/mark-delivered |
| report | Admin | GET | /api/master/get-reports | GET /api/v1/report |
| report | Admin | POST | /api/master/create-report | POST /api/v1/report |
| report | Admin | PATCH | /api/master/update-report | PATCH /api/v1/report |
| report | Admin | DELETE | /api/master/delete-report | DELETE /api/v1/report |
| report | Customer | PATCH | /api/master/change-report-status | PATCH /api/v1/report/status |

### salary

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| salary | Admin | GET | /api/management/salary/get-pending-salary-consultants | GET /api/v1/salary/pending-consultants |
| salary | Admin | GET | /api/management/salary/get-settled-salary-consultants | GET /api/v1/salary/settled-consultants |
| salary | Admin | POST | /api/management/salary/process-last-month-salary | POST /api/v1/salary/process-last-month |
| salary | Admin | GET | /api/management/salary/get-salary-deduction-report | GET /api/v1/salary/deduction-report |

### skill

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| skill | Public | GET | /api/master/get-skills | GET /api/v1/skill |
| skill | Customer | POST | /api/master/create-skill | POST /api/v1/skill |
| skill | Customer | PATCH | /api/master/update-skill | PATCH /api/v1/skill |
| skill | Customer | DELETE | /api/master/delete-skill | DELETE /api/v1/skill |
| skill | Customer | PATCH | /api/master/change-skill-status | PATCH /api/v1/skill/status |

### system

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| system | Admin | POST | /api/management/full-system-reset | POST /api/v1/system/full-reset |

### wallet

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| wallet | Customer | GET | /api/customer/get-wallet-history | GET /api/v1/wallet/customer |
| wallet | Consultant | GET | /api/consultant/get-wallet-history | GET /api/v1/wallet/consultant |
| wallet | Admin | GET | /api/management/ledger/customer-wallet-ledger | GET /api/v1/wallet/customer/ledger |
| wallet | Admin | GET | /api/management/ledger/consultant-wallet-ledger | GET /api/v1/wallet/consultant/ledger |
| wallet | Admin | POST | /api/customer/manage-customer-wallet | POST /api/v1/wallet/customer/adjust |

### welcome-message

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| welcome-message | Consultant | GET | /api/consultant/get-welcome-messages | GET /api/v1/welcome-message |
| welcome-message | Consultant | GET | /api/consultant/get-active-welcome-message | GET /api/v1/welcome-message/active |
| welcome-message | Consultant | POST | /api/consultant/create-welcome-message | POST /api/v1/welcome-message |
| welcome-message | Consultant | PATCH | /api/consultant/update-welcome-message | PATCH /api/v1/welcome-message |
| welcome-message | Consultant | DELETE | /api/consultant/delete-welcome-message | DELETE /api/v1/welcome-message |
| welcome-message | Consultant | PATCH | /api/consultant/select-welcome-message | PATCH /api/v1/welcome-message/select |

## 7. Original old routes without a direct current row

These original routes are kept here so the old API inventory is not lost. They were removed, merged into another mapping, or replaced by a different current route.

| Module | Access | Method | Old route | New route |
| --- | --- | --- | --- | --- |
| consultant | Admin | GET | /api/consultant/get-consultant | GET /api/v1/consultant/detail |
| consultant | Admin | GET | /api/consultant/get-consultant-by-slug | GET /api/v1/consultant/profile/slug |
| consultant | Public | GET | /api/common/get-consultant | GET /api/v1/consultant/detail |
| content | Public | GET | /api/common/get-blog | GET /api/v1/blog/detail |
| content | Public | GET | /api/content/get-rating | Removed - no replacement route |
| analytics | Admin | GET | /api/management/history/instant-counsultation | Removed - unused route |
| analytics | Admin | GET | /api/report/history/instant-counsultation | Removed - unused route |
| analytics | Admin | GET | /api/report/history/customer-wallet | Removed - unused route |
| consultant | Admin | GET | /api/consultant/get-consultant | GET /api/v1/consultant/detail |
| consultant | Public | GET | /api/consultant/get-consultant-by-slug | GET /api/v1/consultant/profile/slug |
| consultant | Public | GET | /api/common/get-consultant | GET /api/v1/consultant/detail |
| content | Public | GET | /api/common/get-blog | GET /api/v1/blog/detail |
| master | Public | GET | /api/master/get-skills | GET /api/v1/skill |
| master | Public | GET | /api/master/get-expertises | GET /api/v1/expertise |
| master | Public | GET | /api/master/get-languages | GET /api/v1/language |
| master | Public | GET | /api/master/get-gifts | GET /api/v1/gift |
| master | Public | GET | /api/master/get-recharge-plans | GET /api/v1/recharge/plans |
| content | Admin | POST | /api/content/create-announcement | POST /api/v1/announcement |
| content | Admin | DELETE | /api/content/delete-announcement | DELETE /api/v1/announcement |
| management | Admin | GET | /api/management/get-categories-by-module | GET /api/v1/category/module/categories |
| management | Admin | GET | /api/management/get-static-page | GET /api/v1/content/static-page |

## Notes

- Old routes are the original pre-migration paths; they do not include the new /api/v1 base.
- Health endpoints are intentionally excluded because they did not exist in the original route files.
- Route/controller source files are not changed by this document rebuild.
