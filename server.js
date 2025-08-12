const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { Server } = require('socket.io');
const app = require('./app');

const HTTP_PORT = parseInt(process.env.PORT || '3000', 10);
const HTTPS_PORT = parseInt(process.env.HTTPS_PORT || '3443', 10);
const SSL_DIR = process.env.SSL_DIR || path.join(__dirname, 'ssl');

function hasCerts(dir) {
  try {
    fs.accessSync(path.join(dir, 'key.pem')); 
    fs.accessSync(path.join(dir, 'cert.pem'));
    return true;
  } catch (_) {
    return false;
  }
}

const httpServer = http.createServer(app);
let httpsServer = null;

httpServer.listen(HTTP_PORT, () => {
  console.log(`HTTP listening on http://localhost:${HTTP_PORT}`);
});

if (hasCerts(SSL_DIR)) {
  const options = {
    key: fs.readFileSync(path.join(SSL_DIR, 'key.pem')),
    cert: fs.readFileSync(path.join(SSL_DIR, 'cert.pem')),
  };
  httpsServer = https.createServer(options, app);
  httpsServer.listen(HTTPS_PORT, () => {
    console.log(`HTTPS listening on https://localhost:${HTTPS_PORT}`);
  });
} else {
  console.log('No SSL certs found; HTTPS disabled.');
}

// Socket.IO en HTTP y (si existe) HTTPS
const ioHttp = new Server(httpServer, { cors: { origin: true } });
const ioHttps = httpsServer ? new Server(httpsServer, { cors: { origin: true } }) : null;

function onConnection(socket) {
  socket.on('join', (code) => {
    if (typeof code === 'string' && code.trim()) {
      socket.join(code.trim());
    }
  });
  socket.on('leave', (code) => {
    if (typeof code === 'string' && code.trim()) {
      socket.leave(code.trim());
    }
  });
}

ioHttp.on('connection', onConnection);
if (ioHttps) ioHttps.on('connection', onConnection);

function emitTo(room, event, payload) {
  ioHttp.to(room).emit(event, payload);
  if (ioHttps) ioHttps.to(room).emit(event, payload);
}

// Exponer notificador a la app
app.set('notify', {
  approved: (code) => emitTo(code, 'approved', { code }),
  expired: (code) => emitTo(code, 'expired', { code }),
});