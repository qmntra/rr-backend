import crypto from 'crypto';

import razorpayInstance, { razorpayKey, razorpaySecret, razorpayWebhookSecret } from '../../config/razorpay.config.js';

const getKeyId = () => razorpayKey;

const signaturesMatch = (expected, received) => {
    const expectedBuffer = Buffer.from(String(expected || ''), 'utf8');
    const receivedBuffer = Buffer.from(String(received || ''), 'utf8');

    return expectedBuffer.length === receivedBuffer.length && crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
};

const createOrder = async ({ amount, currency = 'INR', receipt, notes = {} }) => {
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) throw new Error('Invalid payment amount.');
    if (!receipt) throw new Error('Receipt is required.');

    return razorpayInstance.orders.create({ amount: Math.round(Number(amount) * 100), currency: String(currency).toUpperCase(), receipt, notes, payment_capture: 1 });
};

const fetchOrder = async (orderId) => {
    if (!orderId) throw new Error('Razorpay order id is required.');
    return razorpayInstance.orders.fetch(orderId);
};

const fetchPayment = async (paymentId) => {
    if (!paymentId) throw new Error('Razorpay payment id is required.');
    return razorpayInstance.payments.fetch(paymentId);
};

const verifyPaymentSignature = ({ orderId, paymentId, signature }) => {
    if (!orderId || !paymentId || !signature) return false;

    const generatedSignature = crypto.createHmac('sha256', razorpaySecret).update(`${orderId}|${paymentId}`).digest('hex');

    return signaturesMatch(generatedSignature, signature);
};

const isWebhookConfigured = () => Boolean(razorpayWebhookSecret);

const verifyWebhookSignature = ({ rawBody, signature }) => {
    if (!rawBody || !signature || !isWebhookConfigured()) return false;

    const generatedSignature = crypto.createHmac('sha256', razorpayWebhookSecret).update(rawBody).digest('hex');

    return signaturesMatch(generatedSignature, signature);
};

const createRefund = async ({ paymentId, amount = null, notes = {} }) => {
    if (!paymentId) throw new Error('Razorpay payment id is required.');

    const options = { notes };
    if (amount !== null && amount !== undefined) {
        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) throw new Error('Invalid refund amount.');
        options.amount = Math.round(Number(amount) * 100);
    }

    return razorpayInstance.payments.refund(paymentId, options);
};

const RazorpayService = { getKeyId, createOrder, fetchOrder, fetchPayment, verifyPaymentSignature, verifyWebhookSignature, isWebhookConfigured, createRefund };

export default RazorpayService;
