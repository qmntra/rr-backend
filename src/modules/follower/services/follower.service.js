import mongoose from 'mongoose';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { Follower } from '../../../shared/models/index.js';

import FollowerValidator from '../validators/follower.validator.js';

const FollowerService = {

    //! Customer
    async toggleFollow({ requestUser, filters }) {
        const customerId = requestUser._id;
        const { consultantId } = filters;
        FollowerValidator.requireConsultantId(consultantId);
        const followRecord = await Follower.findOne({ customerId, consultantId });
        if (followRecord) {
            followRecord.status = !followRecord.status;
            await followRecord.save();
            if (followRecord.status)
                return { created: false, data: { status: true, message: 'You have successfully followed this consultant.', result: followRecord } };
            return { created: false, data: { status: true, message: 'You have unfollowed this consultant.', result: followRecord } };
        }
        const result = await new Follower({ customerId, consultantId, status: true }).save();
        return { created: true, data: { status: true, message: 'You have successfully followed this consultant', result } };
    },

    async getMyFollowing({ requestUser, filters }) {
        const customerId = mongoose.Types.ObjectId(requestUser._id);
        const pageData = await ListPaginationUtils.paginateAggregate(
            Follower,
            [
                { $match: { customerId, status: true } },
                { $lookup: { from: 'consultants', localField: 'consultantId', foreignField: '_id', as: 'consultantDetail' } },
                { $unwind: '$consultantDetail' },
                {
                    $lookup: {
                        from: 'consultationhistories',
                        let: { consultantId: '$consultantId' },
                        pipeline: [
                            { $match: { $expr: { $and: [{ $eq: ['$consultantId', '$$consultantId'] }, { $eq: ['$customerId', customerId] }] } } },
                            { $sort: { start_time: -1 } },
                            { $limit: 1 },
                            {
                                $project: { _id: 0, start_time: '$start_time', date: '$createdAt', type: '$consultation_type', description: '$requested_data.description' }
                            }
                        ],
                        as: 'lastConsultation'
                    }
                },
                {
                    $project: {
                        _id: '$consultantDetail._id',
                        consultantId: '$consultantDetail._id',
                        name: '$consultantDetail.name',
                        image: { $ifNull: ['$consultantDetail.image', '...'] },
                        tagline: { $ifNull: ['$consultantDetail.tagline', '...'] },
                        experience: { $ifNull: ['$consultantDetail.experience', '...'] },
                        lastConsultation: { $arrayElemAt: ['$lastConsultation', 0] }
                    }
                }
            ],
            filters,
            { _id: -1 }
        );
        const { result } = pageData;
        if (!pageData.pagination && (!result || result.length === 0)) throw ApiResponseUtils.createApiError(`You haven't followed any consultant yet.`, 404);
        return { status: true, message: 'Followed consultants fetched successfully', ...pageData };
    },

    async checkFollowStatus({ requestUser, filters }) {
        const customerId = requestUser._id;
        const { consultantId } = filters;
        FollowerValidator.requireConsultantId(consultantId);
        const result = await Follower.findOne({ consultantId, customerId, status: true });
        return { status: true, message: 'Follow status checked successfully', result: !!result };
    },

    //! Consultant
    async getMyFollowers({ requestUser, filters }) {
        const consultantId = mongoose.Types.ObjectId(requestUser._id);
        const pageData = await ListPaginationUtils.paginateAggregate(
            Follower,
            [
                { $match: { consultantId, status: true } },
                { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customerDetail' } },
                { $unwind: '$customerDetail' },
                {
                    $lookup: {
                        from: 'consultationhistories',
                        let: { customerId: '$customerId' },
                        pipeline: [
                            { $match: { $expr: { $and: [{ $eq: ['$consultantId', consultantId] }, { $eq: ['$customerId', '$$customerId'] }] } } },
                            { $sort: { start_time: -1 } },
                            { $limit: 1 },
                            { $project: { _id: 0, start_time: 1, date: '$createdAt', type: '$consultation_type', summary: '$requested_data.description' } }
                        ],
                        as: 'lastConsultation'
                    }
                },
                {
                    $project: {
                        _id: '$customerDetail._id',
                        customerId: '$customerDetail._id',
                        name: '$customerDetail.name',
                        gender: '$customerDetail.gender',
                        image: { $ifNull: ['$customerDetail.image', null] },
                        email: { $ifNull: ['$customerDetail.email', null] },
                        lastConsultation: { $arrayElemAt: ['$lastConsultation', 0] },
                        member_since: { $ifNull: ['$customerDetail.createdAt', null] }
                    }
                }
            ],
            filters,
            { _id: -1 }
        );
        const { result } = pageData;
        if (!pageData.pagination && (!result || result.length === 0)) throw ApiResponseUtils.createApiError('No followers found yet.', 404);
        return { status: true, message: 'Followers fetched successfully', ...pageData };
    }
};

export default FollowerService;
