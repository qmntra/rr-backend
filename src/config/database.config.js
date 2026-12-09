import mongoose from 'mongoose';

import { DB_URL } from './env.config.js';

export const connectDatabase = async () => {
    try {
        mongoose.set('strictQuery', true);
        await mongoose.connect(DB_URL, { family: 4 });
        // await mongoose.connect(DB_URL, { useNewUrlParser: true, useUnifiedTopology: true, family: 4 });
        console.log('DB Connected Successfully.');
    } catch (error) {
        console.error('DB Connection Failed :::', error.message);
        process.exit(1);
    }
};

export const disconnectDatabase = () => mongoose.disconnect();
