import Razorpay from 'razorpay';

import { RAZOR_PAY_KEY, RAZOR_PAY_SECRET_KEY, RAZOR_PAY_WEBHOOK_SECRET } from './env.config.js';

const razorpayKey = RAZOR_PAY_KEY;
const razorpaySecret = RAZOR_PAY_SECRET_KEY;
const razorpayWebhookSecret = RAZOR_PAY_WEBHOOK_SECRET;

if (!razorpayKey || !razorpaySecret) throw new Error('Razorpay credentials are not configured.');

const razorpayInstance = new Razorpay({ key_id: razorpayKey, key_secret: razorpaySecret });

export { razorpayKey, razorpaySecret, razorpayWebhookSecret };
export default razorpayInstance;
