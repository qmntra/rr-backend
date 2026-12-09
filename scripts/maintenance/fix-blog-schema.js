import mongoose from 'mongoose';

import { DB_URL } from '../../src/config/env.config.js';

import CommonUtils from '../../src/shared/utils/common.utils.js';

import { Blog } from '../../src/shared/models/index.js';

(async () => {
    let connection;

    try {
        connection = await mongoose.connect(DB_URL);
        console.log('Connected to MongoDB');

        const blogs = await Blog.find({}).sort({ createdAt: 1 });
        const seenSlugsByCategory = new Map();

        for (const blog of blogs) {
            const baseSlug = CommonUtils.createSlug(blog.title);

            if (!baseSlug) {
                console.log(`Skipped blog without valid slug title: ${blog._id}`);
                continue;
            }

            const categoryKey = String(blog.categoryId || 'no-category');
            if (!seenSlugsByCategory.has(categoryKey)) {
                seenSlugsByCategory.set(categoryKey, new Set());
            }

            const usedSlugs = seenSlugsByCategory.get(categoryKey);
            let slug = baseSlug;
            let suffix = 1;

            while (usedSlugs.has(slug)) {
                slug = `${baseSlug}-${suffix}`;
                suffix += 1;
            }

            usedSlugs.add(slug);
            blog.slug = slug;
            await blog.save();
            console.log(`Updated: ${blog.title} -> ${slug}`);
        }

        const indexes = await Blog.collection.indexes();

        for (const index of indexes) {
            const key = index.key || {};
            const isOldSlugIndex = index.unique === true && Object.keys(key).length === 1 && key.slug === 1;

            if (isOldSlugIndex) {
                await Blog.collection.dropIndex(index.name);
                console.log(`Dropped old slug index: ${index.name}`);
            }
        }

        await Blog.collection.createIndex({ categoryId: 1, slug: 1 }, { unique: true, sparse: true, name: 'categoryId_1_slug_1' });
        console.log('Created unique sparse index: categoryId_1_slug_1');

        console.log('Blog schema fix completed.');
    } catch (error) {
        console.error('Blog schema fix failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (connection) await mongoose.disconnect();
        console.log('Connection closed.');
    }
})();
