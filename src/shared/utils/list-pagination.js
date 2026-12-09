

// Pagination is opt-in so existing clients that omit page/limit retain their response.
const listPage = (query = {}) => {
    if (query.page === undefined && query.limit === undefined) return null;
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
    return { page, limit, skip: (page - 1) * limit };
};

const pagination = ({ page, limit }, total) => ({ page, limit, total_document: total, total_pages: Math.ceil(total / limit), has_next_page: page * limit < total });

const paginateQuery = async (query, params, sort = { createdAt: -1, _id: -1 }) => {
    const page = listPage(params);
    if (!page) return { result: await query };
    const [result, total] = await Promise.all([query.sort(sort).skip(page.skip).limit(page.limit), query.model.countDocuments(query.getFilter())]);
    return { result, pagination: pagination(page, total) };
};

const paginateAggregate = async (model, pipeline, params, sort = { _id: -1 }) => {
    const page = listPage(params);
    if (!page) return { result: await model.aggregate(pipeline) };
    const [data] = await model.aggregate([
        ...pipeline,
        { $sort: sort },
        { $facet: { result: [{ $skip: page.skip }, { $limit: page.limit }], total: [{ $count: 'count' }] } }
    ]);
    return { result: data?.result || [], pagination: pagination(page, data?.total?.[0]?.count || 0) };
};

const ListPaginationUtils = { listPage, paginateQuery, paginateAggregate };

export default ListPaginationUtils;
