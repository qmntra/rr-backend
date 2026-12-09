import consultationSocket from '../../modules/consultation/socket/consultation.socket.js';
import SocketEventPublisher from './socket-event.publisher.js';

const users = {}; // Store user IDs and their socket IDs
// users = {
//     "user1": Set(["socketId1", "socketId2"]),
//     "user2": Set(["socketId3"])
// }
let socket_server_io = null;

const normalizeUserId = (userId) => {
    const value = Array.isArray(userId) ? userId[0] : userId;
    return String(value || '').trim();
};

const getSocketServerIO = () => socket_server_io;
const setSocketServerIO = (io) => {
    socket_server_io = io;
};

const getConnectedUsers = () => users;
const getUserSockets = (userId) => users[userId] || null;
const getUsersSnapshot = () => Object.fromEntries(Object.entries(users).map(([key, value]) => [key, Array.from(value)]));

const initialize = (io) => {
    setSocketServerIO(io);
    SocketEventPublisher.configureSocketEventPublisher({ io, resolveUserSockets: getUserSockets });

    // Each module's socket hooks here when that module needs socket support.
    const registerEvents = [consultationSocket.registerEvents];
    // const connectHandlers = [subscriptionSocket.handleConnect];
    // const disconnectHandlers = [subscriptionSocket.handleDisconnect];

    io.on('connection', (socket) => {
        console.log('A user connected:', socket.id);
        const userId = normalizeUserId(socket.handshake?.query?.userId || socket.handshake?.auth?.userId); // const userId = socket.handshake?.query?.userId || socket.handshake?.auth?.userId;

        if (!userId) {
            console.log('User ID not provided');
            // socket.disconnect(true);
            return;
        }
        socket.data.userId = userId; // socket.join(userId);

        //! Store socket.id for the given userId - MULTI-TAB SUPPORT
        if (!users[userId]) users[userId] = new Set();
        users[userId].add(socket.id);
        console.log(`User ${userId} connected with socket ID ${socket.id}`);
        console.log('Socket User Connect :::', getUsersSnapshot());

        registerEvents.forEach((registerEvent) => typeof registerEvent === 'function' && registerEvent(socket, io));
        // connectHandlers.forEach((handleConnect) => typeof handleConnect === "function" && handleConnect({ userId }));

        socket.on('disconnect', () => {
            console.log(`User ${userId} disconnected with socket ID ${socket.id}`);

            //! Remove this socket from user's socketSet
            if (users[userId]) {
                users[userId].delete(socket.id);
                if (users[userId].size === 0) delete users[userId]; //* agar ek bhi active socket bacha hai -> user still active
            }
            // disconnectHandlers.forEach((handleDisconnect) => typeof handleDisconnect === "function" && handleDisconnect({ userId, socketId: socket.id, getUserSockets }));

            console.log('Updated Users After Disconnect:', users);
            // console.log("Updated Users After Disconnect:", getUsersSnapshot());
        });
    });
};

const SocketService = { initialize, getConnectedUsers, getUserSockets, users, getSocketServerIO, setSocketServerIO, getUsersSnapshot };
export default SocketService;
