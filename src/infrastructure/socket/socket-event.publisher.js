

let socketServer = null;
let getUserSockets = null;

const configureSocketEventPublisher = ({ io, resolveUserSockets }) => {
    socketServer = io || null;
    getUserSockets = typeof resolveUserSockets === 'function' ? resolveUserSockets : null;
};

const emitSocketEventToUser = ({ userId, event, payload }) => {
    const socketIds = getUserSockets?.(String(userId || ''));
    if (!socketServer || !socketIds?.size) return { emitted: false, socketCount: 0 };

    socketIds.forEach((socketId) => socketServer.to(socketId).emit(event, payload));
    return { emitted: true, socketCount: socketIds.size };
};

const sendSocketNotification = (userId, message) => {
    const delivery = emitSocketEventToUser({ userId, event: 'notification', payload: message });

    if (!delivery.emitted) {
        console.log(`User ${userId} is not connected`);
        return false;
    }

    console.log(`Notification sent to all sockets of user ${userId}`);
    return true;
};

const broadcastSocketEvent = ({ event, payload }) => {
    if (!socketServer) return { emitted: false };
    try {
        socketServer.emit(event, payload);
        return { emitted: true };
    } catch {
        console.warn('Socket broadcast could not be emitted.');
        return { emitted: false };
    }
};

const SocketEventPublisher = { configureSocketEventPublisher, emitSocketEventToUser, sendSocketNotification, broadcastSocketEvent };
export default SocketEventPublisher;
