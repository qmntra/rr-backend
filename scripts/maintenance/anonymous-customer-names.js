import mongoose from 'mongoose';

import { DB_URL } from '../../src/config/env.config.js';
import { ANONYMOUS_CUSTOMER_NAME } from '../../src/shared/constants/customer.constants.js';

// Run without arguments to preview; add --apply to update the selected database.
const apply = process.argv.includes('--apply');
const filter = { name: { $regex: '^xxx', $options: 'i' } };

try {
    if (!DB_URL) throw new Error('Database URL is not configured for the current target.');
    await mongoose.connect(DB_URL, { family: 4 });
    const collection = mongoose.connection.db.collection('customers');
    const count = await collection.countDocuments(filter);
    console.log(`Database: ${mongoose.connection.db.databaseName}`);
    console.log(`Customers with names starting with XXX: ${count}`);

    if (apply) {
        const result = await collection.updateMany(filter, { $set: { name: ANONYMOUS_CUSTOMER_NAME } });
        console.log(`Updated customer names: ${result.modifiedCount}`);
    } else {
        console.log('Preview only. Run with --apply to update these customer names.');
    }
} catch (error) {
    console.error(`Customer name migration failed: ${error.message}`);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
