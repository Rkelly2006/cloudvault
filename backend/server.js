/**
 * Entry point. Boots the HTTP server, wires Socket.IO, connects MongoDB.
 */
require('dotenv').config();
const http = require('http');
const { app, attachSockets } = require('./src/app');
const connectDB = require('./src/config/db');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  const server = http.createServer(app);
  attachSockets(server);

  server.listen(PORT, () => {
    logger.info(`API listening on http://localhost:${PORT}`);
    logger.info(`Swagger docs at http://localhost:${PORT}/api/docs`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down...`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled rejection: ' + err.message);
  });
}

start();
