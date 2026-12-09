import ListPaginationUtils from './list-pagination.js';

// Search only fields displayed by Admin lists. Never search credentials or tokens.
const textFields = [
    'name',
    'title',
    'description',
    'email',
    'phone_number',
    'message',
    'review',
    'type',
    'module',
    'author',
    'slug',
    'tagline',
    'source',
    'transaction_type',
    'payment_status',
    'appointment_status',
    'order_id',
    'invoiceId',
    'rashi_name',
    'heading',
    'duration_type',
    'image',
    'amount',
    'bonus',
    'price',
    'price_usd',
    'currency',
    'wallet_balance',
    'expert_type',
    'duration_minutes',
    'appointment_date',
    'preferred_date',
    'preferred_time',
    'status',
    'experience',
    'languages_known',
    'education',
    'bank_name',
    'bank_account',
    'account_type',
    'ifsc_code',
    'createdAt'
];
const adminSearch = (value, fields = textFields) => {
    const text = String(value || '')
        .trim()
        .slice(0, 200);
    if (!text) return null;
    const regex = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return {
        $or: fields.map((field) => ({
            $expr: { $regexMatch: { input: { $convert: { input: `$${field}`, to: 'string', onError: '', onNull: '' } }, regex, options: 'i' } }
        }))
    };
};

const paginateAdminQuery = async (query, params = {}) => {
    if (ListPaginationUtils.listPage(params) && params.search) {
        const model = query.model;
        const fields = textFields.filter((field) => ['String', 'Number', 'Boolean', 'Date'].includes(model.schema.path(field)?.instance));
        const match = adminSearch(params.search, fields) || { $or: [] };
        // Search visible names/contact fields on populated relations without changing the population projection.
        for (const [field, population] of Object.entries(query._mongooseOptions?.populate || {})) {
            const schemaPath = model.schema.path(field);
            const ref = schemaPath?.options?.ref || schemaPath?.caster?.options?.ref;
            if (typeof ref !== 'string') continue;
            const related = model.db.model(ref);
            const selected = String(population.select || '')
                .split(/\s+/)
                .filter(Boolean);
            const inclusive = selected.some((key) => !key.startsWith('-'));
            const visible = ['name', 'title', 'email', 'phone_number'].filter(
                (key) =>
                    (inclusive ? selected.includes(key) : !selected.includes(`-${key}`)) && ['String', 'Number'].includes(related.schema.path(key)?.instance)
            );
            if (!visible.length) continue;
            const ids = await related.find(adminSearch(params.search, visible)).distinct('_id');
            match.$or.push({ [field]: { $in: ids } });
        }
        if (match.$or.length) query.and([match]);
    }
    const sort = { ...(query.getOptions().sort || { createdAt: -1 }), _id: -1 };
    return ListPaginationUtils.paginateQuery(query, params, sort);
};

const paginateAdminAggregate = (model, pipeline, params, fields = ['name', 'email', 'phone_number']) => {
    const search = ListPaginationUtils.listPage(params) && adminSearch(params.search, fields);
    return ListPaginationUtils.paginateAggregate(model, search ? [...pipeline, { $match: search }] : pipeline, params, { createdAt: -1, _id: -1 });
};

// Bounded date summaries already contain at most 31 daily / 12 monthly buckets.
const paginateAdminArray = (rows, params) => {
    const page = ListPaginationUtils.listPage(params);
    if (!page) return { result: rows };
    const total = rows.length;
    return {
        result: rows.slice(page.skip, page.skip + page.limit),
        pagination: {
            page: page.page,
            limit: page.limit,
            total_document: total,
            total_pages: Math.ceil(total / page.limit),
            has_next_page: page.skip + page.limit < total
        }
    };
};

const AdminListPaginationUtils = { adminSearch, paginateAdminQuery, paginateAdminAggregate, paginateAdminArray };

export default AdminListPaginationUtils;
