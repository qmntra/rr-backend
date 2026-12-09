import path from 'path';
import { fileURLToPath } from 'url';

import cors from 'cors';
import express from 'express';

import ApiResponseUtils from '../shared/utils/api-response.utils.js';

import captureRazorpayWebhookBody from '../infrastructure/payments/razorpay-webhook.middleware.js';

import geoMiddleware from '../shared/middlewares/geo.middleware.js';

import routes from './routes.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

//! Middleware
app.use(cors({ origin: '*', exposedHeaders: ['Content-Disposition'], credentials: true }));
app.use(express.json({ limit: '100mb', verify: captureRazorpayWebhookBody }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use(geoMiddleware());
app.use('/uploads', express.static(uploadsDir));

// // The server assigns app.locals.io after Socket.IO is initialized.
// app.use((req, res, next) => {
//     req.io = app.locals.io || null;
//     next();
// });

//! Routes
app.get('/', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { message: 'Server is working!!!' }, null);
});
app.get('/debug-headers', (req, res) => {
    ApiResponseUtils.sendResult(
        res,
        200,
        {
            status: true,
            message: 'Debug Headers.',
            result: {
                cf_ipcountry: req.headers['cf-ipcountry'],
                cf_connecting_ip: req.headers['cf-connecting-ip'],
                x_forwarded_for: req.headers['x-forwarded-for'],
                x_real_ip: req.headers['x-real-ip'],
                all_headers: req.headers
            }
        },
        null
    );
});
app.use('/api', routes);

export default app;
