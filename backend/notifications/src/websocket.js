/**
 * WebSocket Server para notificaciones en tiempo real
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
    console.log('📡 Cliente WebSocket conectado:', socket.id);

    // Unirse a la sala de administradores
    socket.on('join-admin', () => {
      socket.join('admin-room');
      console.log('👤 Admin conectado:', socket.id);
    });

    // Desconexión
    socket.on('disconnect', () => {
      console.log('📡 Cliente WebSocket desconectado:', socket.id);
    });
  });

  return io;
}

function broadcastToAdmins(event, data) {
  if (io) {
    io.to('admin-room').emit(event, data);
    console.log(`📤 Broadcast a admins: ${event}`, data);
  }
}

module.exports = {
  initializeWebSocket,
  broadcastToAdmins,
  getIO: () => io
};

