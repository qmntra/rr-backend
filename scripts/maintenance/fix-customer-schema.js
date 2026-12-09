import mongoose from 'mongoose';

import { DB_URL } from '../../src/config/env.config.js';

(async () => {
    let connection;
    try {
        connection = await mongoose.connect(DB_URL);
        console.log('Connected to MongoDB');

        const collection = connection.connection.db.collection('customers');

        // sparse index should skip documents where field does not exist.
        // `null` still gets indexed in sparse mode, so unset null values first.
        const nullEmailCleanup = await collection.updateMany({ email: null }, { $unset: { email: '' } });
        console.log(`Email null cleanup: ${nullEmailCleanup.modifiedCount} documents updated`);
        const emptyEmailCleanup = await collection.updateMany({ email: '' }, { $unset: { email: '' } });
        console.log(`Email empty cleanup: ${emptyEmailCleanup.modifiedCount} documents updated`);

        const nullPhoneCleanup = await collection.updateMany({ phone_number: null }, { $unset: { phone_number: '' } });
        console.log(`Phone null cleanup: ${nullPhoneCleanup.modifiedCount} documents updated`);

        const emptyPhoneCleanup = await collection.updateMany({ phone_number: '' }, { $unset: { phone_number: '' } });
        console.log(`Phone empty cleanup: ${emptyPhoneCleanup.modifiedCount} documents updated`);

        const emptyDialCodeCleanup = await collection.updateMany({ dial_code: '' }, { $unset: { dial_code: '' } });
        console.log(`Dial code empty cleanup: ${emptyDialCodeCleanup.modifiedCount} documents updated`);
        const nullDialCodeCleanup = await collection.updateMany({ dial_code: null }, { $unset: { dial_code: '' } });
        console.log(`Dial code null cleanup: ${nullDialCodeCleanup.modifiedCount} documents updated`);

        const duplicatePhones = await collection
            .aggregate([
                {
                    $match: {
                        dial_code: { $exists: true, $ne: null, $ne: '' },
                        phone_number: { $exists: true, $ne: null, $ne: '' }
                    }
                },
                {
                    $group: {
                        _id: { dial_code: '$dial_code', phone_number: '$phone_number' },
                        ids: { $push: '$_id' },
                        count: { $sum: 1 }
                    }
                },
                { $match: { count: { $gt: 1 } } },
                { $limit: 10 }
            ])
            .toArray();

        if (duplicatePhones.length > 0) {
            console.error('Duplicate dial_code + phone_number found. Resolve these first:');
            console.error(JSON.stringify(duplicatePhones, null, 2));
            process.exitCode = 1;
            return;
        }

        const duplicateEmails = await collection
            .aggregate([
                { $match: { email: { $exists: true, $ne: null, $ne: '' } } },
                {
                    $group: {
                        _id: '$email',
                        ids: { $push: '$_id' },
                        count: { $sum: 1 }
                    }
                },
                { $match: { count: { $gt: 1 } } },
                { $limit: 10 }
            ])
            .toArray();

        if (duplicateEmails.length > 0) {
            console.error('Duplicate email found. Resolve these first:');
            console.error(JSON.stringify(duplicateEmails, null, 2));
            process.exitCode = 1;
            return;
        }

        const indexes = await collection.indexes();

        // 1) drop old single unique phone index (phone_number_1 or any single-field unique phone index)
        const oldPhoneIdx = indexes.find((idx) => idx.unique === true && idx.key && Object.keys(idx.key).length === 1 && idx.key.phone_number === 1);
        if (oldPhoneIdx) {
            await collection.dropIndex(oldPhoneIdx.name);
            console.log(`Dropped old index: ${oldPhoneIdx.name}`);
        }

        // 2) recreate compound unique index
        const existingCompoundIndex = indexes.find((idx) => idx.key && idx.key.dial_code === 1 && idx.key.phone_number === 1);
        if (existingCompoundIndex) {
            await collection.dropIndex(existingCompoundIndex.name);
            console.log(`Dropped existing index: ${existingCompoundIndex.name}`);
        }

        await collection.createIndex({ dial_code: 1, phone_number: 1 }, { unique: true, sparse: true, name: 'dial_code_1_phone_number_1' });
        console.log('Created unique sparse compound index: dial_code_1_phone_number_1');

        // 3) recreate email unique sparse index
        const existingEmailIndex = indexes.find((idx) => idx.key && Object.keys(idx.key).length === 1 && idx.key.email === 1);
        if (existingEmailIndex) {
            await collection.dropIndex(existingEmailIndex.name);
            console.log(`Dropped existing email index: ${existingEmailIndex.name}`);
        }

        await collection.createIndex({ email: 1 }, { unique: true, sparse: true, name: 'email_1' });
        console.log('Created unique sparse email index: email_1');

        console.log('Customer schema migration completed.');
    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exit(1);
    } finally {
        if (connection) await mongoose.disconnect();
        console.log('Connection closed.');
    }
})();
