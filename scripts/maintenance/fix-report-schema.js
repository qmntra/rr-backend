import mongoose from 'mongoose';

import { DB_URL } from '../../src/config/env.config.js';

import CommonUtils from '../../src/shared/utils/common.utils.js';

(async () => {
    let connection;

    try {
        connection = await mongoose.connect(DB_URL);
        console.log('Connected to MongoDB');

        const reportsCollection = connection.connection.db.collection('reports');
        const indexes = await reportsCollection.indexes();

        for (const index of indexes) {
            const key = index.key || {};
            const isSlugIndex = Object.keys(key).length === 1 && key.slug === 1;

            if (isSlugIndex) {
                await reportsCollection.dropIndex(index.name);
                console.log(`Dropped existing slug index: ${index.name}`);
            }
        }

        const reports = await reportsCollection.find({}).sort({ createdAt: 1, _id: 1 }).toArray();
        const usedSlugs = new Set();

        for (const report of reports) {
            const baseSlug = CommonUtils.createSlug(report.title);

            if (!baseSlug) {
                console.log(`Skipped report without valid title: ${report._id}`);
                continue;
            }

            let slug = baseSlug;
            let suffix = 2;

            while (usedSlugs.has(slug)) {
                slug = `${baseSlug}-${suffix}`;
                suffix += 1;
            }

            usedSlugs.add(slug);
            await reportsCollection.updateOne({ _id: report._id }, { $set: { slug } });
            console.log(`Updated: ${report.title} -> ${slug}`);
        }

        await reportsCollection.createIndex({ slug: 1 }, { unique: true, sparse: true, name: 'slug_1' });

        console.log('Created unique sparse index: slug_1');
        console.log('Report slug migration completed.');
    } catch (error) {
        console.error('Report slug migration failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (connection) await mongoose.disconnect();
        console.log('Connection closed.');
    }
})();
