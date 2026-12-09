import http from 'http';

import { Server } from 'socket.io';

import { APP_PORT } from './src/config/env.config.js';
import { connectDatabase, disconnectDatabase } from './src/config/database.config.js';

import socketIOMiddleware from './src/shared/middlewares/socketio.middleware.js';

import app from './src/core/app.js';
import ApplicationBootstrap from './src/core/bootstrap.js';
import SocketService from './src/infrastructure/socket/socket.service.js';

const server = http.createServer(app);

//! Initialize Socket.io on the Server Instance
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

// app.locals.io = io;
app.use(socketIOMiddleware(io));

//! Socket.io Connection Event
SocketService.initialize(io);

//! Application lifecycle
let stopApplication = async () => {};
let shuttingDown = false;

const shutdown = async (code = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    const timeout = setTimeout(() => process.exit(1), 30000);
    timeout.unref();
    try {
        const closed = new Promise((resolve) => server.close(resolve));
        io.close();
        await closed;
        await stopApplication();
        await disconnectDatabase();
        clearTimeout(timeout);
        process.exit(code);
    } catch (error) {
        console.error('Shutdown failed:', error.code || error.name);
        process.exit(1);
    }
};
process.once('SIGINT', () => {
    void shutdown();
});
process.once('SIGTERM', () => {
    void shutdown();
});
server.on('error', () => {
    void shutdown(1);
});

try {
    await connectDatabase();
    stopApplication = await ApplicationBootstrap.initializeApplication();
    server.listen(APP_PORT, () => console.log(`Server listening on port ${APP_PORT}`));
} catch (error) {
    console.error('Application initialization failed:', error.code || error.name);
    await shutdown(1);
}
