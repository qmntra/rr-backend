import mongoose from 'mongoose';

import { DB_URL } from '../../src/config/env.config.js';

(async () => {
    let connection;
    try {
        connection = await mongoose.connect(DB_URL);
        console.log('Connected to MongoDB');

        const db = connection.connection.db;
        const customers = db.collection('customers');
        const otps = db.collection('otps');

        const customerDocs = await customers.find({ phone_number: { $exists: true, $ne: null } }, { projection: { _id: 1, phone_number: 1 } }).toArray();

        let customerBulkOps = [];
        for (const doc of customerDocs) {
            const normalized = String(doc.phone_number).replace(/\D/g, '');
            if (!normalized) continue;
            if (typeof doc.phone_number === 'string' && doc.phone_number === normalized) continue;
            customerBulkOps.push({
                updateOne: {
                    filter: { _id: doc._id },
                    update: { $set: { phone_number: normalized } }
                }
            });
        }

        if (customerBulkOps.length > 0) {
            const customerResult = await customers.bulkWrite(customerBulkOps, { ordered: false });
            console.log(`Customers updated: ${customerResult.modifiedCount}`);
        } else {
            console.log('Customers updated: 0');
        }

        const otpDocs = await otps.find({ phone_number: { $exists: true, $ne: null } }, { projection: { _id: 1, phone_number: 1 } }).toArray();

        let otpBulkOps = [];
        for (const doc of otpDocs) {
            const normalized = String(doc.phone_number).replace(/\D/g, '');
            if (!normalized) continue;
            if (typeof doc.phone_number === 'string' && doc.phone_number === normalized) continue;
            otpBulkOps.push({
                updateOne: {
                    filter: { _id: doc._id },
                    update: { $set: { phone_number: normalized } }
                }
            });
        }

        if (otpBulkOps.length > 0) {
            const otpResult = await otps.bulkWrite(otpBulkOps, { ordered: false });
            console.log(`OTP records updated: ${otpResult.modifiedCount}`);
        } else {
            console.log('OTP records updated: 0');
        }

        console.log('Phone number type migration completed.');
    } catch (error) {
        console.error('Migration failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) await mongoose.disconnect();
        console.log('Connection closed.');
    }
})();
