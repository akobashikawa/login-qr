const express = require('express');
const path = require('path');

const app = express();

app.disable('x-powered-by');
app.use(express.json());

// Servir archivos estáticos desde la raíz del proyecto
app.use(express.static(path.join(__dirname)));

// Healthcheck simple
app.get('/healthz', (_req, res) => {
  res.status(200).json({ ok: true });
});

// Endpoint que recibe el código del QR
app.post('/api/login', (req, res) => {
  const { code } = req.body || {};
  if (!code || typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ ok: false, error: 'INVALID_CODE' });
  }

  // Aquí podrías reenviar el código a otro servicio (por ejemplo con fetch/axios)
  // Por ahora, respondemos éxito para la demo
  console.log('[api/login] code:', code);
  return res.status(200).json({ ok: true });
});

// Ruta raíz (opcional, express.static ya sirve index.html)
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

module.exports = app;