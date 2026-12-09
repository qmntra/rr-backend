

export { default as Otp } from '../../modules/auth/models/otp.model.js';

//! Admin
export { default as Admin } from '../../modules/admin/models/admin.model.js';

//! Customer
export { default as Customer } from '../../modules/customer/models/customer.model.js';
export { default as Profile } from '../../modules/profile/models/profile.model.js';
export { default as MatchingProfile } from '../../modules/profile/models/matching-profile.model.js';
export { default as AddressBook } from '../../modules/address-book/models/address-book.model.js';

//! Consultant
export { default as Consultant } from '../../modules/consultant/models/consultant.model.js';
export { default as Follower } from '../../modules/follower/models/follower.model.js';
export { default as LeaveRequest } from '../../modules/leave-request/models/leave-request.model.js';
export { default as WelcomeMessage } from '../../modules/welcome-message/models/welcome-message.model.js';
export { default as PredefinedMessage } from '../../modules/predefined-message/models/predefined-message.model.js';

//! Consultation
export { default as ChatMessage } from '../../modules/consultation/models/chat-message.model.js';
export { default as ConsultationHistory } from '../../modules/consultation/models/consultation-history.model.js';

//! Wallet
export { default as CustomerWallet } from '../../modules/wallet/models/customer-wallet.model.js';
export { default as ConsultantWallet } from '../../modules/wallet/models/consultant-wallet.model.js';

//! Payment Models
export { default as Recharge } from '../../modules/recharge/models/recharge.model.js';
export { default as RechargePlan } from '../../modules/recharge/models/recharge-plan.model.js';
export { default as Report } from '../../modules/report/models/report.model.js';
export { default as ReportPurchase } from '../../modules/report/models/report-purchase.model.js';
export { default as AppointmentBooking } from '../../modules/appointment/models/appointment-booking.model.js';

//! Content Models
export { default as Blog } from '../../modules/blog/models/blog.model.js';
export { default as Rating } from '../../modules/rating/models/rating.model.js';
export { default as StaticPage } from '../../modules/content/models/static-page.model.js';
export { default as Newsletter } from '../../modules/newsletter/models/newsletter.model.js';
export { default as PlatformSettings } from '../../modules/platform-settings/models/platform-settings.model.js';
export { default as Announcement } from '../../modules/announcement/models/announcement.model.js';

//! Master Models
export { default as Gift } from '../../modules/gift/models/gift.model.js';
export { default as Skill } from '../../modules/skill/models/skill.model.js';
export { default as Remedies } from '../../modules/remedy/models/remedy.model.js';
export { default as Expertise } from '../../modules/expertise/models/expertise.model.js';
export { default as Language } from '../../modules/language/models/language.model.js';
export { default as Category } from '../../modules/category/models/category.model.js';
export { default as MasterImage } from '../../modules/master-image/models/master-image.model.js';

//! Astrology Insights Models
export { default as HoroscopeRashi } from '../../modules/astrology-insight/models/rashi.model.js';
export { default as HoroscopeRashiHeading } from '../../modules/astrology-insight/models/rashi-heading.model.js';
export { default as HoroscopeDurationType } from '../../modules/astrology-insight/models/duration-type.model.js';
export { default as HoroscopeContent } from '../../modules/astrology-insight/models/content.model.js';

//* Horoscope - Updated Version
export { default as HoroscopeDaily } from '../../modules/astrology-insight/models/updated-version/horoscope-daily.model.js';
export { default as HoroscopeWeekly } from '../../modules/astrology-insight/models/updated-version/horoscope-weekly.model.js';
export { default as HoroscopeMonthly } from '../../modules/astrology-insight/models/updated-version/horoscope-monthly.model.js';
export { default as HoroscopeYearly } from '../../modules/astrology-insight/models/updated-version/horoscope-yearly.model.js';
