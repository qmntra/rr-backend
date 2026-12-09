import dotenv from 'dotenv';

/**
 * Loads and exports application environment configuration.
 */

dotenv.config();

// Production always uses production services; local targets may be overridden.
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const resolveTarget = (override) => {
    if (IS_PRODUCTION) return 'production';
    const target = String(override || process.env.APP_TARGET || '')
        .trim()
        .toLowerCase();
    return target === 'production' ? 'production' : 'development';
};
const IS_LIVE_DB = resolveTarget(process.env.DB_TARGET) === 'production';
const IS_LIVE_URLS = resolveTarget(process.env.URL_TARGET) === 'production';
export const IS_LIVE_GATEWAY = resolveTarget(process.env.PAYMENT_GATEWAY_TARGET) === 'production';

// ==============================================================================
// 01. Application and server
// ==============================================================================
// NODE_ENV=production locks all target selections to production.
export const NODE_ENV = process.env.NODE_ENV;
export const APP_TARGET = process.env.APP_TARGET;
export const APP_PORT = process.env.APP_PORT;
export const DEBUG_MODE = process.env.DEBUG_MODE;

// ==============================================================================
// 02. Database - MongoDB
// ==============================================================================
// A blank DB_TARGET follows APP_TARGET. Old deployments may still use DB_URL.
export const DB_URL =
    process.env.DEV_DB_URL !== undefined || process.env.PROD_DB_URL !== undefined
        ? IS_LIVE_DB
            ? process.env.PROD_DB_URL
            : process.env.DEV_DB_URL
        : process.env.DB_URL;

// ==============================================================================
// 03. Authentication - JWT
// ==============================================================================
export const JWT_SECRET = process.env.JWT_SECRET;
export const REFRESH_SECRET = process.env.REFRESH_SECRET;
// Debug OTP responses are permitted only outside production.
export const OTP_DEBUG_ALLOWED = !IS_PRODUCTION;

// ==============================================================================
// 04. Environment URLs
// ==============================================================================
// A blank URL_TARGET follows APP_TARGET; legacy single URLs remain supported.
export const API_URL = IS_LIVE_URLS ? process.env.PROD_API_URL ?? process.env.API_URL : process.env.DEV_API_URL ?? process.env.API_URL;
export const WEBSITE_URL = IS_LIVE_URLS ? process.env.PROD_WEBSITE_URL ?? process.env.WEBSITE_URL : process.env.DEV_WEBSITE_URL ?? process.env.WEBSITE_URL;
export const ADMIN_PANEL_URL = IS_LIVE_URLS
    ? process.env.PROD_ADMIN_PANEL_URL ?? process.env.ADMIN_PANEL_URL
    : process.env.DEV_ADMIN_PANEL_URL ?? process.env.ADMIN_PANEL_URL;

// ==============================================================================
// 05. Project and branding
// ==============================================================================
export const PROJECT = process.env.PROJECT;
export const PROJECT_NAME = process.env.PROJECT_NAME;
export const PROJECT_SUPPORT_EMAIL = process.env.PROJECT_SUPPORT_EMAIL;
export const PROJECT_LOGO = process.env.PROJECT_LOGO;

// ==============================================================================
// 06. Location search and exchange rates
// ==============================================================================
export const LOCATION_SEARCH_URL = process.env.LOCATION_SEARCH_URL;
export const EXCHANGE_RATE_API_URL = process.env.EXCHANGE_RATE_API_URL;
// Provider snapshots live in Redis for 26 hours; reads never fetch the provider.
export const REDIS_EXCHANGE_RATE_TTL_SECONDS = Number(process.env.REDIS_EXCHANGE_RATE_TTL_SECONDS || 93600);

// ==============================================================================
// 07. Redis Cloud - connection and cache
// ==============================================================================
// Private Redis connection; isolate RR keys from AT and other projects.
export const REDIS_URL = process.env.REDIS_URL;
export const REDIS_PREFIX = process.env.REDIS_PREFIX || 'revivereadings';
export const REDIS_DEFAULT_TTL_SECONDS = Number(process.env.REDIS_DEFAULT_TTL_SECONDS || 3600);

// ==============================================================================
// 08. BullMQ - Admin push notifications
// ==============================================================================
// Disable the API worker only when running the dedicated notification worker process.
export const BULLMQ_PREFIX = process.env.BULLMQ_PREFIX || 'revivereadings:bullmq';
export const NOTIFICATION_WORKER_ENABLED = process.env.NOTIFICATION_WORKER_ENABLED === 'true';
export const NOTIFICATION_JOB_ATTEMPTS = Number(process.env.NOTIFICATION_JOB_ATTEMPTS || 3);
export const NOTIFICATION_RETRY_DELAY_MS = Number(process.env.NOTIFICATION_RETRY_DELAY_MS || 2000);
export const NOTIFICATION_WORKER_CONCURRENCY = Number(process.env.NOTIFICATION_WORKER_CONCURRENCY || 5);
export const NOTIFICATION_RATE_LIMIT = Number(process.env.NOTIFICATION_RATE_LIMIT || 100);
export const NOTIFICATION_JOB_TTL_SECONDS = Number(process.env.NOTIFICATION_JOB_TTL_SECONDS || 86400);

// ==============================================================================
// 09. Voice and video - Agora
// ==============================================================================
export const AGORA_APP_ID = process.env.AGORA_APP_ID;
export const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

// ==============================================================================
// 10. Test and verification settings
// ==============================================================================
export const TEST_PHONE_NUMBER = process.env.TEST_PHONE_NUMBER;

// ==============================================================================
// 11. SMS - MSG91
// ==============================================================================
// Only an explicit true enables delivery.
export const MSG91_SMS_ENABLED = process.env.MSG91_SMS_ENABLED === 'true';
export const MSG91_SMS_TIMEOUT_MS = Number(process.env.MSG91_SMS_TIMEOUT_MS || 15000);
export const MSG91_SMS_API_URL = process.env.MSG91_SMS_API_URL;
export const MSG91_SMS_TEMPLATE_ID = process.env.MSG91_SMS_TEMPLATE_ID;
export const MSG91_SMS_AUTH_KEY = process.env.MSG91_SMS_AUTH_KEY;

// ==============================================================================
// 12. WhatsApp - MSG91
// ==============================================================================
export const MSG91_WHATSAPP_ENABLED = process.env.MSG91_WHATSAPP_ENABLED === 'true';
export const MSG91_WHATSAPP_TIMEOUT_MS = Number(process.env.MSG91_WHATSAPP_TIMEOUT_MS || 15000);
export const MSG91_WHATSAPP_API_URL = process.env.MSG91_WHATSAPP_API_URL;
export const MSG91_WHATSAPP_AUTH_KEY = process.env.MSG91_WHATSAPP_AUTH_KEY;
export const MSG91_WHATSAPP_INTEGRATED_NUMBER = process.env.MSG91_WHATSAPP_INTEGRATED_NUMBER;
export const MSG91_WHATSAPP_TEMPLATE_NAME = process.env.MSG91_WHATSAPP_TEMPLATE_NAME;
export const MSG91_WHATSAPP_TEMPLATE_NAMESPACE = process.env.MSG91_WHATSAPP_TEMPLATE_NAMESPACE;

// ==============================================================================
// 13. Email - Brevo
// ==============================================================================
export const BREVO_EMAIL_ENABLED = process.env.BREVO_EMAIL_ENABLED === 'true';
export const BREVO_EMAIL_TIMEOUT_MS = Number(process.env.BREVO_EMAIL_TIMEOUT_MS || 15000);
export const BREVO_EMAIL_API_URL = process.env.BREVO_EMAIL_API_URL;
export const BREVO_API_KEY = process.env.BREVO_API_KEY;

// ==============================================================================
// 14. Payments - Razorpay
// ==============================================================================
// A blank PAYMENT_GATEWAY_TARGET follows APP_TARGET.
export const RAZOR_PAY_KEY = IS_LIVE_GATEWAY
    ? process.env.RAZOR_PAY_PROD_KEY ?? process.env.RAZOR_PAY_LIVE_KEY
    : process.env.RAZOR_PAY_DEV_KEY ?? process.env.RAZOR_PAY_TEST_KEY;
export const RAZOR_PAY_SECRET_KEY = IS_LIVE_GATEWAY
    ? process.env.RAZOR_PAY_PROD_SECRET_KEY ?? process.env.RAZOR_PAY_SECRET_KEY
    : process.env.RAZOR_PAY_DEV_SECRET_KEY ?? process.env.RAZOR_PAY_TEST_SECRET_KEY;
export const RAZOR_PAY_WEBHOOK_SECRET = process.env.RAZOR_PAY_WEBHOOK_SECRET;

// ==============================================================================
// 15. Firebase - client configuration
// ==============================================================================
export const API_KEY = process.env.API_KEY;
export const AUTH_DOMAIN = process.env.AUTH_DOMAIN;
export const DATABASE_URL = process.env.DATABASE_URL;
export const PROJECT_ID = process.env.PROJECT_ID;
export const STORAGE_BUCKET = process.env.STORAGE_BUCKET;
export const MESSAGING_SENDER_ID = process.env.MESSAGING_SENDER_ID;
export const APP_ID = process.env.APP_ID;
export const MEASUREMENT_ID = process.env.MEASUREMENT_ID;

// ==============================================================================
// 16. Firebase - Admin SDK
// ==============================================================================
export const FIREBASE_CLIENT_EMAIL = process.env.FIREBASE_CLIENT_EMAIL;
export const FIREBASE_PRIVATE_KEY = process.env.FIREBASE_PRIVATE_KEY;

// ==============================================================================
// 17. Explicit manual database migration targets (unused by application startup)
// ==============================================================================
export const MIGRATION_SOURCE_URI = process.env.MIGRATION_SOURCE_URI;
export const MIGRATION_DEST_URI = process.env.MIGRATION_DEST_URI;
export const MIGRATION_SOURCE_DB = process.env.MIGRATION_SOURCE_DB || 'revivereadings';
export const MIGRATION_DEST_DB = process.env.MIGRATION_DEST_DB || 'revivereadings-development';
