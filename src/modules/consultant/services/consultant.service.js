import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import moment from 'moment';
import mongoose from 'mongoose';

import FileUtils from '../../../shared/utils/file.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { Consultant, ConsultationHistory, ConsultantWallet, Expertise } from '../../../shared/models/index.js';

import ConsultantValidator from '../validators/consultant.validator.js';

import ConsultationSocket from '../../consultation/socket/consultation.socket.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const ConsultantService = {

    //! Public
    async getConsultantList({ filters, requestUser, geolocation }) {
        const {
            page = 1,
            limit,
            gender = '',
            skill = '',
            expertise = '',
            remedies = '',
            language = '',
            search = '',
            alphabetical_order = '',
            sort_price = '',
            sort_price_mode = ''
        } = filters;

        // const isCommonRoute = String(req.baseUrl || '').includes('/api/common');
        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = tokenCurrency || geoCurrency || 'USD';
        // const displayCurrency = isCommonRoute ? tokenCurrency || geoCurrency || 'USD' : 'INR';
        const useUsdPrice = displayCurrency === 'USD';

        const currentPage = Math.max(Number(page) || 1, 1);
        const perPage = limit ? Number(limit) : null;
        const skip = perPage ? (currentPage - 1) * perPage : 0;

        //* Convert filter strings
        const skills = skill ? skill.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];
        const expertises = expertise ? expertise.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];
        const remedieses = remedies ? remedies.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];
        const languages = language ? language.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];

        //* Simple search: continuous text match (no character-split fuzzy match)
        let searchRegex = null;
        if (search?.trim()) {
            const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            searchRegex = new RegExp(escaped, 'i');
        }

        //* Price sorting map
        const priceFieldMap = useUsdPrice
            ? { chat: 'chat_price_usd', voice: 'voice_call_price_usd', video: 'video_call_price_usd', live: 'live_streaming_price_usd' }
            : { chat: 'chat_price', voice: 'voice_call_price', video: 'video_call_price', live: 'live_streaming_price' };
        const sortPriceField = priceFieldMap[sort_price_mode] || null;
        const sortStage = {
            ...(alphabetical_order === 'A-to-Z' && { name: 1 }),
            ...(alphabetical_order === 'Z-to-A' && { name: -1 }),
            ...(sortPriceField && sort_price === 'low-to-high' && { [sortPriceField]: 1 }),
            ...(sortPriceField && sort_price === 'high-to-low' && { [sortPriceField]: -1 })
        };

        //* Aggregate pipeline
        const result = await Consultant.aggregate([
            {
                $match: {
                    status: true,
                    is_enquiry: false,
                    ...(skills.length ? { skill: { $in: skills } } : {}),
                    ...(expertises.length ? { expertise: { $in: expertises } } : {}),
                    ...(remedieses.length ? { remedies: { $in: remedieses } } : {}),
                    ...(languages.length ? { language: { $in: languages } } : {}),
                    ...(gender?.length ? { gender: { $in: gender.split(',') } } : {})
                }
            },

            //* Lookup joins
            { $lookup: { from: 'skills', localField: 'skill', foreignField: '_id', as: 'skill' } },
            { $lookup: { from: 'expertise', localField: 'expertise', foreignField: '_id', as: 'expertise' } },
            { $lookup: { from: 'remedies', localField: 'remedies', foreignField: '_id', as: 'remedies' } },
            { $lookup: { from: 'languages', localField: 'language', foreignField: '_id', as: 'language' } },
            ...(searchRegex
                ? [
                      {
                          $match: {
                              $or: [
                                  { name: { $regex: searchRegex } },
                                  { 'skill.title': { $regex: searchRegex } },
                                  { 'expertise.title': { $regex: searchRegex } },
                                  { 'remedies.title': { $regex: searchRegex } },
                                  { 'language.title': { $regex: searchRegex } }
                              ]
                          }
                      }
                  ]
                : []),
            { $lookup: { from: 'ratings', localField: '_id', foreignField: 'consultantId', as: 'ratings' } },
            { $lookup: { from: 'consultationhistories', localField: '_id', foreignField: 'consultantId', as: 'consultationHistory' } },

            //* Add Average Rating + Total Count
            {
                $addFields: {
                    // total_ratings: { $sum: "$ratings?.rating" },
                    total_ratings: { $sum: { $map: { input: '$ratings', as: 'r', in: '$$r.rating' } } },
                    ratings_count: { $size: '$ratings' },
                    avg_rating: { $round: [{ $cond: [{ $gt: [{ $size: '$ratings' }, 0] }, { $avg: '$ratings.rating' }, 0] }, 1] },
                    consultation_count: { $size: '$consultationHistory' }
                }
            },

            // //* Add is_online
            // {
            //     $addFields: {
            //         is_online: {
            //             $or: [
            //                 { $eq: ['$chat_status', 'online'] },
            //                 { $eq: ['$voice_call_status', 'online'] },
            //                 { $eq: ['$video_call_status', 'online'] },
            //                 // { $eq: ['$live_streaming_status', 'online'] }
            //             ]
            //         }
            //     }
            // },

            // //* Shuffle + group online/offline
            // {
            //     $group: {
            //         _id: null,
            //         online: { $push: { $cond: ['$is_online', '$$ROOT', null] } },
            //         offline: { $push: { $cond: [{ $not: '$is_online' }, '$$ROOT', null] } }
            //     }
            // },
            // {
            //     $project: {
            //         online: {
            //             $filter: { input: '$online', as: 'c', cond: { $ne: ['$$c', null] } }
            //         },
            //         offline: {
            //             $filter: { input: '$offline', as: 'c', cond: { $ne: ['$$c', null] } }
            //         }
            //     }
            // },
            // //* merge online+offline
            // {
            //     $project: { all: { $concatArrays: ['$online', '$offline'] } }
            // },
            // { $unwind: '$all' },
            // { $replaceRoot: { newRoot: '$all' } },

            //* Add is_online flag
            {
                $addFields: {
                    is_online: {
                        $cond: [
                            {
                                $or: [
                                    { $eq: ['$chat_status', 'online'] },
                                    { $eq: ['$voice_call_status', 'online'] },
                                    { $eq: ['$video_call_status', 'online'] }
                                    // { $eq: ['$live_streaming_status', 'online'] },
                                ]
                            },
                            true,
                            false
                        ]
                    }
                }
            },

            //* Keep online and offline order stable across paginated requests.
            {
                $facet: {
                    online: [{ $match: { is_online: true } }, { $sort: { _id: 1 } }],
                    offline: [{ $match: { is_online: false } }, { $sort: { _id: 1 } }]
                }
            },

            { $project: { data: { $concatArrays: ['$online', '$offline'] } } }, //* Merge online + offline and flatten
            { $unwind: '$data' }, //* flatten array
            { $replaceRoot: { newRoot: '$data' } }, // take 'data' as root

            //* Sorting
            ...(Object.keys(sortStage).length ? [{ $sort: { ...sortStage, _id: 1 } }] : []),

            //* Facet for pagination + count
            {
                $facet: {
                    data: [
                        ...(perPage ? [{ $skip: skip }, { $limit: perPage }] : []),
                        {
                            $project: {
                                name: 1,
                                display_name: 1,
                                tagline: 1,
                                image: 1,
                                gender: 1,
                                experience: 1,
                                about: 1,
                                language: 1,
                                skill: 1,
                                expertise: 1,
                                remedies: 1,
                                slug: 1,
                                chat_price: useUsdPrice ? { $ifNull: ['$chat_price_usd', 0] } : { $ifNull: ['$chat_price', 0] },
                                voice_call_price: useUsdPrice ? { $ifNull: ['$voice_call_price_usd', 0] } : { $ifNull: ['$voice_call_price', 0] },
                                video_call_price: useUsdPrice ? { $ifNull: ['$video_call_price_usd', 0] } : { $ifNull: ['$video_call_price', 0] },
                                live_streaming_price: useUsdPrice ? { $ifNull: ['$live_streaming_price_usd', 0] } : { $ifNull: ['$live_streaming_price', 0] },
                                chat_status: 1,
                                voice_call_status: 1,
                                video_call_status: 1,
                                live_streaming_status: 1,
                                is_online: 1,
                                status: 1,
                                total_ratings: 1,
                                ratings_count: 1,
                                avg_rating: 1,
                                consultation_count: 1
                            }
                        }
                    ],
                    totalCount: [{ $count: 'count' }]
                }
            }
        ]);

        const consultants = result[0]?.data || [];
        const total_document = result[0]?.totalCount?.[0]?.count || 0;
        const total_pages = perPage ? Math.ceil(total_document / perPage) : 1;
        const has_next_page = perPage ? currentPage < total_pages : false;

        return {
            status: true,
            message: 'Consultants fetched successfully',
            result: {
                data: consultants,
                display_currency: displayCurrency,
                total_document,
                per_page: perPage,
                total_pages,
                current_page: currentPage,
                has_next_page
            }
        };
    },

    async getCelebrityConsultants() {
        const result = await Consultant.aggregate([

            //* Match only celebrity consultants
            {
                $match: { status: true, is_enquiry: false, celebrity: true }
            },

            //* Lookup joins
            { $lookup: { from: 'skills', localField: 'skill', foreignField: '_id', as: 'skill' } },
            { $lookup: { from: 'expertises', localField: 'expertise', foreignField: '_id', as: 'expertise' } },
            { $lookup: { from: 'remedies', localField: 'remedies', foreignField: '_id', as: 'remedies' } },
            { $lookup: { from: 'languages', localField: 'language', foreignField: '_id', as: 'language' } },

            //* Ratings & consultation history
            { $lookup: { from: 'ratings', localField: '_id', foreignField: 'consultantId', as: 'ratings' } },
            { $lookup: { from: 'consultationhistories', localField: '_id', foreignField: 'consultantId', as: 'consultationHistory' } },

            //* Add Fields (ratings, counts, averages)
            {
                $addFields: {
                    total_ratings: {
                        $sum: {
                            $map: { input: '$ratings', as: 'r', in: '$$r.rating' }
                        }
                    },
                    ratings_count: { $size: '$ratings' },
                    avg_rating: {
                        $round: [
                            {
                                $cond: [{ $gt: [{ $size: '$ratings' }, 0] }, { $avg: '$ratings.rating' }, 0]
                            },
                            1
                        ]
                    },
                    consultation_count: { $size: '$consultationHistory' }
                }
            },

            //* Add is_online
            {
                $addFields: {
                    is_online: {
                        $cond: [
                            {
                                $or: [{ $eq: ['$chat_status', 'online'] }, { $eq: ['$voice_call_status', 'online'] }, { $eq: ['$video_call_status', 'online'] }]
                            },
                            true,
                            false
                        ]
                    }
                }
            },

            //* Final projected data (full details)
            {
                $project: {
                    name: 1,
                    display_name: 1,
                    tagline: 1,
                    image: 1,
                    gender: 1,
                    experience: 1,
                    about: 1,
                    language: 1,
                    skill: 1,
                    expertise: 1,
                    remedies: 1,

                    chat_price: 1,
                    voice_call_price: 1,
                    video_call_price: 1,
                    live_streaming_price: 1,

                    chat_status: 1,
                    voice_call_status: 1,
                    video_call_status: 1,
                    live_streaming_status: 1,

                    status: 1,
                    celebrity: 1,

                    total_ratings: 1,
                    ratings_count: 1,
                    avg_rating: 1,
                    consultation_count: 1,
                    is_online: 1
                }
            }
        ]);

        return { status: true, message: 'Celebrity consultants fetched successfully', result };
    },

    async getConsultantsByExpertise({ filters, routeParams, requestUser, geolocation }) {
        const {
            page = 1,
            limit,
            gender = '',
            skill = '',
            remedies = '',
            language = '',
            search = '',
            alphabetical_order = '',
            sort_price = '',
            sort_price_mode = ''
        } = filters;
        const expertiseTitle = String(filters.title || routeParams.title || '').trim();
        const expertiseSlug = String(filters.slug || routeParams.slug || '')
            .trim()
            .toLowerCase();

        ConsultantValidator.validateGetConsultantsByExpertiseExpertiseTitle(expertiseTitle, expertiseSlug);

        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = tokenCurrency || geoCurrency || 'USD';
        const useUsdPrice = displayCurrency === 'USD';

        const currentPage = Math.max(Number(page) || 1, 1);
        const perPage = limit ? Number(limit) : null;
        const skip = perPage ? (currentPage - 1) * perPage : 0;

        const skills = skill ? skill.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];
        const remedieses = remedies ? remedies.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];
        const languages = language ? language.split(',').map((id) => mongoose.Types.ObjectId(id.trim())) : [];

        const expertiseDoc = await Expertise.findOne(expertiseTitle ? { title: expertiseTitle.toLowerCase() } : { slug: expertiseSlug }).select(
            '_id title slug'
        );
        if (!expertiseDoc) throw ApiResponseUtils.createApiError('Expertise not found', 404);
        const selectedExpertiseId = expertiseDoc._id;

        let searchRegex = null;
        if (search?.trim()) {
            const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            searchRegex = new RegExp(escaped, 'i');
        }

        const priceFieldMap = useUsdPrice
            ? { chat: 'chat_price_usd', voice: 'voice_call_price_usd', video: 'video_call_price_usd', live: 'live_streaming_price_usd' }
            : { chat: 'chat_price', voice: 'voice_call_price', video: 'video_call_price', live: 'live_streaming_price' };
        const sortPriceField = priceFieldMap[sort_price_mode] || null;
        const sortStage = {
            ...(alphabetical_order === 'A-to-Z' && { name: 1 }),
            ...(alphabetical_order === 'Z-to-A' && { name: -1 }),
            ...(sortPriceField && sort_price === 'low-to-high' && { [sortPriceField]: 1 }),
            ...(sortPriceField && sort_price === 'high-to-low' && { [sortPriceField]: -1 })
        };

        const result = await Consultant.aggregate([
            {
                $match: {
                    status: true,
                    is_enquiry: false,
                    expertise: selectedExpertiseId,
                    ...(skills.length ? { skill: { $in: skills } } : {}),
                    ...(remedieses.length ? { remedies: { $in: remedieses } } : {}),
                    ...(languages.length ? { language: { $in: languages } } : {}),
                    ...(gender?.length ? { gender: { $in: gender.split(',') } } : {})
                }
            },
            { $lookup: { from: 'skills', localField: 'skill', foreignField: '_id', as: 'skill' } },
            { $lookup: { from: 'expertises', localField: 'expertise', foreignField: '_id', as: 'expertise' } },
            { $lookup: { from: 'remedies', localField: 'remedies', foreignField: '_id', as: 'remedies' } },
            { $lookup: { from: 'languages', localField: 'language', foreignField: '_id', as: 'language' } },
            ...(searchRegex
                ? [
                      {
                          $match: {
                              $or: [
                                  { name: { $regex: searchRegex } },
                                  { 'skill.title': { $regex: searchRegex } },
                                  { 'expertise.title': { $regex: searchRegex } },
                                  { 'remedies.title': { $regex: searchRegex } },
                                  { 'language.title': { $regex: searchRegex } }
                              ]
                          }
                      }
                  ]
                : []),
            { $lookup: { from: 'ratings', localField: '_id', foreignField: 'consultantId', as: 'ratings' } },
            { $lookup: { from: 'consultationhistories', localField: '_id', foreignField: 'consultantId', as: 'consultationHistory' } },
            {
                $addFields: {
                    total_ratings: { $sum: { $map: { input: '$ratings', as: 'r', in: '$$r.rating' } } },
                    ratings_count: { $size: '$ratings' },
                    avg_rating: { $round: [{ $cond: [{ $gt: [{ $size: '$ratings' }, 0] }, { $avg: '$ratings.rating' }, 0] }, 1] },
                    consultation_count: { $size: '$consultationHistory' }
                }
            },
            {
                $addFields: {
                    is_online: {
                        $cond: [
                            {
                                $or: [{ $eq: ['$chat_status', 'online'] }, { $eq: ['$voice_call_status', 'online'] }, { $eq: ['$video_call_status', 'online'] }]
                            },
                            true,
                            false
                        ]
                    }
                }
            },
            {
                $facet: {
                    online: [{ $match: { is_online: true } }, { $sort: { _id: 1 } }],
                    offline: [{ $match: { is_online: false } }, { $sort: { _id: 1 } }]
                }
            },
            { $project: { data: { $concatArrays: ['$online', '$offline'] } } },
            { $unwind: '$data' },
            { $replaceRoot: { newRoot: '$data' } },
            ...(Object.keys(sortStage).length ? [{ $sort: { ...sortStage, _id: 1 } }] : []),
            {
                $facet: {
                    data: [
                        ...(perPage ? [{ $skip: skip }, { $limit: perPage }] : []),
                        {
                            $project: {
                                name: 1,
                                display_name: 1,
                                tagline: 1,
                                image: 1,
                                gender: 1,
                                experience: 1,
                                about: 1,
                                language: 1,
                                skill: 1,
                                expertise: 1,
                                remedies: 1,
                                slug: 1,
                                chat_price: useUsdPrice ? { $ifNull: ['$chat_price_usd', 0] } : { $ifNull: ['$chat_price', 0] },
                                voice_call_price: useUsdPrice ? { $ifNull: ['$voice_call_price_usd', 0] } : { $ifNull: ['$voice_call_price', 0] },
                                video_call_price: useUsdPrice ? { $ifNull: ['$video_call_price_usd', 0] } : { $ifNull: ['$video_call_price', 0] },
                                live_streaming_price: useUsdPrice ? { $ifNull: ['$live_streaming_price_usd', 0] } : { $ifNull: ['$live_streaming_price', 0] },
                                chat_status: 1,
                                voice_call_status: 1,
                                video_call_status: 1,
                                live_streaming_status: 1,
                                is_online: 1,
                                status: 1,
                                total_ratings: 1,
                                ratings_count: 1,
                                avg_rating: 1,
                                consultation_count: 1
                            }
                        }
                    ],
                    totalCount: [{ $count: 'count' }]
                }
            }
        ]);

        const consultants = result[0]?.data || [];
        const total_document = result[0]?.totalCount?.[0]?.count || 0;
        const total_pages = perPage ? Math.ceil(total_document / perPage) : 1;
        const has_next_page = perPage ? currentPage < total_pages : false;

        return {
            status: true,
            message: 'Consultants fetched successfully',
            result: {
                data: consultants,
                display_currency: displayCurrency,
                total_document,
                per_page: perPage,
                total_pages,
                current_page: currentPage,
                has_next_page
            }
        };
    },

    async getConsultantContacts() {
        const result = await Consultant.find({ is_enquiry: false }).select('name image email phone_number').sort({ name: 1 }).lean();
        return { status: true, message: 'Consultant contacts fetched successfully', result };
    },

    async getConsultantProfileBySlug({ filters, routeBasePath, requestUser, geolocation }) {
        const slug = String(filters?.slug || '')
            .trim()
            .toLowerCase();
        ConsultantValidator.requireSlug(slug);

        const isCommonRoute = String(routeBasePath || '').includes('/api/common');
        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = isCommonRoute ? tokenCurrency || geoCurrency || 'USD' : 'INR';
        const useUsdPrice = displayCurrency === 'USD';

        const data = await Consultant.aggregate([
            { $match: { slug } },

            { $lookup: { from: 'skills', localField: 'skill', foreignField: '_id', as: 'skill' } },
            { $lookup: { from: 'languages', localField: 'language', foreignField: '_id', as: 'language' } },
            { $lookup: { from: 'remedies', localField: 'remedies', foreignField: '_id', as: 'remedies' } },
            { $lookup: { from: 'expertise', localField: 'expertise', foreignField: '_id', as: 'expertise' } },
            { $lookup: { from: 'ratings', localField: '_id', foreignField: 'consultantId', as: 'ratings' } },
            {
                $addFields: {
                    ratings_count: { $size: '$ratings' },
                    total_ratings: { $sum: { $map: { input: '$ratings', as: 'r', in: '$$r.rating' } } },
                    avg_rating: { $round: [{ $cond: [{ $gt: [{ $size: '$ratings' }, 0] }, { $avg: '$ratings.rating' }, 0] }, 1] },
                    chat_price: useUsdPrice ? { $ifNull: ['$chat_price_usd', 0] } : { $ifNull: ['$chat_price', 0] },
                    voice_call_price: useUsdPrice ? { $ifNull: ['$voice_call_price_usd', 0] } : { $ifNull: ['$voice_call_price', 0] },
                    video_call_price: useUsdPrice ? { $ifNull: ['$video_call_price_usd', 0] } : { $ifNull: ['$video_call_price', 0] },
                    live_streaming_price: useUsdPrice ? { $ifNull: ['$live_streaming_price_usd', 0] } : { $ifNull: ['$live_streaming_price', 0] }
                }
            },
            {
                $project: {
                    role: 0,
                    email: 0,
                    phone_number: 0,
                    is_enquiry: 0,

                    date_of_birth: 0,
                    time_of_birth: 0,
                    country: 0,
                    state: 0,
                    city: 0,
                    address: 0,
                    pincode: 0,
                    slug: 0,
                    ratings: 0,

                    password: 0,
                    bank_name: 0,
                    bank_account: 0,
                    account_type: 0,
                    ifsc_code: 0,
                    aadhar_card_number: 0,
                    pan_card_number: 0,
                    wallet_balance: 0,
                    web_fcm_token: 0,
                    app_fcm_token: 0,
                    login_count: 0,
                    last_login_time: 0,
                    last_heartbeat: 0,
                    chat_price_usd: 0,
                    voice_call_price_usd: 0,
                    video_call_price_usd: 0,
                    live_streaming_price_usd: 0,
                    id_proof: 0,
                    __v: 0
                }
            }
        ]);

        if (!data || data.length === 0) throw ApiResponseUtils.createApiError('Consultant not found.', 404);
        const consultationCount = await ConsultationHistory.countDocuments({ consultantId: data[0]._id });

        return {
            status: true,
            message: 'Consultant fetched successfully',
            result: {
                ...data[0],
                consultation_count: consultationCount,
                display_currency: displayCurrency
            }
        };
    },

    async createConsultantEnquiry({ payload }) {
        const required_field = ['name', 'email'];
        const missing_field = required_field.filter((field) => !payload[field]);
        ConsultantValidator.validateCreateConsultantEnquiryRequiredFields(missing_field);
        ConsultantValidator.validateCreateConsultantEnquiryPayload(payload);
        ConsultantValidator.validateCreateConsultantEnquiryPayload2(payload);

        const newConsultant = new Consultant({
            ...payload,
            first_login_source: undefined,
            email: payload.email.toLowerCase(),
            profession: payload.profession ? String(payload.profession).trim().toLowerCase() : undefined,
            purpose_of_enquiry: payload.purpose_of_enquiry ? String(payload.purpose_of_enquiry).trim().toLowerCase() : undefined,
            languages_known: payload.languages_known ? String(payload.languages_known).trim() : undefined,
            experience: payload.experience !== undefined && payload.experience !== '' ? Number(payload.experience) : undefined,
            about: payload.about ? String(payload.about).trim() : undefined,
            display_name: payload.display_name || payload.name,
            slug: CommonUtils.createSlug(payload.name),
            is_enquiry: true
        });

        const result = await newConsultant.save();
        return { status: true, message: 'Enquiry sent successfully', result };
    },

    //! Admin
    async searchAdminConsultants({ filters }) {
        const query = String(filters?.q || '')
            .trim()
            .slice(0, 80);
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const consultantMatch = { is_enquiry: false, ...(filters?.includeInactive === 'true' ? {} : { status: true }) };
        const result = query
            ? await Consultant.aggregate([
                  {
                      $match: {
                          ...consultantMatch,
                          $or: [
                              { name: new RegExp(escapedQuery, 'i') },
                              { email: new RegExp(escapedQuery, 'i') },
                              { $expr: { $regexMatch: { input: { $toString: { $ifNull: ['$phone_number', ''] } }, regex: escapedQuery, options: 'i' } } }
                          ]
                      }
                  },
                  { $sort: { name: 1 } },
                  { $limit: 50 },
                  {
                      $project: {
                          name: 1,
                          display_name: 1,
                          email: 1,
                          phone_number: 1,
                          country: 1,
                          image: 1,
                          wallet_balance: 1,
                          wallet_currency: 1,
                          login_count: 1,
                          last_login_time: 1,
                          status: 1
                      }
                  }
              ])
            : await Consultant.find(consultantMatch)
                  .select('name display_name email phone_number country image wallet_balance wallet_currency login_count last_login_time status')
                  .sort({ name: 1 })
                  .limit(50)
                  .lean();

        return { status: true, message: 'Consultants searched successfully.', result };
    },

    async getConsultants({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            Consultant.find({ is_enquiry: false }).populate('skill').populate('language').populate('remedies').populate('expertise'),
            filters
        );
        const { result } = pageData;
        return { status: true, message: 'Consultant fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getActiveConsultants() {
        const result = await Consultant.find({ is_enquiry: false, status: true })
            .populate('skill')
            .populate('language')
            .populate('remedies')
            .populate('expertise');
        return { status: true, message: 'Consultant fetched successfully', result };
    },

    async getConsultantDetail({ filters, requestUser, geolocation }) {
        const { consultantId } = filters;
        ConsultantValidator.requireConsultantId(consultantId);

        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = tokenCurrency || geoCurrency || 'INR';
        const useUsdPrice = displayCurrency === 'USD';

        const data = await Consultant.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(consultantId) } },

            { $lookup: { from: 'skills', localField: 'skill', foreignField: '_id', as: 'skill' } },
            { $lookup: { from: 'languages', localField: 'language', foreignField: '_id', as: 'language' } },
            { $lookup: { from: 'remedies', localField: 'remedies', foreignField: '_id', as: 'remedies' } },
            { $lookup: { from: 'expertise', localField: 'expertise', foreignField: '_id', as: 'expertise' } },
            { $lookup: { from: 'ratings', localField: '_id', foreignField: 'consultantId', as: 'ratings' } },
            {
                $addFields: {
                    ratings_count: { $size: '$ratings' },
                    total_ratings: { $sum: { $map: { input: '$ratings', as: 'r', in: '$$r.rating' } } },
                    avg_rating: { $round: [{ $cond: [{ $gt: [{ $size: '$ratings' }, 0] }, { $avg: '$ratings.rating' }, 0] }, 1] },
                    chat_price: useUsdPrice ? { $ifNull: ['$chat_price_usd', 0] } : { $ifNull: ['$chat_price', 0] },
                    voice_call_price: useUsdPrice ? { $ifNull: ['$voice_call_price_usd', 0] } : { $ifNull: ['$voice_call_price', 0] },
                    video_call_price: useUsdPrice ? { $ifNull: ['$video_call_price_usd', 0] } : { $ifNull: ['$video_call_price', 0] },
                    live_streaming_price: useUsdPrice ? { $ifNull: ['$live_streaming_price_usd', 0] } : { $ifNull: ['$live_streaming_price', 0] }
                }
            },
            {
                $project: {
                    role: 0,
                    email: 0,
                    phone_number: 0,
                    is_enquiry: 0,

                    date_of_birth: 0,
                    time_of_birth: 0,
                    country: 0,
                    state: 0,
                    city: 0,
                    address: 0,
                    pincode: 0,
                    slug: 0,
                    ratings: 0,

                    password: 0,
                    bank_name: 0,
                    bank_account: 0,
                    account_type: 0,
                    ifsc_code: 0,
                    aadhar_card_number: 0,
                    pan_card_number: 0,
                    wallet_balance: 0,
                    web_fcm_token: 0,
                    app_fcm_token: 0,
                    login_count: 0,
                    last_login_time: 0,
                    last_heartbeat: 0,
                    chat_price_usd: 0,
                    voice_call_price_usd: 0,
                    video_call_price_usd: 0,
                    live_streaming_price_usd: 0,
                    id_proof: 0,
                    __v: 0
                }
            }
        ]);

        if (!data || data.length === 0) throw ApiResponseUtils.createApiError('Consultant not found.', 404);
        const consultationCount = await ConsultationHistory.countDocuments({ consultantId });

        return {
            status: true,
            message: 'Consultant fetched successfully',
            result: {
                ...data[0],
                consultation_count: consultationCount,
                display_currency: displayCurrency
            }
        };
    },

    async createConsultant({ payload, uploadedFiles }) {
        const required_field = ['name', 'email'];
        const missing_field = required_field.filter((field) => !payload[field]);
        ConsultantValidator.validateCreateConsultantEnquiryRequiredFields(missing_field);

        const wallet_currency = CommonUtils.normalizeCurrency(payload.wallet_currency);
        ConsultantValidator.requireWalletCurrency(wallet_currency);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/consultant/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        const newConsultant = new Consultant({
            ...payload,
            first_login_source: undefined,
            email: payload.email.toLowerCase(),
            display_name: payload.display_name || payload.name,
            slug: CommonUtils.createSlug(payload.name),
            wallet_currency,
            image: getFilePath('image'),
            id_proof: getFilePath('id_proof'),
            achievement_doc_one: getFilePath('achievement_doc_one'),
            achievement_doc_two: getFilePath('achievement_doc_two')
        });

        const result = await newConsultant.save();
        return { status: true, message: 'Consultant created successfully', result };
    },

    async updateConsultant({ filters, uploadedFiles, payload }) {
        const { consultantId } = filters;
        ConsultantValidator.requireConsultantId(consultantId);

        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/consultant/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        const newImagePath = getFilePath('image');
        if (newImagePath) {
            // delete old image if exists
            if (existingConsultant.image) {
                const oldPath = path.join(__dirname, `../../../${existingConsultant.image}`);
                FileUtils.removeFileIfExists(oldPath);
            }
            existingConsultant.image = newImagePath;
        }

        const newIdProofPath = getFilePath('id_proof');
        if (newIdProofPath) {
            if (existingConsultant.id_proof) {
                const oldPath = path.join(__dirname, `../../../${existingConsultant.id_proof}`);
                FileUtils.removeFileIfExists(oldPath);
            }
            existingConsultant.id_proof = newIdProofPath;
        }

        const newAchievementDocOne = getFilePath('achievement_doc_one');
        if (newAchievementDocOne) {
            if (existingConsultant.achievement_doc_one) {
                const oldPath = path.join(__dirname, `../../../${existingConsultant.achievement_doc_one}`);
                FileUtils.removeFileIfExists(oldPath);
            }
            existingConsultant.achievement_doc_one = newAchievementDocOne;
        }

        const newAchievementDocTwo = getFilePath('achievement_doc_two');
        if (newAchievementDocTwo) {
            if (existingConsultant.achievement_doc_two) {
                const oldPath = path.join(__dirname, `../../../${existingConsultant.achievement_doc_two}`);
                FileUtils.removeFileIfExists(oldPath);
            }
            existingConsultant.achievement_doc_two = newAchievementDocTwo;
        }

        if (payload.wallet_currency !== undefined) {
            const requestedCurrency = CommonUtils.normalizeCurrency(payload.wallet_currency);
            ConsultantValidator.requireRequestedCurrency(requestedCurrency);
            if (existingConsultant.wallet_currency && requestedCurrency !== existingConsultant.wallet_currency) {
                const hasWalletEntry = await ConsultantWallet.exists({ consultantId: existingConsultant._id });
                if (hasWalletEntry) throw ApiResponseUtils.createApiError('Wallet currency cannot be changed after wallet entries are created.', 400);
                existingConsultant.wallet_currency = requestedCurrency;
            }
            if (!existingConsultant.wallet_currency) existingConsultant.wallet_currency = requestedCurrency;
        }

        for (let key in payload) {
            if (key === 'first_login_source') continue;
            if (payload[key] !== undefined && payload[key] !== '') {
                if (key === 'email') existingConsultant.email = payload.email.toLowerCase();
                else if (key === 'name') {
                    existingConsultant.name = payload.name.toLowerCase();
                    existingConsultant.slug = CommonUtils.createSlug(payload.name);
                } else if (key === 'display_name') existingConsultant.display_name = payload.display_name;
                else if (key === 'wallet_currency') {
                    continue;
                } else existingConsultant[key] = payload[key];
            }
        }
        existingConsultant.is_enquiry = false;

        const result = await existingConsultant.save();
        return { status: true, message: 'Consultant updated successfully', result };
    },

    async deleteConsultant({ filters }) {
        const { consultantId } = filters;
        ConsultantValidator.requireConsultantId(consultantId);

        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found', 404);

        if (existingConsultant.image) {
            const oldPath = path.join(__dirname, `../../../${existingConsultant.image}`);
            FileUtils.removeFileIfExists(oldPath);
        }

        if (existingConsultant.id_proof) {
            const oldPath = path.join(__dirname, `../../../${existingConsultant.id_proof}`);
            FileUtils.removeFileIfExists(oldPath);
        }

        if (existingConsultant.achievement_doc_one) {
            const oldPath = path.join(__dirname, `../../../${existingConsultant.achievement_doc_one}`);
            FileUtils.removeFileIfExists(oldPath);
        }

        if (existingConsultant.achievement_doc_two) {
            const oldPath = path.join(__dirname, `../../../${existingConsultant.achievement_doc_two}`);
            FileUtils.removeFileIfExists(oldPath);
        }

        const result = await Consultant.findByIdAndDelete(consultantId);
        if (!result) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        return { status: true, message: 'Consultant deleted successfully', result };
    },

    async toggleConsultantStatus({ filters }) {
        const { consultantId } = filters;
        ConsultantValidator.requireConsultantId(consultantId);

        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        existingConsultant.status = !existingConsultant.status;
        const result = await existingConsultant.save();
        const stateMessage = existingConsultant.status ? 'Consultant has been activated.' : 'Consultant has been blocked.';

        return { status: true, message: stateMessage, result };
    },

    async toggleConsultantAvailability({ payload }) {
        const { consultantId, type } = payload;
        // const ongoing = ongoing_consultation_request_data[consultantId];
        // if (ongoing) return res.status(404).json({ status: false, message: 'You’re in an active consultation. Status update to online is not allowed.' });

        const consultant = await Consultant.findById(consultantId).select('-password');
        if (!consultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        if (type.toLowerCase() === 'all') {
            consultant.chat_status = 'online';
            consultant.voice_call_status = 'online';
            consultant.video_call_status = 'online';
            consultant.live_streaming_status = 'online';
            await consultant.save();
            return { status: true, message: 'All status updated to online.' };
        }

        if (type.toLowerCase() === 'all-off') {
            consultant.chat_status = 'offline';
            consultant.voice_call_status = 'offline';
            consultant.video_call_status = 'offline';
            consultant.live_streaming_status = 'offline';
            await consultant.save();
            return { status: true, message: 'All statuses updated to offline.' };
        }

        if (type.toLowerCase() === 'chat') {
            consultant.chat_status = consultant.chat_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Chat status updated successfully.' };
        }

        if (type.toLowerCase() === 'voice-call') {
            consultant.voice_call_status = consultant.voice_call_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Voice call status updated successfully.' };
        }

        if (type.toLowerCase() === 'video-call') {
            consultant.video_call_status = consultant.video_call_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Video call status updated successfully.' };
        }

        if (type.toLowerCase() === 'live-streaming') {
            consultant.live_streaming_status = consultant.live_streaming_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Video call status updated successfully.' };
        }
    },

    async getConsultantEnquiry({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            Consultant.find({ is_enquiry: true }).populate('skill').populate('language').populate('remedies').populate('expertise'),
            filters
        );
        const { result } = pageData;
        return { status: true, message: 'Consultant fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Consultant
    async getConsultantOverview({ requestUser }) {
        const consultantId = new mongoose.Types.ObjectId(requestUser._id);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const last7 = new Date();
        last7.setDate(today.getDate() - 7);
        const last30 = new Date();
        last30.setDate(today.getDate() - 30);
        const [dashboard] = await ConsultationHistory.aggregate([
            { $match: { consultantId } },
            {
                $facet: {
                    earnings: [
                        {
                            $group: {
                                _id: null,
                                todayEarning: { $sum: { $cond: [{ $gte: ['$createdAt', today] }, '$consultant_share', 0] } },
                                last7daysEarning: { $sum: { $cond: [{ $gte: ['$createdAt', last7] }, '$consultant_share', 0] } }
                            }
                        }
                    ],
                    todayOrders: [
                        { $match: { createdAt: { $gte: today } } },
                        { $group: { _id: '$customerId', orders: { $sum: 1 } } },
                        { $group: { _id: null, totalOrders: { $sum: '$orders' }, uniqueCustomers: { $sum: 1 } } }
                    ],
                    last7DaysChart: [
                        { $match: { createdAt: { $gte: last7 } } },
                        {
                            $group: {
                                _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
                                amount: { $sum: '$consultant_share' }
                            }
                        },
                        { $sort: { _id: 1 } }
                    ],
                    durationStats: [
                        { $match: { createdAt: { $gte: last30 } } },
                        { $group: { _id: null, totalDuration: { $sum: '$duration' }, avgDuration: { $avg: '$duration' } } },
                        { $project: { totalDuration: 1, avgDuration: { $round: ['$avgDuration', 2] } } }
                    ],
                    clientStats: [
                        { $match: { createdAt: { $gte: last30 } } },
                        { $group: { _id: '$customerId', sessions: { $sum: 1 } } },
                        { $group: { _id: null, totalClients: { $sum: 1 }, returningClients: { $sum: { $cond: [{ $gt: ['$sessions', 1] }, 1, 0] } } } },
                        {
                            $addFields: {
                                returnRatio: {
                                    $round: [
                                        {
                                            $cond: [{ $gt: ['$totalClients', 0] }, { $multiply: [{ $divide: ['$returningClients', '$totalClients'] }, 100] }, 0]
                                        },
                                        2
                                    ]
                                }
                            }
                        }
                    ]
                }
            },
            {
                $project: {
                    today_earning: { $ifNull: [{ $arrayElemAt: ['$earnings.todayEarning', 0] }, 0] },
                    last7days_earning: { $ifNull: [{ $arrayElemAt: ['$earnings.last7daysEarning', 0] }, 0] },
                    today_orders: { $ifNull: [{ $arrayElemAt: ['$todayOrders.totalOrders', 0] }, 0] },
                    today_customers: { $ifNull: [{ $arrayElemAt: ['$todayOrders.uniqueCustomers', 0] }, 0] },
                    last7days_chart: '$last7DaysChart',
                    total_duration_30d: { $ifNull: [{ $arrayElemAt: ['$durationStats.totalDuration', 0] }, 0] },
                    avg_duration_30d: { $ifNull: [{ $arrayElemAt: ['$durationStats.avgDuration', 0] }, 0] },
                    total_clients_30d: { $ifNull: [{ $arrayElemAt: ['$clientStats.totalClients', 0] }, 0] },
                    returning_clients: { $ifNull: [{ $arrayElemAt: ['$clientStats.returningClients', 0] }, 0] },
                    return_ratio: { $ifNull: [{ $arrayElemAt: ['$clientStats.returnRatio', 0] }, 0] }
                }
            }
        ]);
        return { status: false, message: 'Dashboard data fetched successfully', result: dashboard || {} };
    },

    async getConsultantProfile({ requestUser }) {
        const id = requestUser._id; // Get the ID from the token (added by middleware)

        const result = await Consultant.findById(id).select('-password');
        if (!result) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        return { status: true, message: 'Consultant details fetched successfully', result };
    },

    async updateConsultantProfile({ requestUser, uploadedFiles, payload }) {
        const consultantId = requestUser._id;
        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/consultant/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        const newImagePath = getFilePath('image');
        if (newImagePath) {
            // delete old image if exists
            if (existingConsultant.image && existingConsultant.image !== newImagePath) {
                const oldImagePath = path.join(__dirname, `../../../${existingConsultant.image}`);
                FileUtils.removeFileIfExists(oldImagePath);
            }
            existingConsultant.image = newImagePath;
        }

        const newIdProofPath = getFilePath('id_proof');
        if (newIdProofPath) {
            if (existingConsultant.id_proof) {
                const oldProofPath = path.join(__dirname, `../../../${existingConsultant.id_proof}`);
                FileUtils.removeFileIfExists(oldProofPath);
            }
            existingConsultant.id_proof = newIdProofPath;
        }

        for (let key in payload) {
            if (key === 'first_login_source') continue;
            if (payload[key] !== undefined) {
                // if (req.body[key] !== undefined && req.body[key] !== "") {
                if (key === 'email') existingConsultant.email = payload.email.toLowerCase();
                if (key === 'name') {
                    existingConsultant.name = payload.name.toLowerCase();
                    existingConsultant.slug = CommonUtils.createSlug(payload.name);
                }
                if (key === 'display_name') existingConsultant.display_name = payload.display_name;
                if (key === 'date_of_birth') existingConsultant.date_of_birth = moment.utc(payload.date_of_birth, 'YYYY-MM-DDTHH:mm');
                else if (key === 'wallet_currency') {
                    const requestedCurrency = CommonUtils.normalizeCurrency(payload.wallet_currency);
                    ConsultantValidator.requireRequestedCurrency(requestedCurrency);
                    if (existingConsultant.wallet_currency && requestedCurrency !== existingConsultant.wallet_currency) {
                        const hasWalletEntry = await ConsultantWallet.exists({ consultantId: existingConsultant._id });
                        if (hasWalletEntry) throw ApiResponseUtils.createApiError('Wallet currency cannot be changed after wallet entries are created.', 400);
                        existingConsultant.wallet_currency = requestedCurrency;
                    }
                    if (!existingConsultant.wallet_currency) existingConsultant.wallet_currency = requestedCurrency;
                    continue;
                } else existingConsultant[key] = payload[key];
            }
        }

        const result = await existingConsultant.save();
        return { status: true, message: 'Consultant updated successfully', result };
    },

    async updateFCMToken({ requestUser, payload }) {
        const consultantId = requestUser._id;
        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        const { type, token } = payload;

        if (type === 'Web') {
            existingConsultant.web_fcm_token = token;
        } else {
            existingConsultant.app_fcm_token = token;
        }

        const result = await existingConsultant.save();
        return { status: true, message: 'FCM Token Updated successfully.', result };
    },

    async toggleMyAvailability({ requestUser, payload }) {
        const consultantId = requestUser._id;
        const { type } = payload;
        const ongoing = ConsultationSocket.ongoing_consultation_request_data[consultantId];
        if (ongoing) throw ApiResponseUtils.createApiError('You’re in an active consultation. Status update to online is not allowed.', 404);

        const consultant = await Consultant.findById(consultantId).select('-password');
        if (!consultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        if (type.toLowerCase() === 'all') {
            consultant.chat_status = 'online';
            consultant.voice_call_status = 'online';
            consultant.video_call_status = 'online';
            consultant.live_streaming_status = 'online';
            await consultant.save();
            return { status: true, message: 'All status updated to online.' };
        }

        if (type.toLowerCase() === 'all-off') {
            consultant.chat_status = 'offline';
            consultant.voice_call_status = 'offline';
            consultant.video_call_status = 'offline';
            consultant.live_streaming_status = 'offline';
            await consultant.save();
            return { status: true, message: 'All statuses updated to offline.' };
        }

        if (type.toLowerCase() === 'chat') {
            consultant.chat_status = consultant.chat_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Chat status updated successfully.' };
        }

        if (type.toLowerCase() === 'voice-call') {
            consultant.voice_call_status = consultant.voice_call_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Voice call status updated successfully.' };
        }

        if (type.toLowerCase() === 'video-call') {
            consultant.video_call_status = consultant.video_call_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Video call status updated successfully.' };
        }

        if (type.toLowerCase() === 'live-streaming') {
            consultant.live_streaming_status = consultant.live_streaming_status === 'online' ? 'offline' : 'online';
            await consultant.save();
            return { status: true, message: 'Video call status updated successfully.' };
        }
    },

    async setConsultantAvailabilityOffline({ filters }) {
        console.log('mark-offline-consultant-status API run!!!', { ...filters });
        const { consultantId } = filters;
        ConsultantValidator.requireConsultantId(consultantId);

        const existingConsultant = await Consultant.findById(consultantId);
        if (!existingConsultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        existingConsultant.chat_status = 'offline';
        existingConsultant.voice_call_status = 'offline';
        existingConsultant.video_call_status = 'offline';
        existingConsultant.live_streaming_status = 'offline';
        await existingConsultant.save();
        return { status: true, message: 'All statuses updated to offline.' };
    }
};

export default ConsultantService;
