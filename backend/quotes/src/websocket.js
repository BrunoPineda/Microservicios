/**
 * WebSocket Server para actualización en tiempo real de cotizaciones
 */
const { Server } = require('socket.io');

let io;

function initializeWebSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('[WebSocket Quotes] Cliente conectado:', socket.id);

    socket.on('disconnect', () => {
      console.log('[WebSocket Quotes] Cliente desconectado:', socket.id);
    });

    socket.on('subscribe:quotes', () => {
      console.log('[WebSocket Quotes] Cliente suscrito a actualizaciones de cotizaciones');
      socket.join('quotes-room');
    });
  });

  return io;
}

function broadcastQuoteUpdate(data) {
  if (io) {
    io.to('quotes-room').emit('quote:updated', data);
    console.log('[WebSocket Quotes] Broadcast: quote:updated', data);
  }
}

module.exports = {
  initializeWebSocket,
  broadcastQuoteUpdate,
  getIO: () => io
};

