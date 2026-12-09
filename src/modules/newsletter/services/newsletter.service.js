import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { Newsletter, Customer } from '../../../shared/models/index.js';

import NewsletterValidator from '../validators/newsletter.validator.js';

const NewsletterService = {

    //! Public
    async subscribeNewsletter({ payload }) {
        const email = String(payload?.email || '')
            .trim()
            .toLowerCase();
        NewsletterValidator.requireEmail(email);
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        NewsletterValidator.validateSubscribeNewsletterEmailRegex(emailRegex, email);
        const existingNewsletter = await Newsletter.findOne({ email }).lean();
        if (existingNewsletter) return { created: false, data: { status: true, message: 'You are already subscribed to the newsletter.' } };
        await Newsletter.create({ email });
        return { created: true, data: { status: true, message: 'Thanks for subscribing. You are now on our newsletter list.' } };
    },

    //! Admin
    async getNewsletterSubscriptions({ filters }) {
        if (ListPaginationUtils.listPage(filters)) {
            const pipeline = [
                {
                    $project: {
                        email: { $toLower: { $trim: { input: { $ifNull: ['$email', ''] } } } },
                        name: { $literal: '' },
                        phone_number: { $literal: null },
                        createdAt: 1,
                        updatedAt: 1,
                        newsletter: { $literal: 1 },
                        customer: { $literal: 0 }
                    }
                },
                {
                    $unionWith: {
                        coll: Customer.collection.name,
                        pipeline: [
                            { $match: { email: { $type: 'string', $ne: '' } } },
                            {
                                $project: {
                                    email: { $toLower: { $trim: { input: '$email' } } },
                                    name: 1,
                                    phone_number: 1,
                                    createdAt: 1,
                                    updatedAt: 1,
                                    newsletter: { $literal: 0 },
                                    customer: { $literal: 1 }
                                }
                            }
                        ]
                    }
                },
                { $match: { email: { $ne: '' } } },
                { $sort: { newsletter: -1, createdAt: -1, _id: -1 } },
                {
                    $group: {
                        _id: '$email',
                        identity: { $first: '$ROOT' },
                        people: { $push: '$ROOT' },
                        newsletter: { $max: '$newsletter' },
                        customer: { $max: '$customer' }
                    }
                },
                { $set: { person: { $arrayElemAt: [{ $filter: { input: '$people', as: 'p', cond: { $eq: ['$p.customer', 1] } } }, 0] } } },
                {
                    $project: {
                        _id: '$identity._id',
                        email: '$_id',
                        name: { $ifNull: ['$person.name', ''] },
                        phone_number: { $ifNull: ['$person.phone_number', null] },
                        createdAt: '$identity.createdAt',
                        updatedAt: { $ifNull: ['$person.updatedAt', '$identity.updatedAt'] },
                        source: { $cond: ['$newsletter', { $cond: ['$customer', 'newsletter+customer', 'newsletter'] }, 'customer'] }
                    }
                }
            ];
            const pageData = await AdminListPaginationUtils.paginateAdminAggregate(Newsletter, pipeline, filters, ['name', 'email', 'phone_number', 'source']);
            return { status: true, message: 'Newsletter subscriptions fetched successfully.', ...pageData };
        }
        const [newsletterSubscriptions, customers] = await Promise.all([
            Newsletter.find().sort({ createdAt: -1 }).lean(),
            Customer.find({ email: { $exists: true, $ne: null, $ne: '' } })
                .select('_id name email phone_number createdAt updatedAt')
                .sort({ createdAt: -1 })
                .lean()
        ]);
        const emailMap = new Map();
        newsletterSubscriptions.forEach((item) => {
            const email = String(item?.email || '')
                .trim()
                .toLowerCase();
            if (!email) return;
            emailMap.set(email, { _id: item?._id, email, name: '', phone_number: null, source: 'newsletter', createdAt: item?.createdAt, updatedAt: item?.updatedAt });
        });
        customers.forEach((customer) => {
            const email = String(customer?.email || '')
                .trim()
                .toLowerCase();
            if (!email) return;
            if (emailMap.has(email)) {
                const existing = emailMap.get(email);
                emailMap.set(email, {
                    ...existing,
                    name: customer?.name || existing?.name || '',
                    phone_number: customer?.phone_number || existing?.phone_number || null,
                    source: 'newsletter+customer',
                    createdAt: existing?.createdAt || customer?.createdAt,
                    updatedAt: customer?.updatedAt || existing?.updatedAt
                });
                return;
            }
            emailMap.set(email, {
                _id: customer?._id,
                email,
                name: customer?.name || '',
                phone_number: customer?.phone_number || null,
                source: 'customer',
                createdAt: customer?.createdAt,
                updatedAt: customer?.updatedAt
            });
        });
        const result = Array.from(emailMap.values()).sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
        return { status: true, message: 'Newsletter subscriptions fetched successfully.', result };
    }
};

export default NewsletterService;
