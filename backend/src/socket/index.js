const jwt = require('jsonwebtoken');

function setupSocket(io) {
  // Middleware: authenticate socket connections with JWT
  io.use(function (socket, next) {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Token tidak ditemukan'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (error) {
      return next(new Error('Token tidak valid'));
    }
  });

  io.on('connection', function (socket) {
    const user = socket.user;
    console.log('[Socket] User connected:', user.nama, '(' + user.role + ') - Socket ID:', socket.id);

    // Join rooms based on role
    if (user.role === 'admin') {
      socket.join('admin');
      console.log('[Socket] ' + user.nama + ' joined room: admin');
    } else {
      socket.join('user:' + user.id);
      console.log('[Socket] ' + user.nama + ' joined room: user:' + user.id);
    }

    socket.on('disconnect', function () {
      console.log('[Socket] User disconnected:', user.nama, '- Socket ID:', socket.id);
    });
  });
}

module.exports = setupSocket;
