import AgoraAccessToken from 'agora-access-token';
import moment from 'moment';
import mongoose from 'mongoose';

import { PROJECT_NAME, AGORA_APP_ID, AGORA_APP_CERTIFICATE, PROJECT_LOGO } from '../../../config/env.config.js';

import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { Customer, Consultant, ConsultationHistory, WelcomeMessage } from '../../../shared/models/index.js';

import FirebaseChatService from '../../../infrastructure/firebase/firebase-chat.service.js';
import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';

import ConsultationValidator from '../validators/consultation.validator.js';

import ExchangeRateCache from '../../../infrastructure/cache/exchange-rate.cache.js';

import SocketEventPublisher from '../../../infrastructure/socket/socket-event.publisher.js';
import ConsultationSocket from '../socket/consultation.socket.js';

const { RtcTokenBuilder, RtcRole } = AgoraAccessToken;

function getSessionPriceByCurrency({ sessionCurrency, inrPrice, usdPrice }) {
    if (sessionCurrency === 'USD') return Number(usdPrice);
    return Number(inrPrice);
}

async function validateExchangeRateAvailability({ sessionCurrency, consultantCurrency }) {
    const rates = await ExchangeRateCache.getCachedExchangeRates() || {};

    if (sessionCurrency === 'USD' && !Number(rates.usd_to_inr))
        return { status: false, message: 'Exchange rate USD to INR is unavailable. Please try again shortly.' };
    if (sessionCurrency === 'INR' && consultantCurrency === 'USD' && !Number(rates.inr_to_usd))
        return { status: false, message: 'Exchange rate INR to USD is unavailable. Please try again shortly.' };

    return { status: true };
}

const ConsultationService = {

    //! Public
    async sendSocketNotification({ payload }) {
        const { userId, message } = payload;
        console.log('Inside send socket notification!!!');
        const notificationSent = SocketEventPublisher.sendSocketNotification(userId, message);

        if (notificationSent) return { status: true, message: 'Socket notification sent successfully.' };
        else return { status: false, message: 'Notification not sent: user is disconnected.' };
    },

    async sendFirebaseNotification({ payload }) {
        const { user_token, message } = payload;

        const notificationSent = await FirebaseNotificationService.sendPushNotification(user_token, message);
        if (notificationSent) return { status: true, message: 'Firebase notification sent successfully.' };
        else throw ApiResponseUtils.createApiError('Failed to sent firebase notification.', 500);
    },

    //! Customer
    async initiateConsultationRequest({ payload, socketServer }) {
        const { customerId, consultantId, requested_data, consultation_type } = payload; //* consultation_type => chat | voice-call | video-call

        const required_field = ['customerId', 'consultantId'];
        const missing_field = required_field.filter((field) => !payload[field]);
        ConsultationValidator.validateInitiateConsultationRequestRequiredFields(missing_field);

        const allowedTypes = ['chat', 'voice-call', 'video-call']; //* Allowed consultation types
        ConsultationValidator.validateInitiateConsultationRequestAllowedTypes(allowedTypes, consultation_type);

        // const ongoing = getActiveOngoingConsultationRequest(customerId);
        if (ConsultationSocket.getActiveOngoingConsultationRequest(customerId))
            throw ApiResponseUtils.createApiError('You already have an ongoing consultation. Please complete it before starting a new one.', 404);
        if (ConsultationSocket.getActivePendingConsultationRequest(customerId))
            throw ApiResponseUtils.createApiError('You already have a pending consultation request.', 409);
        if (ConsultationSocket.getActivePendingConsultationRequest(consultantId))
            throw ApiResponseUtils.createApiError('Consultant already has a pending consultation request.', 409);

        const [customer, consultant, welcome_message] = await Promise.all([
            Customer.findById(customerId),
            Consultant.findById(consultantId),
            WelcomeMessage.findOne({ consultantId, status: true })
        ]);
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found.', 404);
        if (!customer.name) {
            customer.name = 'anonymous';
            await customer.save();
        }
        if (!consultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);

        const sessionCurrency = CommonUtils.normalizeCurrency(customer.wallet_currency || 'INR');
        const consultantCurrency = CommonUtils.normalizeCurrency(consultant.wallet_currency || 'INR');
        if (!sessionCurrency) throw ApiResponseUtils.createApiError('Customer wallet currency is invalid. Please contact support.', 400);
        if (!consultantCurrency) throw ApiResponseUtils.createApiError('Consultant wallet currency is invalid. Please contact support.', 400);

        const exchangeRateValidation = await validateExchangeRateAvailability({ sessionCurrency, consultantCurrency });
        if (!exchangeRateValidation.status) throw ApiResponseUtils.createApiError(exchangeRateValidation.message, 503);

        // Todo: Consultation type mapping
        const typeMapping = {
            chat: {
                price: getSessionPriceByCurrency({ sessionCurrency, inrPrice: consultant.chat_price, usdPrice: consultant.chat_price_usd }),
                status_key: 'chat_status',
                consultation_type: 'chat',
                notify_type: 'consultation-request',
                title: `Chat request from ${customer.name.toLowerCase()} !!!`,

                consultant_message: `Chat request from ${customer.name.toLowerCase()} !!!`,
                customer_message: `Chat request sent to ${consultant.name.toLowerCase()} !!!`
            },
            'voice-call': {
                price: getSessionPriceByCurrency({ sessionCurrency, inrPrice: consultant.voice_call_price, usdPrice: consultant.voice_call_price_usd }),
                status_key: 'voice_call_status',
                consultation_type: 'voice-call',
                notify_type: 'consultation-request',
                title: `Voice call request from ${customer.name.toLowerCase()} !!!`,

                consultant_message: `Voice call request from ${customer.name.toLowerCase()} !!!`,
                customer_message: `Voice call request sent to ${consultant.name.toLowerCase()} !!!`
            },
            'video-call': {
                price: getSessionPriceByCurrency({ sessionCurrency, inrPrice: consultant.video_call_price, usdPrice: consultant.video_call_price_usd }),
                status_key: 'video_call_status',
                consultation_type: 'video-call',
                notify_type: 'consultation-request',
                title: `Video call request from ${customer.name.toLowerCase()} !!!`,

                consultant_message: `Video call request from ${customer.name.toLowerCase()} !!!`,
                customer_message: `Video call request sent to ${consultant.name.toLowerCase()} !!!`
            }
        };

        const selectedType = typeMapping[consultation_type];
        if (!selectedType) throw ApiResponseUtils.createApiError('Invalid consultation type.', 400);
        if (!Number.isFinite(selectedType.price) || selectedType.price <= 0)
            throw ApiResponseUtils.createApiError(`Consultant ${consultation_type} price is not configured for ${sessionCurrency}.`, 400); //* Price not configured for the currency

        const requiredAmount = selectedType.price * 5;
        if (customer.wallet_balance < requiredAmount) {
            const rechargeNeeded = requiredAmount - customer.wallet_balance;
            throw ApiResponseUtils.createApiError(
                `Insufficient balance. Please recharge ${sessionCurrency} ${Number(rechargeNeeded.toFixed(2))} to continue.`,
                400
            );
        }

        if (consultant[selectedType.status_key] !== 'online') return { status: false, message: `Our consultant is not online.` }; //* Consultant availability check

        const totalConsultationHistory = await ConsultationHistory.countDocuments();
        const invoiceId = `${PROJECT_NAME}${100000 + totalConsultationHistory + 1}`;
        const newConsultationHistory = await new ConsultationHistory({
            consultation_type: selectedType.consultation_type,
            customerId,
            consultantId,
            invoiceId,
            requested_data,
            per_min_price: selectedType.price,
            session_currency: sessionCurrency,
            consultant_currency: consultantCurrency
        });
        await newConsultationHistory.save();

        //* Firebase Chat
        if (consultation_type === 'chat') {
            await FirebaseChatService.addInitialChatMessages({
                customerId,
                consultantId,
                roomId: newConsultationHistory._id,
                customerDetail: { name: customer.name, image: customer.image },
                consultantDetail: { name: consultant.name, image: consultant.image },
                requested_data,
                welcome_message
            });
        }

        const message = {
            title: selectedType.title,
            image: customer.image,
            data: {
                consultant_message: selectedType.consultant_message,
                customer_message: selectedType.customer_message,
                type: 'consultation-request',
                consultation_type: selectedType.consultation_type,
                roomId: newConsultationHistory._id,
                invoiceId,
                customerId,
                customer_name: customer.name,
                customer_image: customer.image || PROJECT_LOGO,
                consultantId,
                consultant_name: consultant.name,
                consultant_image: consultant.image || PROJECT_LOGO,
                per_min_price: selectedType.price,
                max_duration: Math.trunc(customer.wallet_balance / selectedType.price) * 60
            }
        };

        const customer_web_token = customer.web_fcm_token;
        const customer_app_token = customer.app_fcm_token;
        const consultant_web_token = consultant.web_fcm_token;
        const consultant_app_token = consultant.app_fcm_token;
        const result = await ConsultationSocket.pendingConsultationRequest(
            socketServer,
            { customerId, customer_web_token, customer_app_token, consultantId, consultant_web_token, consultant_app_token },
            message?.data
        );

        if (result?.status === 'blocked') {
            await ConsultationHistory.findByIdAndUpdate(newConsultationHistory._id, { status: 'Cancelled', end_time: new Date() });
            throw ApiResponseUtils.createApiError(result.message, 409);
        }

        if (result?.status === 'delivered' || result?.status === 'queued') {
            if (consultant.chat_status === 'online') consultant.chat_status = 'busy';
            if (consultant.voice_call_status === 'online') consultant.voice_call_status = 'busy';
            if (consultant.video_call_status === 'online') consultant.video_call_status = 'busy';
            if (consultant.live_streaming_status === 'online') consultant.live_streaming_status = 'busy';

            await consultant.save();

            return { status: true, message: selectedType.customer_message, result: message };
        }

        await ConsultationHistory.findByIdAndUpdate(newConsultationHistory._id, { status: 'Cancelled', end_time: new Date() });
        throw ApiResponseUtils.createApiError(result?.message || `Unable to send ${consultation_type} request. Please try again.`, 503);
    },

    async checkOngoingConsultation({ requestUser, payload }) {
        const { _id, role } = requestUser;
        const { roomId, userId } = payload;

        const room_available = ConsultationSocket.consultation_rooms[roomId];
        const ongoing = ConsultationSocket.getActiveOngoingConsultationRequest(_id);
        if (ongoing && String(ongoing.message.data.roomId) !== String(roomId))
            throw ApiResponseUtils.createApiError('You have a different ongoing consultation. Please reconnect to refresh your session.', 409);

        if (!room_available || !ongoing) {
            ConsultationSocket.clearOngoingConsultation(_id, roomId);
            return { status: true, message: 'Consultation already closed!.', room_found: false };
        }
        return { status: true, message: 'You already have an ongoing consultation.', room_found: true };
    },

    async generateAgoraToken({ filters }) {
        let { channel_name, uid } = filters;
        ConsultationValidator.requireChannelName(channel_name);

        // const numericUid = parseInt(uid.slice(-6), 16); //* Convert to number (safe 32bit int)
        const numericUid = CommonUtils.stringToNumericId(uid);
        // const numericUid = 0;

        const role = RtcRole.PUBLISHER;
        const expireTime = 3600;
        const currentTime = Math.floor(Date.now() / 1000);
        const privilegeExpireTime = currentTime + expireTime;

        const token = RtcTokenBuilder.buildTokenWithUid(AGORA_APP_ID, AGORA_APP_CERTIFICATE, channel_name, numericUid, role, privilegeExpireTime);

        return { status: true, message: 'Token generated successfully.', result: { token, uid, numeric_uid: numericUid } };
    },

    async getCustomerConsultationHistory({ requestUser, filters }) {
        const customerId = requestUser._id;
        const { type } = filters;
        let query = { customerId };
        if (type) query.consultation_type = type;
        const pageData = await ListPaginationUtils.paginateQuery(
            ConsultationHistory.find(query).populate('customerId', 'name').populate('consultantId', 'name tagline experience image').sort({ createdAt: -1 }),
            filters,
            { createdAt: -1, _id: -1 }
        );
        const { result } = pageData;
        if (!result) throw ApiResponseUtils.createApiError('No Consultation history found for this customer', 404);
        return { status: true, message: `${type} history feteched successfully.`, ...pageData };
    },

    async getCustomerConsultationHistoryDetail({ filters }) {
        const { consultationId } = filters;
        if (!consultationId) throw ApiResponseUtils.createApiError('consultationId is required', 404);
        const result = await ConsultationHistory.findById(id).populate('customerId', 'name').populate('consultationId', 'name');
        if (!result) throw ApiResponseUtils.createApiError('No consultation history found for this data', 404);
        return { status: true, message: 'Consultation history feteched successfully.', result };
    },

    async getCustomerConsultants({ requestUser, filters }) {
        const customerId = requestUser._id;
        const pageData = await ListPaginationUtils.paginateAggregate(
            ConsultationHistory,
            [
                { $match: { customerId: mongoose.Types.ObjectId(customerId) } },
                { $sort: { start_time: -1 } },
                {
                    $group: {
                        _id: '$consultantId',
                        customerId: { $first: '$customerId' },
                        consultation_type: { $first: '$consultation_type' },
                        consultationId: { $first: '$_id' },
                        roomId: { $first: '$_id' },
                        invoiceId: { $first: '$invoiceId' },
                        requested_data: { $first: '$requested_data' },
                        start_time: { $first: '$start_time' },
                        session_currency: { $first: '$session_currency' },
                        total_price: { $first: '$total_price' },
                        final_total_price: { $sum: '$total_price' },
                        consultation_count: { $sum: 1 }
                    }
                },
                { $lookup: { from: 'consultants', localField: '_id', foreignField: '_id', as: 'consultantDetail' } },
                { $unwind: '$consultantDetail' },
                { $lookup: { from: 'ratings', localField: 'roomId', foreignField: 'roomId', as: 'ratingDetail' } },
                {
                    $project: {
                        _id: 0,
                        consultantId: '$_id',
                        name: { $ifNull: ['$consultantDetail.name', '...'] },
                        image: { $ifNull: ['$consultantDetail.image', '...'] },
                        tagline: { $ifNull: ['$consultantDetail.tagline', '...'] },
                        experience: { $ifNull: ['$consultantDetail.experience', '...'] },
                        member_since: { $ifNull: ['$consultantDetail.createdAt', '...'] },
                        roomId: 1,
                        invoiceId: 1,
                        consultation_type: 1,
                        start_time: 1,
                        session_currency: { $ifNull: ['$session_currency', 'INR'] },
                        currency: { $ifNull: ['$session_currency', 'INR'] },
                        total_price: 1,
                        final_total_price: 1,
                        consultation_count: 1,
                        description: '$requested_data.description',
                        rating: { $ifNull: [{ $arrayElemAt: ['$ratingDetail.rating', 0] }, '5'] },
                        review: { $ifNull: [{ $arrayElemAt: ['$ratingDetail.review', 0] }, '...'] }
                    }
                },
                { $sort: { start_time: -1 } }
            ],
            filters,
            { start_time: -1, consultantId: -1 }
        );
        const { result } = pageData;
        return { status: true, message: 'Consultants fetched successfully', ...pageData };
    },

    //! Consultant
    async acceptRejectConsultationRequest({ socketServer, payload }) {
        const io = socketServer;
        const { roomId, consultation_type, action } = payload;

        console.log('Accept/Reject consultation request api hit!!!');
        ConsultationValidator.validateAcceptRejectConsultationRequestRoomId(roomId, action);

        const room = ConsultationSocket.consultation_rooms[roomId];
        if (!room) throw ApiResponseUtils.createApiError('Room not found !!!', 404);

        console.log(`User found with ${action} action!!!`);

        if (action === 'accept') await ConsultationSocket.acceptConsultationRequest(io, roomId, consultation_type);
        if (action === 'reject') await ConsultationSocket.rejectConsultationRequest(io, roomId);
        return { status: true };
    },

    async getConsultantConsultationHistory({ requestUser, filters }) {
        const consultantId = requestUser._id;
        const { type } = filters;
        let query = { consultantId };
        if (type) query.consultation_type = type;
        const pageData = await ListPaginationUtils.paginateQuery(
            ConsultationHistory.find(query)
                .populate('customerId', 'name gender place_of_birth image')
                .populate('consultantId', 'name image')
                .sort({ createdAt: -1 }),
            filters,
            { createdAt: -1, _id: -1 }
        );
        const { result } = pageData;
        if (!result) throw ApiResponseUtils.createApiError('No Consultation history found for this astrologer.', 404);
        return { status: true, message: `${type} history feteched successfully.`, ...pageData };
    },

    async getConsultantConsultationHistoryDetail({ filters }) {
        const { consultationId } = filters;
        if (!consultationId) throw ApiResponseUtils.createApiError('consultationId is required.', 404);
        const result = await ConsultationHistory.findById(id).populate('customerId', 'name').populate('consultationId', 'name');
        if (!result) throw ApiResponseUtils.createApiError('No consultation history found for this data.', 404);
        return { status: true, message: 'Consultation history feteched successfully.', result };
    },

    async getCustomersByConsultant({ requestUser, filters }) {
        const consultantId = requestUser._id;
        const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(filters.limit, 10) || 20));
        const search = String(filters.q || '').trim();
        const consultationType = ['chat', 'voice-call', 'video-call'].includes(filters.consultation_type) ? filters.consultation_type : '';
        const consultationCount = String(filters.consultation_count || '');
        const paginated = ['page', 'limit', 'q', 'consultation_type', 'consultation_count'].some((key) => filters[key] !== undefined);
        const match = { consultantId: mongoose.Types.ObjectId(consultantId) };
        if (consultationType) match.consultation_type = consultationType;
        const pipeline = [
            { $match: match },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: '$customerId',
                    consultantId: { $first: '$consultantId' },
                    consultation_type: { $first: '$consultation_type' },
                    consultationId: { $first: '$_id' },
                    roomId: { $first: '$_id' },
                    invoiceId: { $first: '$invoiceId' },
                    requested_data: { $first: '$requested_data' },
                    start_time: { $first: '$start_time' },
                    consultant_share: { $first: '$consultant_share' },
                    total_consultant_share: { $sum: '$consultant_share' },
                    final_total_price: { $sum: '$total_price' },
                    consultation_count: { $sum: 1 }
                }
            },
            { $lookup: { from: 'customers', localField: '_id', foreignField: '_id', as: 'customerDetail' } },
            { $unwind: '$customerDetail' }
        ];
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = { $regex: escapedSearch, $options: 'i' };
            pipeline.push({
                $match: {
                    $or: [
                        { 'customerDetail.name': regex },
                        { 'customerDetail.email': regex },
                        { 'customerDetail.phone_number': regex },
                        { 'customerDetail.dial_code': regex }
                    ]
                }
            });
        }
        if (consultationCount === '1') pipeline.push({ $match: { consultation_count: 1 } });
        if (consultationCount === '2') pipeline.push({ $match: { consultation_count: 2 } });
        if (consultationCount === '3+') pipeline.push({ $match: { consultation_count: { $gte: 3 } } });
        pipeline.push(
            { $lookup: { from: 'ratings', localField: 'roomId', foreignField: 'roomId', as: 'ratingDetail' } },
            {
                $project: {
                    _id: 0,
                    customerId: '$_id',
                    name: { $ifNull: ['$customerDetail.name', null] },
                    image: { $ifNull: ['$customerDetail.image', null] },
                    gender: { $ifNull: ['$customerDetail.gender', null] },
                    location: { $ifNull: ['$customerDetail.place_of_birth', null] },
                    member_since: { $ifNull: ['$customerDetail.createdAt', null] },
                    roomId: 1,
                    invoiceId: 1,
                    consultation_type: 1,
                    start_time: 1,
                    consultant_share: 1,
                    total_consultant_share: 1,
                    final_total_price: 1,
                    consultation_count: 1,
                    description: '$requested_data.description',
                    rating: { $ifNull: [{ $arrayElemAt: ['$ratingDetail.rating', 0] }, '5'] },
                    review: { $ifNull: [{ $arrayElemAt: ['$ratingDetail.review', 0] }, null] }
                }
            },
            { $sort: { start_time: -1, customerId: -1 } }
        );

        if (!paginated) {
            const result = await ConsultationHistory.aggregate(pipeline);
            return { status: true, message: 'Customer fetched successfully', result };
        }

        const [pageResult] = await ConsultationHistory.aggregate([
            ...pipeline,
            { $facet: { result: [{ $skip: (page - 1) * limit }, { $limit: limit }], total: [{ $count: 'count' }] } }
        ]);
        const total = pageResult?.total?.[0]?.count || 0;
        return {
            status: true,
            message: 'Customer fetched successfully',
            result: pageResult?.result || [],
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    },

    //! Customer & Consultant
    async currentConsultationRequest({ requestUser, filters }) {
        const { _id, role } = requestUser;
        const { roomId: historyId } = filters;

        const result = await ConsultationHistory.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(historyId) } },

            { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
            { $unwind: '$customer' },

            { $lookup: { from: 'consultants', localField: 'consultantId', foreignField: '_id', as: 'consultant' } },
            { $unwind: '$consultant' },

            {
                $project: {
                    requested_data: 1,
                    consultation_type: 1,
                    per_min_price: 1,
                    session_currency: 1,
                    name: { $cond: [{ $eq: [role, 'Customer'] }, '$consultant.name', '$customer.name'] },
                    image: { $cond: [{ $eq: [role, 'Customer'] }, '$consultant.image', '$customer.image'] }
                }
            }
        ]);

        if (!result || result.length === 0) throw ApiResponseUtils.createApiError('Consultation not found.', 404);
        return { status: true, message: 'Current request data fetched successfully.', result: result[0] };
    },

    async storeConsultationFile({ uploadedFiles: uploadedFilesInput }) {
        // Todo: Handle file uploads
        const getFilePaths = (field) => {
            // Multer `.any()` returns an array, while field-based upload
            // middleware returns an object keyed by field name. Support
            // both shapes and return every matching file.
            const uploadedFiles = Array.isArray(uploadedFilesInput)
                ? uploadedFilesInput.filter((file) => file.fieldname === field)
                : uploadedFilesInput?.[field] || [];

            return uploadedFiles.filter((file) => file?.filename).map((file) => `uploads/consultation/${file.filename}`); //* Only get relative paths from the `uploads` folder forward
        };
        const results = getFilePaths('image');
        const result = results[0] || '';

        return { status: true, message: 'Consultation file uploaded successfully', result, results };
    },

    //! Admin
    async getConsultationHistory({ filters }) {
        const { customerId, consultantId, consultation_type, status, start_date, end_date, all_time } = filters;
        const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(filters.limit, 10) || 10));
        const isPaginated = filters.page !== undefined || filters.limit !== undefined;

        let matchQuery = {};
        // date parsing
        const start = start_date ? moment(start_date).toDate() : null;
        const end = end_date ? moment(end_date).toDate() : null;

        //* Validating: end must be >= start
        ConsultationValidator.validateGetConsultationHistoryStart(start, end, start_date, end_date);

        // if (start_date || end_date) {
        //     matchQuery.start_time = {};
        //     if (start) matchQuery.start_time.$gte = start;
        //     if (end) matchQuery.start_time.$lte = end;
        // }
        if (start_date || end_date) {
            matchQuery.createdAt = {};
            if (start) matchQuery.createdAt.$gte = start;
            if (end) matchQuery.createdAt.$lte = end;
        } else if (!all_time && !isPaginated) {
            matchQuery.createdAt = { $gte: moment().startOf('month').toDate(), $lte: moment().endOf('month').toDate() };
        } else if (all_time) {

            //* all time → We don't add any filter on start_time
        } else {
            matchQuery.start_time = { $gte: moment().startOf('month').toDate(), $lte: moment().endOf('month').toDate() };
        }

        if (customerId) matchQuery.customerId = mongoose.Types.ObjectId(customerId);
        if (consultantId) matchQuery.consultantId = mongoose.Types.ObjectId(consultantId);
        if (consultation_type) matchQuery.consultation_type = consultation_type;
        // if (status) matchQuery.status = status;

        const pageData = await AdminListPaginationUtils.paginateAdminAggregate(
            ConsultationHistory,
            [
                { $match: matchQuery },
                { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
                { $unwind: { path: '$customer', preserveNullAndEmptyArrays: true } },
                { $lookup: { from: 'consultants', localField: 'consultantId', foreignField: '_id', as: 'consultant' } },
                { $unwind: { path: '$consultant', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        invoiceId: 1,
                        consultation_type: 1,
                        status: 1,
                        start_time: 1,
                        end_time: 1,
                        duration: { $ifNull: ['$duration', 0] },
                        per_min_price: { $ifNull: ['$per_min_price', 0] },
                        total_price: { $ifNull: ['$total_price', 0] },
                        admin_share: { $ifNull: ['$admin_share', 0] },
                        consultant_share: { $ifNull: ['$consultant_share', 0] },
                        admin_currency: { $ifNull: ['$admin_currency', 'INR'] },
                        session_currency: { $ifNull: ['$session_currency', 'INR'] },
                        consultant_currency: { $ifNull: ['$consultant_currency', 'INR'] },
                        consultant_conversion_applied: { $ifNull: ['$consultant_conversion_applied', false] },
                        consultant_conversion_pair: { $ifNull: ['$consultant_conversion_pair', null] },
                        consultant_conversion_rate: { $ifNull: ['$consultant_conversion_rate', null] },
                        admin_conversion_applied: { $ifNull: ['$admin_conversion_applied', false] },
                        admin_conversion_pair: { $ifNull: ['$admin_conversion_pair', null] },
                        admin_conversion_rate: { $ifNull: ['$admin_conversion_rate', null] },
                        customer: {
                            _id: '$customer._id',
                            name: '$customer.name',
                            phone_number: '$customer.phone_number',
                            email: '$customer.email',
                            wallet_balance: { $ifNull: ['$customer.wallet_balance', 0] },
                            wallet_currency: { $ifNull: ['$customer.wallet_currency', 'INR'] },
                            image: '$customer.image'
                        },
                        consultant: {
                            _id: '$consultant._id',
                            name: '$consultant.name',
                            phone_number: '$consultant.phone_number',
                            email: '$consultant.email',
                            wallet_balance: { $ifNull: ['$consultant.wallet_balance', 0] },
                            wallet_currency: { $ifNull: ['$consultant.wallet_currency', 'INR'] },
                            image: '$consultant.image'
                        },
                        closed_by: 1,
                        createdAt: 1,
                        updatedAt: 1
                    }
                },
                { $sort: { createdAt: -1, _id: -1 } }
            ],
            filters,
            [
                'invoiceId',
                'status',
                'consultation_type',
                'customer.name',
                'customer.email',
                'customer.phone_number',
                'consultant.name',
                'consultant.email',
                'consultant.phone_number'
            ]
        );
        const { result } = pageData;

        if (isPaginated) {
            const total = pageData.pagination.total_document;
            return {
                status: true,
                message: 'Instant counsultation report fetched successfully',
                result,
                pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
                date: { start_date, end_date, start, end, all_time: all_time || 'true' }
            };
        }

        return { status: true, message: 'Instant counsultation report fetched successfully', result, date: { start_date, end_date, start, end, all_time } };
    }
};

export default ConsultationService;
