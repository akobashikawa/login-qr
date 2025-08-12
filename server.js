const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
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

http.createServer(app).listen(HTTP_PORT, () => {
  console.log(`HTTP listening on http://localhost:${HTTP_PORT}`);
});

if (hasCerts(SSL_DIR)) {
  const options = {
    key: fs.readFileSync(path.join(SSL_DIR, 'key.pem')),
    cert: fs.readFileSync(path.join(SSL_DIR, 'cert.pem')),
  };
  https.createServer(options, app).listen(HTTPS_PORT, () => {
    console.log(`HTTPS listening on https://localhost:${HTTPS_PORT}`);
  });
} else {
  console.log('No SSL certs found; HTTPS disabled.');
}