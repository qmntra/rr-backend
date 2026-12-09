import crypto from 'crypto';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

import { ANONYMOUS_CUSTOMER_NAME } from '../constants/customer.constants.js';

const SUPPORTED_CURRENCIES = ['INR', 'USD'];

//! String and display values
function createSlug(value) {
    if (!value) return '';

    return String(value)
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/'/g, '')
        .replace(/[^a-z0-9\s-]/g, ' ')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function parseCommaSeparatedToArray(value) {
    if (!value) return [];
    return String(value)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
}

function getDisplayName(name, ...fallbackValues) {
    const normalizedName = String(name || '').trim();
    if (!normalizedName || [ANONYMOUS_CUSTOMER_NAME, 'unknown', 'null', 'undefined'].includes(normalizedName.toLowerCase())) {
        return fallbackValues.map((value) => String(value || '').trim()).find(Boolean) || 'User';
    }

    return normalizedName.charAt(0).toUpperCase() + normalizedName.slice(1);
}

//! Phone values
function sanitizeDigits(value = '') {
    return String(value || '').replace(/\D/g, '');
}

function normalizeDialCode(value = '') {
    return sanitizeDigits(value);
}

function attachDialCodeToPhone({ phone_number, dial_code } = {}) {
    const rawPhone = sanitizeDigits(phone_number);
    const rawDialCode = sanitizeDigits(dial_code);
    if (!rawPhone) return '';
    if (!rawDialCode || rawPhone.startsWith(rawDialCode)) return rawPhone;

    return `${rawDialCode}${rawPhone.replace(/^0+/, '')}`;
}

//! Currency, amount, and validation
function normalizeCurrency(value, fallback = null) {
    const currency = String(value || '')
        .trim()
        .toUpperCase();
    return SUPPORTED_CURRENCIES.includes(currency) ? currency : fallback;
}

function isValidNumber(value) {
    if (value === null || value === undefined || value === '') return false;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0;
}

function isValidHttpsUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && Boolean(url.hostname);
    } catch {
        return false;
    }
}

function getPriceByCurrency({ currency, inrPrice, usdPrice, fallbackPrice } = {}) {
    const normalizedCurrency = normalizeCurrency(currency, 'INR');
    const primaryPrice = normalizedCurrency === 'USD' ? usdPrice : inrPrice;
    const secondaryPrice = normalizedCurrency === 'USD' ? inrPrice : usdPrice;
    const candidates = fallbackPrice === undefined ? [primaryPrice, secondaryPrice] : [primaryPrice, fallbackPrice, secondaryPrice];

    const validPrice = candidates.find(isValidNumber);
    return validPrice === undefined ? null : Number(validPrice);
}

function round2(value) {
    return Number(Number(value || 0).toFixed(2));
}

function convertAmount(amount, rate) {
    return round2(Number(amount) * Number(rate));
}

//! References and identifiers
function stringToNumericId(value = '') {
    let hash = 0;
    const stringValue = String(value || '');

    for (let index = 0; index < stringValue.length; index += 1) {
        hash = (hash << 5) - hash + stringValue.charCodeAt(index);
        hash |= 0;
    }

    return Math.abs(hash);
}

function generateReferenceNumber(prefix, length = 8) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';

    while (code.length < length) {
        const bytes = crypto.randomBytes(length);
        for (const byte of bytes) {
            const maxValidByte = 256 - (256 % alphabet.length);
            if (byte >= maxValidByte) continue;

            code += alphabet[byte % alphabet.length];
            if (code.length === length) break;
        }
    }

    return `${prefix}-${code}`;
}

async function createWithUniqueReference(Model, data, prefix, maxAttempts = 5) {
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await Model.create({
                ...data,
                reference_number: generateReferenceNumber(prefix)
            });
        } catch (error) {
            const isReferenceDuplicate =
                error?.code === 11000 &&
                (error?.keyPattern?.reference_number || error?.keyValue?.reference_number || String(error?.message || '').includes('reference_number'));

            if (!isReferenceDuplicate || attempt === maxAttempts) throw error;
        }
    }
}

//! Opaque reference tokens
function createOpaqueToken(payload = {}, options = {}) {
    const { version = 'r1', ttlMs = 120 * 60 * 1000, secret = 'kundli-shuddhi-token' } = options || {};

    const key = createHash('sha256').update(String(secret)).digest();
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const body = JSON.stringify({ v: 1, payload: payload ?? null, ts: Date.now(), exp: Date.now() + ttlMs });

    const encrypted = Buffer.concat([cipher.update(body, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [version, Buffer.from(iv).toString('base64url'), Buffer.from(tag).toString('base64url'), Buffer.from(encrypted).toString('base64url')].join('.');
}

function parseOpaqueToken(token = '', options = {}) {
    const { version = 'r1', secret = 'kundli-shuddhi-token' } = options || {};

    const [tokenVersion, ivPart, tagPart, encryptedPart] = String(token || '').split('.');
    if (tokenVersion !== version || !ivPart || !tagPart || !encryptedPart) {
        throw createInvalidReturnTokenError();
    }

    const key = createHash('sha256').update(String(secret)).digest();
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(String(ivPart || ''), 'base64url'));
    decipher.setAuthTag(Buffer.from(String(tagPart || ''), 'base64url'));

    let decrypted = '';
    try {
        decrypted = Buffer.concat([decipher.update(Buffer.from(String(encryptedPart || ''), 'base64url')), decipher.final()]).toString('utf8');
    } catch {
        throw createInvalidReturnTokenError();
    }

    let parsed;
    try {
        parsed = JSON.parse(decrypted);
    } catch {
        throw createInvalidReturnTokenError();
    }

    if (parsed.exp && Date.now() > Number(parsed.exp)) {
        const error = new Error('Return token expired.');
        error.status_code = 400;
        error.flag = 'RETURN_TOKEN_EXPIRED';
        throw error;
    }

    return parsed?.payload ?? null;
}

function createOpaqueReferenceId(id = '', options = {}) {
    return createOpaqueToken({ id: String(id || '') }, options);
}

function parseOpaqueReferenceId(token = '', options = {}) {
    const payload = parseOpaqueToken(token, options);
    if (!payload || typeof payload !== 'object' || !payload.id) {
        throw createInvalidReturnTokenError();
    }

    return String(payload.id || '');
}

function createInvalidReturnTokenError() {
    const error = new Error('Invalid return token.');
    error.status_code = 400;
    error.flag = 'RETURN_TOKEN_INVALID';
    return error;
}

const CommonUtils = {
    createSlug,
    parseCommaSeparatedToArray,
    getDisplayName,
    sanitizeDigits,
    normalizeDialCode,
    attachDialCodeToPhone,
    normalizeCurrency,
    isValidNumber,
    isValidHttpsUrl,
    getPriceByCurrency,
    round2,
    convertAmount,
    stringToNumericId,
    generateReferenceNumber,
    createWithUniqueReference,
    createOpaqueToken,
    parseOpaqueToken,
    createOpaqueReferenceId,
    parseOpaqueReferenceId
};

export default CommonUtils;
