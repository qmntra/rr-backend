import { API_URL, PROJECT } from '../../config/env.config.js';
import { database } from '../../config/firebase.config.js';

async function addInitialChatMessages({ customerId, consultantId, roomId, customerDetail, requested_data, consultantDetail, welcome_message }) {
    try {
        const chat_id = roomId;
        // const chat_id = `customer_${customerId}_consultant_${consultantId}`;
        const messagesRef = database.ref(`ChatMessages/${chat_id}`);

        //* Consultant welcome msg
        const consultantMsg = {
            _id: Math.random().toString(36).substr(2, 9),
            text: welcome_message?.title || `Hello, I am ${consultantDetail?.name || 'Consultant'}. Welcome to ${PROJECT}!`,
            user: { _id: `consultant_${consultantId}`, name: consultantDetail?.name || 'Consultant', image: API_URL + consultantDetail?.image || '' },
            createdAt: Date.now(),
            addedAt: Date.now(),
            pending: false,
            sent: true,
            received: true
        };

        //* Customer details msg
        const customerMsg = {
            _id: Math.random().toString(36).substr(2, 9),
            text: `Hi, 
                Below are my details:
                Name: ${requested_data?.name || ''}
                Gender: ${requested_data?.gender || ''}
                DOB: ${requested_data?.date_of_birth}
                Time: ${requested_data?.time_of_birth}
                Address: ${requested_data?.place_of_birth || ''}
                `,
            user: { _id: `customer_${customerId}`, name: customerDetail?.name || 'Customer', image: API_URL + customerDetail?.image || '' },
            createdAt: Date.now(),
            addedAt: Date.now(),
            pending: false,
            sent: true,
            received: true
        };

        // Push both
        await messagesRef.push(consultantMsg);
        // await messagesRef.push(customerMsg);

        console.log(`Initial messages added to chat: ${chat_id}`);
        return true;
    } catch (err) {
        console.error('Error adding initial chat messages:', err.code || err.name);
        return false;
    }
}

async function addSystemMessages({ roomId, text = 'Paid session has begun' }) {
    try {
        const chat_id = roomId;
        // const chat_id = `customer_${customerId}_consultant_${consultantId}`;
        const messagesRef = database.ref(`ChatMessages/${chat_id}`);

        //* Consultant welcome msg
        const systemMsg = {
            _id: Math.random().toString(36).substr(2, 9),
            text: text,
            user: { _id: null, name: 'System', image: null },
            createdAt: Date.now(),
            addedAt: Date.now(),
            pending: false,
            sent: true,
            received: true
        };

        await messagesRef.push(systemMsg);
        return true;
    } catch (err) {
        console.error('Error adding initial chat messages:', err.code || err.name);
        return false;
    }
}

export default { addInitialChatMessages, addSystemMessages };
