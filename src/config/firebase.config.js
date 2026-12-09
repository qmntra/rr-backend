import { createRequire } from 'node:module';

import { getDatabase } from 'firebase-admin/database';
import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

import { API_KEY, APP_ID, AUTH_DOMAIN, DATABASE_URL, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, MESSAGING_SENDER_ID, MEASUREMENT_ID, PROJECT_ID, STORAGE_BUCKET } from './env.config.js';

/*
 * Firebase provider initialization belongs in config.
 * Firebase operation methods belong in infrastructure/firebase.
 * Existing consumers import the provider from this configuration boundary.
 */

const environmentCredential =
    FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY
        ? { projectId: PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }
        : null;

const require = createRequire(import.meta.url);
const serviceAccount = environmentCredential ? null : require('./service-account.json');

const firebaseConfig = {
    credential: cert(environmentCredential || serviceAccount),
    apiKey: API_KEY,
    authDomain: AUTH_DOMAIN,
    databaseURL: DATABASE_URL,
    projectId: PROJECT_ID,
    storageBucket: STORAGE_BUCKET,
    messagingSenderId: MESSAGING_SENDER_ID,
    appId: APP_ID,
    measurementId: MEASUREMENT_ID
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const messaging = getMessaging(app);

export default app;
