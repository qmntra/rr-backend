import { PROJECT_LOGO, DEBUG_MODE } from '../../../config/env.config.js';

import CommonUtils from '../../../shared/utils/common.utils.js';

import { Customer, Consultant, CustomerWallet, ConsultantWallet, ConsultationHistory } from '../../../shared/models/index.js';

import FirebaseChatService from '../../../infrastructure/firebase/firebase-chat.service.js';
import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import Msg91WhatsAppService from '../../../infrastructure/messaging/msg91-whatsapp.service.js';
import BrevoEmailService from '../../../infrastructure/messaging/brevo-email.service.js';

import ExchangeRateCache from '../../../infrastructure/cache/exchange-rate.cache.js';
import PlatformSettingsCache from '../../../infrastructure/cache/platform-settings.cache.js';

import SocketEventPublisher from '../../../infrastructure/socket/socket-event.publisher.js';

const consultation_rooms = {};
const pending_consultation_request_data = {};
const ongoing_consultation_request_data = {};
const recent_invoice_data = {};
const isDebugMode = String(DEBUG_MODE).trim().toLowerCase() === 'true';

function logConsultationState(event, context = {}) {
    if (!isDebugMode) return;

    const rooms = Object.fromEntries(
        Object.entries(consultation_rooms).map(([id, room]) => [
            id,
            {
                roomId: room.roomId,
                customerId: room.customerId,
                consultantId: room.consultantId,
                consultation_type: room.consultation_type,
                users: room.users,
                total_time: room.total_time,
                timer_duration: room.timer_duration,
                start_timer_command: room.start_timer_command,
                timer_active: Boolean(room.timer_interval)
            }
        ])
    );
    const pending = Object.fromEntries(
        Object.entries(pending_consultation_request_data).map(([userId, request]) => [
            userId,
            {
                roomId: getPendingRoomId(request),
                counterpartId: request.counterpartId,
                time_left: request.time_left,
                timer_active: Boolean(request.timer_interval)
            }
        ])
    );
    const ongoing = Object.fromEntries(
        Object.entries(ongoing_consultation_request_data).map(([userId, request]) => [
            userId,
            {
                roomId: request.message?.data?.roomId,
                customerId: request.message?.data?.customerId,
                consultantId: request.message?.data?.consultantId,
                consultation_type: request.message?.data?.consultation_type
            }
        ])
    );

    console.log('[DEBUG_MODE][Consultation]', JSON.stringify({ event, ...context, rooms, pending, ongoing }, null, 2));
}

const getRoomUser = (room, userType) => ({ app_fcm_token: room?.[`${userType}_app_fcm_token`], web_fcm_token: room?.[`${userType}_web_fcm_token`] });

const getPendingRoomId = (pendingRequest) => String(pendingRequest?.roomId || pendingRequest?.message?.data?.roomId || '');

function createConsultationRoom(room_data) {
    const roomId = String(room_data?.roomId || '');
    if (!roomId) return null;
    if (consultation_rooms[roomId]) return consultation_rooms[roomId];

    const { platformSettings } = PlatformSettingsCache.getCachedPlatformSettings();
    const room = {
        roomId,
        users: [],
        max_duration: room_data.max_duration,
        timer_duration: room_data.max_duration,
        total_time: 0,
        start_timer_command: false,
        start_time: null,
        end_time: null,
        timer_interval: null,
        first_deduction: true,
        deducted_amount: [],
        per_min_price: room_data.per_min_price,
        platform_commission: platformSettings.instant_commission_percent || 10,
        profileId: room_data.profileId,
        invoiceId: room_data.invoiceId,
        consultation_type: room_data.consultation_type,
        customerId: room_data.customerId,
        customer_web_fcm_token: null,
        customer_app_fcm_token: null,
        consultantId: room_data.consultantId,
        consultant_web_fcm_token: null,
        consultant_app_fcm_token: null
    };
    consultation_rooms[roomId] = room;
    logConsultationState('createConsultationRoom', { roomId });
    return room;
}

function clearPendingRequestForRoom(userId, roomId) {
    const pendingRequest = pending_consultation_request_data[userId];
    if (!pendingRequest || getPendingRoomId(pendingRequest) !== String(roomId || '')) return false;

    clearInterval(pendingRequest.timer_interval);
    delete pending_consultation_request_data[userId];
    logConsultationState('clearPendingRequestForRoom', { userId, roomId });
    console.log(`Cleared pending consultation request for ${userId} and room ${roomId}`);
    return true;
}

function clearPendingRequestsForRoom({ customerId, consultantId, roomId }) {
    clearPendingRequestForRoom(customerId, roomId);
    clearPendingRequestForRoom(consultantId, roomId);
}

function getActivePendingConsultationRequest(userId) {
    const pendingRequest = pending_consultation_request_data[userId];
    if (!pendingRequest) return null;

    if (Number(pendingRequest.time_left) > 0 && getPendingRoomId(pendingRequest)) return pendingRequest;

    clearPendingRequestForRoom(userId, getPendingRoomId(pendingRequest));
    if (pendingRequest.counterpartId) clearPendingRequestForRoom(pendingRequest.counterpartId, getPendingRoomId(pendingRequest));
    return null;
}

function getActiveOngoingConsultationRequest(userId) {
    const ongoing = ongoing_consultation_request_data[userId];
    if (!ongoing) return null;

    const data = ongoing.message?.data;
    if (data?.roomId && consultation_rooms[data.roomId]) return ongoing;

    clearOngoingConsultation(userId, data?.roomId);
    if (data?.roomId) {
        clearOngoingConsultation(data.customerId, data.roomId);
        clearOngoingConsultation(data.consultantId, data.roomId);
    }
    return null;
}

function replayOngoingConsultation(socket, io, userId) {
    const ongoing = getActiveOngoingConsultationRequest(userId);
    if (!ongoing) return;

    const room = consultation_rooms[ongoing.message.data.roomId];
    socket.join(room.roomId);
    io.to(socket.id).emit('notification', { ...ongoing.message });
    io.to(socket.id).emit('update-consultation-timer', room.total_time || 0);
}

function registerConsultationEvents(socket, io) {
    const userId = socket.data?.userId || socket.handshake?.query?.userId;
    if (!userId) return;

    const pendingRequest = getActivePendingConsultationRequest(userId);
    if (pendingRequest) io.to(socket.id).emit('notification', { ...pendingRequest.message, time_left: pendingRequest.time_left });
    replayOngoingConsultation(socket, io, userId);
    if (recent_invoice_data[userId])
        io.to(socket.id).emit('notification', { ...recent_invoice_data[userId].message, time_left: recent_invoice_data[userId].time_left });
    logConsultationState('connection', { userId, socketId: socket.id });

    socket.on('listen-ongoing-consultation', () => {
        replayOngoingConsultation(socket, io, userId);
        logConsultationState('listen-ongoing-consultation', { userId });
    });

    socket.on('listen-consultation-request', () => {
        const activePendingRequest = getActivePendingConsultationRequest(userId);
        if (activePendingRequest) {
            // console.log("pending_consultation_request_data[userId].message", {
            //     ...pending_consultation_request_data[userId].message,
            //     data: { ...pending_consultation_request_data[userId].message.data, type: "ongoing-consultation-request" }
            // });

            io.to(socket.id).emit('notification', {
                ...activePendingRequest.message,
                data: { ...activePendingRequest.message.data, type: 'ongoing-consultation-request' },
                time_left: activePendingRequest.time_left
            });
        }
        logConsultationState('listen-consultation-request', { userId });
    });

    socket.on('heartbeat', async () => {
        await Consultant.findByIdAndUpdate(userId, { last_heartbeat: new Date() });
    });

    socket.on('create-consultation-room', async (room_data) => {
        const roomId = String(room_data?.roomId || '');
        logConsultationState('create-consultation-room', { roomId });
        if (!roomId || consultation_rooms[roomId]) return;

        // A delayed client event must not recreate a cancelled/expired session.
        const pending = getActivePendingConsultationRequest(room_data.customerId);
        if (!pending || getPendingRoomId(pending) !== roomId) return;
        createConsultationRoom(pending.message.data);
    });

    socket.on('accept-consultation-request', async ({ roomId, consultation_type }) => {
        console.log('Accept consultation request event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return console.log('Room not found !!!');

        acceptConsultationRequest(io, roomId, consultation_type);
    });

    socket.on('join-consultation-room', (roomId) => {
        console.log('Join consultation room event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return console.log('Room not found !!!');

        if (!room.users.includes(room.consultantId)) room.users.push(room.consultantId), console.log(`Added consultant ${room.consultantId} to the room.`);
        else console.log('Consultant already in the room');

        if (!room.users.includes(room.customerId)) room.users.push(room.customerId), console.log(`Added customer ${room.customerId} to the room.`);
        else console.log('Customer already in the room');
        socket.join(roomId);

        //? Now timer start on message event followed by consultant
        if (room && room.users.length >= 2 && room.consultation_type !== 'chat') {
            if (room.start_timer_command) return;
            room.start_timer_command = true;
            room.start_time = new Date();

            //* Safety delay (optional 100–200ms) so both joins stabilize
            setTimeout(() => {
                if (!room.timer_interval) startConsultationTimer(io, roomId);
            }, 200);
        }
    });

    socket.on('cancelled-consultation-request', async (roomId) => {
        console.log('Cancelled consultation request event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return console.log('Room not found !!!');

        cancelledConsultationRequest(io, roomId);
    });

    socket.on('reject-consultation-request', (roomId) => {
        console.log('Reject consultation request event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return console.log('Room not found !!!');

        rejectConsultationRequest(io, roomId);
    });

    socket.on('end-consultation', async ({ roomId, closed_by }) => {
        console.log('End consultation event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return console.log('Room not found !!!');

        endConsultation(io, roomId, closed_by);
    });

    socket.on('delete-consultation-room', async (roomId) => {
        console.log('Delete consultation room event run with roomId :::', roomId);
        if (!roomId) return console.log('Missing roomId !!!');

        const room = consultation_rooms[roomId];
        if (!room) return;

        clearPendingRequestsForRoom(room);
        clearInterval(room.timer_interval);
        await ConsultationHistory.updateOne({ _id: room.roomId, status: 'Initiated' }, { $set: { status: 'Cancelled' } });
        delete consultation_rooms[roomId];
        logConsultationState('delete-consultation-room', { roomId });
    });

    socket.on('remove-stored-consultation-invoice', (userId) => {
        removeStoredConsultationInvoice(userId);
    });

    // Todo: Message Event
    socket.on('typing', (room_data) => {
        const { roomId, user } = room_data;
        if (!roomId || !user) return;

        socket.to(roomId).emit('show-typing', { username: user.name });
    });

    socket.on('stop-typing', (room_data) => {
        const { roomId, user } = room_data;
        if (!roomId || !user) return;

        socket.to(roomId).emit('hide-typing', { username: user.name });
    });

    socket.on('send-message', async ({ roomId, senderId, message }) => {
        const room = consultation_rooms[roomId];
        console.log('Send Msg Event :::', { roomId, senderId });
        if (!room) return;

        if (room && room.users.length >= 2 && senderId === room.consultantId) {
            if (room.start_timer_command) return;
            room.start_timer_command = true;
            room.start_time = new Date();

            room.start_time = new Date();
            startConsultationTimer(io, roomId);
            await FirebaseChatService.addSystemMessages({ roomId });
        }
    });
}

//! Function: Checking if consultant is busy in consultation room or not
function checkConsultantIsInRoomOrNot(consultantId) {
    return Object.values(consultation_rooms).some((room) => room.consultantId == consultantId);
}

//! Function : Pending Consultation Request
async function pendingConsultationRequest(
    io,
    { customerId, customer_web_token, customer_app_token, consultantId, consultant_web_token, consultant_app_token },
    message_data
) {
    console.log('Pending consultation request initialized.');
    const existingConsultantPendingRequest = getActivePendingConsultationRequest(consultantId);
    if (existingConsultantPendingRequest) {
        console.log(`Request already pending for consultant ${consultantId}`);
        return { status: 'blocked', message: 'Consultant already has a pending consultation request.' };
    }

    const existingCustomerPendingRequest = getActivePendingConsultationRequest(customerId);
    if (existingCustomerPendingRequest) {
        console.log(`Request already pending for customer ${customerId}`);
        return { status: 'blocked', message: 'You already have a pending consultation request.' };
    }

    const roomId = String(message_data?.roomId || '');
    if (!roomId) return { status: 'failed', message: 'Consultation room ID is required.' };

    try {
        createConsultationRoom(message_data);
    } catch (error) {
        console.error('Unable to create consultation room:', error.code || error.name);
        return { status: 'failed', message: 'Unable to prepare consultation room. Please try again.' };
    }

    let time_left = 120;
    let request_expired = false;

    const timer_interval = setInterval(() => {
        if (request_expired) return;
        // time_left--;
        time_left = Math.max(time_left - 1, 0);

        const customerPendingRequest = pending_consultation_request_data[customerId];
        const consultantPendingRequest = pending_consultation_request_data[consultantId];
        if (getPendingRoomId(customerPendingRequest) === roomId) customerPendingRequest.time_left = time_left;
        if (getPendingRoomId(consultantPendingRequest) === roomId) consultantPendingRequest.time_left = time_left;

        if (time_left <= 0) {
            request_expired = true;
            clearInterval(timer_interval);

            console.log(`Request expired for consultant ${consultantId} & customer ${customerId}`);
            clearPendingRequestsForRoom({ customerId, consultantId, roomId });
            missedConsultationRequest(io, roomId, { customerId, consultantId }).catch((error) => {
                console.error('Missed consultation request error:', error.code || error.name);
            });
        }
    }, 1000);

    const customer_message = {
        title: message_data.customer_message,
        image: message_data.consultant_image,
        data: { ...message_data, sent_to: 'Customer' }
    };

    const consultant_message = {
        title: message_data.consultant_message,
        image: message_data.customer_image,
        data: { ...message_data, sent_to: 'Consultant' }
    };

    pending_consultation_request_data[customerId] = { roomId, counterpartId: consultantId, message: customer_message, timer_interval, time_left };
    pending_consultation_request_data[consultantId] = { roomId, counterpartId: customerId, message: consultant_message, timer_interval, time_left };
    logConsultationState('pendingConsultationRequest', { roomId });

    let deliveredToConsultant = SocketEventPublisher.sendSocketNotification(consultantId, { ...consultant_message, time_left });
    let deliveredToCustomer = SocketEventPublisher.sendSocketNotification(customerId, { ...customer_message, time_left });

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser({ app_fcm_token: customer_app_token, web_fcm_token: customer_web_token }, customer_message),
        FirebaseNotificationService.sendPushNotificationToUser({ app_fcm_token: consultant_app_token, web_fcm_token: consultant_web_token }, consultant_message)
    ]);
    return { status: deliveredToConsultant || deliveredToCustomer ? 'delivered' : 'queued' };
}

//! Function : Clear Pending Consultation Request
function clearPendingRequest(userId) {
    if (pending_consultation_request_data[userId]) {
        clearInterval(pending_consultation_request_data[userId].timer_interval);
        // clearTimeout(pending_consultation_request_data[userId].timer); // ya clearInterval agar interval use ho raha hai
        delete pending_consultation_request_data[userId];
        logConsultationState('clearPendingRequest', { userId });
        console.log(`Cleared pending request for ${userId}`);
    }
}

// Todo: Ongoing COnsultation
function storeOngoingConsultation(room_data) {
    const { customerId, consultantId, roomId, consultation_type } = room_data;

    const message = {
        title: `You have an ongoing consulation!!!`,
        image: null,
        data: {
            // sent_to: "", Used for both
            type: 'ongoing-consultation',
            customerId,
            consultantId,
            roomId,
            consultation_type
        }
    };

    ongoing_consultation_request_data[customerId] = { message };
    ongoing_consultation_request_data[consultantId] = { message };
    logConsultationState('storeOngoingConsultation', { roomId });
    SocketEventPublisher.sendSocketNotification(customerId, message);
    SocketEventPublisher.sendSocketNotification(consultantId, message);
}

function clearOngoingConsultation(userId, roomId) {
    const ongoing = ongoing_consultation_request_data[userId];
    if (ongoing && (!roomId || String(ongoing.message?.data?.roomId) === String(roomId))) {
        delete ongoing_consultation_request_data[userId];
        logConsultationState('clearOngoingConsultation', { userId, roomId });
        console.log(`Cleared ongoing consultation for ${userId}`);
    }
}

//! Function : Start Consultation Timer
async function startConsultationTimer(io, roomId) {
    console.log('Start consultation timer function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');
    // console.log("Start consultation timer function started with room ", room);

    const existingConsultationHistory = await ConsultationHistory.findById(roomId);
    existingConsultationHistory.status = 'Ongoing';
    existingConsultationHistory.start_time = new Date();
    await existingConsultationHistory.save();

    room.timer_interval = setInterval(async () => {
        room.timer_duration--;
        room.total_time++;
        room.free_duration--;

        io.to(roomId).emit('update-consultation-timer', room.total_time);
        if (room.timer_duration <= 180) io.to(roomId).emit('consultation-time-remaining', room.timer_duration);

        if (room.timer_duration == 180) {
            const message = {
                title: `This session will end in 3 minutes!!!`,
                image: PROJECT_LOGO,
                data: { type: 'wallet-alert', sent_to: 'Consultant', title: 'Session Alert', message: 'This session will end in 3 minutes!!!' }
            };

            await FirebaseNotificationService.sendPushNotificationToUser(getRoomUser(room, 'consultant'), message);
        }

        if (room.timer_duration == 60) {
            const message = {
                title: `Last 1 minutes left!!!`,
                image: PROJECT_LOGO,
                data: { type: 'wallet-alert', sent_to: 'Consultant', title: 'Session Alert', message: 'Last 1 minutes left!!!' }
            };

            if (room.consultation_type == 'chat') await FirebaseChatService.addSystemMessages({ roomId, text: 'Last 1 minutes left!!!' });
            await Promise.all([
                FirebaseNotificationService.sendPushNotificationToUser(getRoomUser(room, 'customer'), message),
                FirebaseNotificationService.sendPushNotificationToUser(getRoomUser(room, 'consultant'), message)
            ]);
        }

        if (room.first_deduction) {
            deductConsultationAmountFromCustomer(roomId, room.per_min_price);
            room.deducted_amount.push(room.per_min_price);
            room.first_deduction = false;
        }

        if (!room.first_deduction && room.total_time > 60 && room.total_time % 60 == 1) {
            deductConsultationAmountFromCustomer(roomId, room.per_min_price);
            room.deducted_amount.push(room.per_min_price);
        }

        if (room.timer_duration <= 0) {
            endConsultation(io, roomId, 'System');
        }
    }, 1000);
    logConsultationState('startConsultationTimer', { roomId });
}

//! Function : Deduct Consultation Amount From Customer
async function deductConsultationAmountFromCustomer(roomId, amount) {
    console.log('Deduct consultation amount from customer function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');
    // console.log("Deduct consultation amount from customer function started with room ", room);

    const customer = await Customer.findById(room.customerId);
    customer.wallet_balance -= amount;
    await customer.save();
}

//! Function : Update Consultation History And Balance
async function updateConsultationHistoryAndBalance(io, roomId, closed_by) {
    console.log('Update consultation history and balance function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');

    io.to(roomId).emit('stop-consultation-timer');
    clearInterval(room.timer_interval);

    const { customerId, consultantId, profileId, invoiceId, per_min_price, platform_commission, total_time, deducted_amount, start_time } = room;

    const end_time = new Date();
    const [consultant, customer, existingConsultationHistory] = await Promise.all([
        Consultant.findById(consultantId),
        Customer.findById(customerId),
        ConsultationHistory.findById(roomId)
    ]);

    if (!consultant) throw new Error('Consultant not found during consultation settlement.');
    if (!customer) throw new Error('Customer not found during consultation settlement.');
    if (!existingConsultationHistory) throw new Error('Consultation history not found during settlement.');
    if (!Number.isFinite(Number(per_min_price)) || Number(per_min_price) <= 0) throw new Error('Invalid per minute price during consultation settlement.');
    if (!Number.isFinite(Number(total_time)) || Number(total_time) <= 0) throw new Error('Invalid consultation duration during settlement.');
    if (!Number.isFinite(Number(platform_commission)) || Number(platform_commission) < 0 || Number(platform_commission) > 100) {
        throw new Error('Invalid platform commission during consultation settlement.');
    }

    // Todo : Calculation
    const deductionList = Array.isArray(deducted_amount) ? deducted_amount : [];
    const total_deducted_amount = deductionList.reduce((acc, amount) => acc + amount, 0); //? Just to track the amount
    const total_minutes = Math.ceil(total_time / 60);
    const total_price = CommonUtils.round2(per_min_price * total_minutes);

    const sessionCurrency = normalizeRequiredCurrency(existingConsultationHistory?.session_currency || customer?.wallet_currency);
    const consultantCurrency = normalizeRequiredCurrency(existingConsultationHistory?.consultant_currency || consultant?.wallet_currency);
    const payoutBreakdown = await computePayoutBreakdown({ totalPriceInSessionCurrency: total_price, platformCommissionPercent: platform_commission, sessionCurrency, consultantCurrency });

    const admin_share = payoutBreakdown.adminShare;
    const consultant_share = payoutBreakdown.consultantShare;

    console.log({ total_deducted_amount, total_price });

    Object.assign(existingConsultationHistory, {
        customerId,
        consultantId,
        profileId,
        invoiceId,
        per_min_price,
        platform_commission,
        duration: total_time,
        total_price,
        admin_share,
        consultant_share,
        admin_currency: 'INR',
        session_currency: sessionCurrency,
        consultant_currency: consultantCurrency,
        consultant_conversion_applied: payoutBreakdown.consultantConversion.required,
        consultant_conversion_pair: payoutBreakdown.consultantConversion.pair,
        consultant_conversion_rate: payoutBreakdown.consultantConversion.rate,
        admin_conversion_applied: payoutBreakdown.adminConversion.required,
        admin_conversion_pair: payoutBreakdown.adminConversion.pair,
        admin_conversion_rate: payoutBreakdown.adminConversion.rate,
        start_time,
        end_time,
        closed_by: closed_by == 'System' ? 'System' : closed_by.toLowerCase() == 'consultant' ? 'Consultant' : 'Customer',
        status: 'Completed'
    });

    Object.assign(consultant, {
        total_minutes: (consultant.total_minutes || 0) + total_minutes,
        wallet_balance: consultant.wallet_balance + consultant_share
        // chat_status: 'online', voice_call_status: 'online', video_call_status: 'online', live_streaming_status: 'online'
    });
    if (consultant.chat_status === 'busy') consultant.chat_status = 'online';
    if (consultant.voice_call_status === 'busy') consultant.voice_call_status = 'online';
    if (consultant.video_call_status === 'busy') consultant.video_call_status = 'online';
    if (consultant.live_streaming_status === 'busy') consultant.live_streaming_status = 'online';

    await Promise.all([existingConsultationHistory.save(), consultant.save()]);
    storeConsultationInvoice(io, { customerId, consultantId, invoice: { ...existingConsultationHistory.toObject(), roomId, type: 'consultation-invoice' } });

    // Todo : Wallet Ledger : Customer | Consultant
    const consultantWallet = new ConsultantWallet({
        consultantId,
        currency: consultantCurrency,
        source: 'instant-consultation',
        transaction_type: 'credit',
        amount: consultant_share,
        wallet_balance: consultant.wallet_balance,
        wallet_reference: { schema_name: 'Consultation', schema_id: existingConsultationHistory._id }
    });
    const customerWallet = new CustomerWallet({
        customerId,
        currency: sessionCurrency,
        source: 'instant-consultation',
        transaction_type: 'debit',
        amount: total_price,
        wallet_balance: customer.wallet_balance,
        wallet_reference: { schema_name: 'Consultation', schema_id: existingConsultationHistory._id }
    });

    await Promise.all([consultantWallet.save(), customerWallet.save()]);

    delete consultation_rooms[roomId];
    logConsultationState('updateConsultationHistoryAndBalance', { roomId, reason: 'completed' });
}

//! Invoice

//* Function : Store Consultation Invoice with Timer
async function storeConsultationInvoice(io, { customerId, consultantId, invoice }) {
    console.log('Storing Consultation Invoice', { customerId, consultantId });

    if (!customerId || !consultantId || !invoice) {
        console.log('Missing required invoice fields');
        return { status: 'failed', message: 'Required fields missing' };
    }

    let time_left = 120;

    //* Timer for auto removal
    const timer_interval = setInterval(() => {
        time_left--;
        if (recent_invoice_data[customerId]) recent_invoice_data[customerId].time_left = time_left;
        if (recent_invoice_data[consultantId]) recent_invoice_data[consultantId].time_left = time_left;

        if (time_left <= 0) {
            clearInterval(timer_interval);
            delete recent_invoice_data[customerId];
            delete recent_invoice_data[consultantId];
            console.log(`Invoice auto-removed for customer ${customerId} & consultant ${consultantId}`);
        }
    }, 1000);

    //* Messages
    const customer_message = {
        title: `Invoice for your ${invoice.consultation_type} consultation`,
        data: { ...invoice, sent_to: 'Customer', title: 'Current Session Invoice', message: `Invoice for your ${invoice.consultation_type} consultation` }
    };

    const consultant_message = {
        title: `Invoice for your ${invoice.consultation_type} consultation with ${invoice.customer_name || 'Customer'}`,
        data: {
            ...invoice,
            sent_to: 'Consultant',
            title: 'Current Session Invoice',
            message: `Invoice for your ${invoice.consultation_type} consultation with ${invoice.customer_name || 'Customer'}`
        }
    };

    recent_invoice_data[customerId] = { message: customer_message, timer_interval, time_left };
    recent_invoice_data[consultantId] = { message: consultant_message, timer_interval, time_left };

    SocketEventPublisher.sendSocketNotification(consultantId, { ...consultant_message, time_left });
    SocketEventPublisher.sendSocketNotification(customerId, { ...customer_message, time_left });
}

//* Function : Remove Stored Consultation Invoice
function removeStoredConsultationInvoice(userId) {
    if (recent_invoice_data[userId]) {
        clearTimeout(recent_invoice_data[userId].timer);
        delete recent_invoice_data[userId];
        console.log(`clear stored consultation invoice for ${userId}`);
    }
}

//! Function : Accept Consultation Request - By Consultant
async function acceptConsultationRequest(io, roomId, consultation_type) {
    console.log('Accept consultation request function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');

    clearPendingRequestsForRoom(room);
    storeOngoingConsultation(room);

    const [consultant, customer] = await Promise.all([Consultant.findById(room.consultantId), Customer.findById(room.customerId)]);
    room.customer_web_fcm_token = customer.web_fcm_token;
    room.customer_app_fcm_token = customer.app_fcm_token;
    room.consultant_web_fcm_token = consultant.web_fcm_token;
    room.consultant_app_fcm_token = consultant.app_fcm_token;

    const customer_message = {
        title: `Our consultant has accepted your consultation request!!!`,
        image: PROJECT_LOGO,
        data: {
            title: 'Request Accepted',
            message: 'Our consultant has accepted your consultation request!!!',
            sent_to: 'Customer',
            type: 'consultation-request-accepted',
            consultation_type,
            roomId: room.roomId,
            invoiceId: room.invoiceId,
            customerId: room.customerId,
            customer_name: customer.name,
            consultantId: room.consultantId,
            consultant_name: consultant.name,
            per_min_price: room.per_min_price
        }
    };
    const consultant_message = {
        title: `You have accepted the incoming request!!!`,
        image: PROJECT_LOGO,
        data: { type: 'consultation-request-accepted', sent_to: 'Consultant', title: 'Request Accepted', message: 'You have accepted the incoming request!!!' }
    };

    SocketEventPublisher.sendSocketNotification(room.customerId, customer_message);
    SocketEventPublisher.sendSocketNotification(room.consultantId, consultant_message);

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser(customer, customer_message),
        FirebaseNotificationService.sendPushNotificationToUser(consultant, consultant_message)
    ]);

    setTimeout(async () => {
        const message = {
            title: `Your consultation session started!!!`,
            image: PROJECT_LOGO,
            data: { type: 'consultation-session-started', title: 'Session Started', message: 'Your consultation session started!!!' }
        };
        SocketEventPublisher.sendSocketNotification(room.consultantId, message);
        SocketEventPublisher.sendSocketNotification(room.customerId, message);

        await Promise.all([
            FirebaseNotificationService.sendPushNotificationToUser(customer, message),
            FirebaseNotificationService.sendPushNotificationToUser(consultant, message)
        ]);
    }, 3000);
}

//! Function : Missed Consultation Request - By Consultant
async function missedConsultationRequest(io, roomId, fallbackParticipants = {}) {
    console.log('Missed consultation request function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) {
        const history = await ConsultationHistory.findOneAndUpdate(
            { _id: roomId, status: 'Initiated' },
            { $set: { status: 'Missed', end_time: new Date() } },
            { new: true }
        );

        const customerId = fallbackParticipants.customerId || history?.customerId;
        const consultantId = fallbackParticipants.consultantId || history?.consultantId;
        if (customerId && consultantId) clearPendingRequestsForRoom({ customerId, consultantId, roomId });

        if (history?.consultantId) {
            const consultant = await Consultant.findById(history.consultantId);
            if (consultant) {
                if (consultant.chat_status === 'busy') consultant.chat_status = 'online';
                if (consultant.voice_call_status === 'busy') consultant.voice_call_status = 'online';
                if (consultant.video_call_status === 'busy') consultant.video_call_status = 'online';
                if (consultant.live_streaming_status === 'busy') consultant.live_streaming_status = 'online';
                await consultant.save();
            }
        }

        return;
    }

    clearPendingRequestsForRoom(room);

    const [consultant, customer] = await Promise.all([Consultant.findById(room.consultantId), Customer.findById(room.customerId)]);

    const customer_message = {
        title: `Our consultant has missed your consultation request!!!`,
        image: PROJECT_LOGO,
        data: {
            type: 'consultation-request-missed',
            sent_to: 'Customer',
            title: 'Request Missed',
            message: 'Our consultant has missed your consultation request!!!'
        }
    };
    const consultant_message = {
        title: `You have missed the incoming request!!!`,
        image: PROJECT_LOGO,
        data: { type: 'consultation-request-missed', sent_to: 'Consultant', title: 'Request Missed', message: 'You have missed the incoming request!!!' }
    };

    SocketEventPublisher.sendSocketNotification(room.customerId, customer_message);
    SocketEventPublisher.sendSocketNotification(room.consultantId, consultant_message);

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser(customer, customer_message),
        FirebaseNotificationService.sendPushNotificationToUser(consultant, consultant_message),
        Msg91WhatsAppService.sendCustomerRequestMissed({ phone_number: customer.phone_number, dial_code: customer.dial_code, customer_name: customer.name }),
        BrevoEmailService.sendCustomerRequestMissed({ email: customer.email, customer_name: customer.name })
    ]);

    //* Mark Consultant --> Offine | Update Cons. History Data | Delete Room
    consultant.chat_status = 'offline';
    consultant.voice_call_status = 'offline';
    consultant.video_call_status = 'offline';
    consultant.live_streaming_status = 'offline';
    await consultant.save();

    const existingConsultationHistory = await ConsultationHistory.findById(room.roomId);
    existingConsultationHistory.status = 'Missed';
    await existingConsultationHistory.save();
    delete consultation_rooms[roomId];
    logConsultationState('missedConsultationRequest', { roomId });
}

//! Function : Cancelled Consultation Request - By Customer
async function cancelledConsultationRequest(io, roomId) {
    console.log('Cancelled consultation request function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');

    clearPendingRequestsForRoom(room);

    const [consultant, customer] = await Promise.all([Consultant.findById(room.consultantId), Customer.findById(room.customerId)]);

    const customer_message = {
        title: `You have cancelled the incoming request!!!`,
        image: PROJECT_LOGO,
        data: { type: 'consultation-request-cancelled', sent_to: 'Customer', title: 'Request Cancelled', message: 'You have cancelled the incoming request!!!' }
    };
    const consultant_message = {
        title: `Customer has cancelled the consultation request!!!`,
        image: PROJECT_LOGO,
        data: {
            type: 'consultation-request-cancelled',
            sent_to: 'Consultant',
            title: 'Request Cancelled',
            message: 'Customer has cancelled the consultation request!!!'
        }
    };

    SocketEventPublisher.sendSocketNotification(room.customerId, customer_message);
    SocketEventPublisher.sendSocketNotification(room.consultantId, consultant_message);

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser(customer, customer_message),
        FirebaseNotificationService.sendPushNotificationToUser(consultant, consultant_message),
        Msg91WhatsAppService.sendCustomerRequestCancelled({ phone_number: customer.phone_number, dial_code: customer.dial_code, customer_name: customer.name }),
        BrevoEmailService.sendCustomerRequestCancelled({ email: customer.email, customer_name: customer.name })
    ]);

    //* Mark Consultant --> Online | Update Cons. History Data | Delete Room
    // consultant.chat_status = 'online';
    // consultant.voice_call_status = 'online';
    // consultant.video_call_status = 'online';
    // consultant.live_streaming_status = 'online';
    if (consultant.chat_status === 'busy') consultant.chat_status = 'online';
    if (consultant.voice_call_status === 'busy') consultant.voice_call_status = 'online';
    if (consultant.video_call_status === 'busy') consultant.video_call_status = 'online';
    if (consultant.live_streaming_status === 'busy') consultant.live_streaming_status = 'online';
    await consultant.save();

    const existingConsultationHistory = await ConsultationHistory.findById(room.roomId);
    existingConsultationHistory.status = 'Cancelled';
    await existingConsultationHistory.save();
    delete consultation_rooms[roomId];
    logConsultationState('cancelledConsultationRequest', { roomId });
}

//! Function : Reject Consultation Request - By Consultant
async function rejectConsultationRequest(io, roomId) {
    console.log('Reject consultation request function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');

    clearPendingRequestsForRoom(room);

    const [consultant, customer] = await Promise.all([Consultant.findById(room.consultantId), Customer.findById(room.customerId)]);

    const customer_message = {
        title: `Our consultant has declined your consultation request!!!`,
        image: PROJECT_LOGO,
        data: {
            type: 'consultation-request-rejected',
            sent_to: 'Customer',
            title: 'Request Declined',
            message: 'Our consultant has declined your consultation request!!!'
        }
    };
    const consultant_message = {
        title: `You have declined the incoming request!!!`,
        image: PROJECT_LOGO,
        data: { type: 'consultation-request-rejected', sent_to: 'Consultant', title: 'Request Declined', message: 'You have declined the incoming request!!!' }
    };
    SocketEventPublisher.sendSocketNotification(room.customerId, customer_message);
    SocketEventPublisher.sendSocketNotification(room.consultantId, consultant_message);

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser(customer, customer_message),
        FirebaseNotificationService.sendPushNotificationToUser(consultant, consultant_message)
    ]);

    //* Mark Consultant --> Offine | Update Cons. History Data | Delete Room
    consultant.chat_status = 'offline';
    consultant.voice_call_status = 'offline';
    consultant.video_call_status = 'offline';
    consultant.live_streaming_status = 'offline';
    await consultant.save();

    const existingConsultationHistory = await ConsultationHistory.findById(room.roomId);
    existingConsultationHistory.status = 'Rejected';
    await existingConsultationHistory.save();
    delete consultation_rooms[roomId];
    logConsultationState('rejectConsultationRequest', { roomId });
}

//! Function : End Consultation
async function endConsultation(io, roomId, closed_by) {
    console.log('End consultation function with roomId :::', roomId);
    if (!roomId) return console.log('Missing roomId !!!');

    const room = consultation_rooms[roomId];
    if (!room) return console.log('Room not found !!!');

    if (room.timer_interval) await updateConsultationHistoryAndBalance(io, roomId, closed_by);
    // if (room.timer_interval) {
    //     try {
    //         await updateConsultationHistoryAndBalance(io, roomId, closed_by);
    //     } catch (error) {
    //         console.error('Consultation settlement failed:', error.message);
    //         return;
    //     }
    // }
    else {
        io.to(roomId).emit('stop-consultation-timer');
        await cancelledConsultationRequest(io, roomId);
    }

    const [consultant, customer] = await Promise.all([Consultant.findById(room.consultantId), Customer.findById(room.customerId)]);

    clearOngoingConsultation(room.customerId, roomId);
    clearOngoingConsultation(room.consultantId, roomId);

    const message = {
        title: `Consultation has been closed by ${closed_by}!!!`,
        image: PROJECT_LOGO,
        data: { type: 'consultation-session-closed', title: 'Session Ended', message: `Consultation has been closed by ${closed_by}!!!` }
    };

    SocketEventPublisher.sendSocketNotification(room.customerId, message);
    SocketEventPublisher.sendSocketNotification(room.consultantId, message);

    await Promise.all([
        FirebaseNotificationService.sendPushNotificationToUser(customer, message),
        FirebaseNotificationService.sendPushNotificationToUser(consultant, message)
    ]);
}

function normalizeRequiredCurrency(value) {
    const currency = CommonUtils.normalizeCurrency(value);
    if (!currency) throw new Error('Invalid currency for consultation settlement.');
    return currency;
}

function buildConversionMetadata({ fromCurrency, toCurrency, required, exchangeRates }) {
    if (!required) return { required: false, pair: null, rate: null };

    if (fromCurrency === 'USD' && toCurrency === 'INR') {
        if (!Number(exchangeRates.usd_to_inr)) throw new Error('USD to INR exchange rate not available in Redis.');
        return { required: true, pair: 'USD_TO_INR', rate: CommonUtils.round2(exchangeRates.usd_to_inr) };
    }

    if (fromCurrency === 'INR' && toCurrency === 'USD') {
        if (!Number(exchangeRates.inr_to_usd)) throw new Error('INR to USD exchange rate not available in Redis.');
        return { required: true, pair: 'INR_TO_USD', rate: CommonUtils.round2(exchangeRates.inr_to_usd) };
    }

    throw new Error(`Unsupported conversion pair: ${fromCurrency} to ${toCurrency}`);
}

async function computePayoutBreakdown({ totalPriceInSessionCurrency, platformCommissionPercent, sessionCurrency, consultantCurrency }) {
    const exchangeRates = await ExchangeRateCache.getCachedExchangeRates() || {};
    const totalPrice = CommonUtils.round2(totalPriceInSessionCurrency);
    const commissionInSessionCurrency = CommonUtils.round2((totalPrice * Number(platformCommissionPercent || 0)) / 100);
    const consultantShareInSessionCurrency = CommonUtils.round2(totalPrice - commissionInSessionCurrency);

    const adminConversion = buildConversionMetadata({ fromCurrency: sessionCurrency, toCurrency: 'INR', required: sessionCurrency !== 'INR', exchangeRates });
    const consultantConversion = buildConversionMetadata({ fromCurrency: sessionCurrency, toCurrency: consultantCurrency, required: sessionCurrency !== consultantCurrency, exchangeRates });

    const adminShare = CommonUtils.round2(
        adminConversion.required ? CommonUtils.convertAmount(commissionInSessionCurrency, adminConversion.rate) : commissionInSessionCurrency
    );
    const consultantShare = CommonUtils.round2(
        consultantConversion.required
            ? CommonUtils.convertAmount(consultantShareInSessionCurrency, consultantConversion.rate)
            : consultantShareInSessionCurrency
    );

    return { totalPrice, commissionInSessionCurrency, consultantShareInSessionCurrency, adminShare, consultantShare, adminConversion, consultantConversion };
}

// // A reconnect within the grace period means the user's session should continue.
// export const handleConnect = ({ userId }) => {
//     const disconnectTimer = disconnectTimers.get(userId);
//     if (!disconnectTimer) return;

//     clearTimeout(disconnectTimer);
//     disconnectTimers.delete(userId);
// };

// // Called by the central socket service only after it removes the disconnected socket ID.
// export const handleDisconnect = ({ userId, getUserSockets }) => {
//     const activeSockets = typeof getUserSockets === "function" ? getUserSockets(userId) : null;
//     if (activeSockets?.size) return;

//     const existingTimer = disconnectTimers.get(userId);
//     if (existingTimer) clearTimeout(existingTimer);

//     const disconnectTimer = setTimeout(async () => {
//         const reconnectedSockets = typeof getUserSockets === "function" ? getUserSockets(userId) : null;
//         if (reconnectedSockets?.size) return;

//         try {
//             await finishUsageSession({ userId, reason: "last_socket_disconnected" });
//         } catch (error) {
//             console.error("Unable to close disconnected usage session:", error.message);
//         } finally {
//             disconnectTimers.delete(userId);
//         }
//     }, SOCKET_RECONNECT_GRACE_MS);

//     disconnectTimers.set(userId, disconnectTimer);
// };

const consultationSocket = {
    registerEvents: registerConsultationEvents,
    registerConsultationEvents,
    consultation_rooms,
    pending_consultation_request_data,
    ongoing_consultation_request_data,
    recent_invoice_data,
    pendingConsultationRequest,
    clearPendingRequest,
    clearPendingRequestForRoom,
    clearPendingRequestsForRoom,
    getActivePendingConsultationRequest,
    getActiveOngoingConsultationRequest,
    storeOngoingConsultation,
    clearOngoingConsultation,
    acceptConsultationRequest,
    rejectConsultationRequest
};

export default consultationSocket;
