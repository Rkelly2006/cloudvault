/**
 * Socket.IO wiring. Each authenticated client joins a private room keyed by
 * userId so we can push notifications, upload progress, and share events.
 */
const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/tokenUtil');
const logger = require('../utils/logger');

let io = null;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL?.split(',') || '*',
      credentials: true,
    },
  });

  // Auth handshake
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('No token'));
      const payload = verifyAccessToken(token);
      socket.userId = payload.id;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    logger.debug(`Socket connected: ${socket.id} user=${socket.userId}`);

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  return io;
}

function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
}

function broadcast(event, payload) {
  if (!io) return;
  io.emit(event, payload);
}

module.exports = { initSocket, getIO, emitToUser, broadcast };
