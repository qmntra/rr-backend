

const captureRazorpayWebhookBody = (req, _res, buffer) => {
    if (req.originalUrl?.includes('/payment/webhook')) {
        req.rawBody = Buffer.from(buffer);
    }
};

export default captureRazorpayWebhookBody;
