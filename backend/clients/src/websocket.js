/**
 * WebSocket Server para actualización en tiempo real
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
    console.log('[WebSocket] Cliente conectado:', socket.id);

    socket.on('disconnect', () => {
      console.log('[WebSocket] Cliente desconectado:', socket.id);
    });

    socket.on('subscribe:clients', () => {
      console.log('[WebSocket] Cliente suscrito a actualizaciones de clientes');
      socket.join('clients-room');
    });

    socket.on('subscribe:quotes', () => {
      console.log('[WebSocket] Cliente suscrito a actualizaciones de cotizaciones');
      socket.join('quotes-room');
    });
  });

  return io;
}

function broadcastClientUpdate(data) {
  if (io) {
    io.to('clients-room').emit('client:updated', data);
    console.log('[WebSocket] Broadcast: client:updated', data);
  }
}

function broadcastQuoteUpdate(data) {
  if (io) {
    io.to('quotes-room').emit('quote:updated', data);
    console.log('[WebSocket] Broadcast: quote:updated', data);
  }
}

module.exports = {
  initializeWebSocket,
  broadcastClientUpdate,
  broadcastQuoteUpdate,
  getIO: () => io
};

