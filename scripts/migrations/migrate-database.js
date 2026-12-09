import mongoose from 'mongoose';

import { MIGRATION_SOURCE_URI, MIGRATION_DEST_URI, MIGRATION_SOURCE_DB, MIGRATION_DEST_DB } from '../../src/config/env.config.js';

const { MongoClient } = mongoose.mongo;

//* MongoDB Connections
const SOURCE_URI = MIGRATION_SOURCE_URI;
const DEST_URI = MIGRATION_DEST_URI;

//* Database Names
const SOURCE_DB = MIGRATION_SOURCE_DB;
const DEST_DB = MIGRATION_DEST_DB;

async function migrate() {
    if (!SOURCE_URI || !DEST_URI) throw new Error('Both migration URIs must be explicitly configured.');
    if (SOURCE_URI === DEST_URI && SOURCE_DB === DEST_DB) throw new Error('Source and destination cannot be same');

    const sourceClient = new MongoClient(SOURCE_URI);
    const destClient = new MongoClient(DEST_URI);

    try {
        await sourceClient.connect();
        await destClient.connect();
        console.log('Both MongoDB clusters connected');

        const sourceDb = sourceClient.db(SOURCE_DB);
        const destDb = destClient.db(DEST_DB);

        const collections = await sourceDb.listCollections().toArray();

        // Prepare all source data before changing destination
        const backup = [];

        for (const info of collections) {
            if (info.type === 'view') {
                backup.push({ info, docs: null, indexes: [] });
                continue;
            }

            const collection = sourceDb.collection(info.name);
            const docs = await collection.find({}).toArray();
            const indexes = await collection.listIndexes().toArray();

            backup.push({ info, docs, indexes });
        }

        console.log('Source data loaded successfully');

        //* Replace destination collections
        for (const item of backup) {
            const { info, docs, indexes } = item;
            const name = info.name;
            console.log(`Migrating: ${name}`);

            const existing = await destDb.listCollections({ name }).toArray();
            if (existing.length) await destDb.collection(name).drop();
            if (info.type === 'view') continue;

            const options = { ...info.options };
            await destDb.createCollection(name, options);
            const target = destDb.collection(name);

            //* Insert documents in batches
            for (let i = 0; i < docs.length; i += 500) {
                await target.insertMany(docs.slice(i, i + 500));
            }

            //* Restore custom indexes
            const customIndexes = indexes.filter((index) => index.name !== '_id_').map(({ v, ns, ...index }) => index);
            if (customIndexes.length) await target.createIndexes(customIndexes);
            const count = await target.countDocuments();

            if (count !== docs.length) throw new Error(`Document count mismatch: ${name}`);
            console.log(`Done: ${name} | Documents: ${count} | Indexes: ${indexes.length}`);
        }

        //* Restore views after normal collections
        for (const item of backup) {
            if (item.info.type !== 'view') continue;
            const { name, options } = item.info;

            await destDb.createCollection(name, options);
            console.log(`View restored: ${name}`);
        }
        console.log('\nMigration completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exitCode = 1;
    } finally {
        await sourceClient.close();
        await destClient.close();
    }
}

migrate();
