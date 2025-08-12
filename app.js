const express = require('express');
const path = require('path');

const app = express();

app.disable('x-powered-by');
app.use(express.json());

// Servir archivos estáticos desde la raíz del proyecto
app.use(express.static(path.join(__dirname)));

// Estado en memoria para códigos efímeros
const codes = new Map(); // code -> { expiresAt:number, approved:boolean, timeout?:NodeJS.Timeout }
const CODE_TTL_MS = parseInt(process.env.CODE_TTL_MS || '300000', 10); // 5 min

function now() { return Date.now(); }
function isExpired(entry) { return !entry || entry.expiresAt <= now(); }
function cleanupExpired() {
  const t = now();
  for (const [code, entry] of codes.entries()) {
    if (entry.expiresAt <= t) {
      clearTimeout(entry.timeout);
      codes.delete(code);
      const notify = app.get('notify');
      notify?.expired?.(code);
    }
  }
}
function genCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

// Healthcheck simple
app.get('/healthz', (_req, res) => {
  res.status(200).json({ ok: true });
});

// Iniciar flujo de QR (Dispositivo A)
app.post('/api/qr/start', (_req, res) => {
  cleanupExpired();
  const code = genCode(6);
  const expiresAt = now() + CODE_TTL_MS;
  const timeout = setTimeout(() => {
    const entry = codes.get(code);
    if (entry && !entry.approved) {
      codes.delete(code);
      const notify = app.get('notify');
      notify?.expired?.(code);
    }
  }, CODE_TTL_MS + 50);
  codes.set(code, { expiresAt, approved: false, timeout });
  res.status(200).json({ code, expiresAt, ttlMs: CODE_TTL_MS });
});

// Consultar estado del código (compatibilidad)
app.get('/api/qr/status', (req, res) => {
  cleanupExpired();
  const code = String(req.query.code || '').trim();
  if (!code) return res.status(400).json({ ok: false, error: 'MISSING_CODE' });
  const entry = codes.get(code);
  if (!entry) return res.status(404).json({ ok: false, error: 'UNKNOWN_CODE' });
  const expired = isExpired(entry);
  const payload = { ok: true, approved: !!entry.approved, expiresAt: entry.expiresAt, expired };
  return res.status(200).json(payload);
});

// Aprobar código (Dispositivo B ya autenticado)
app.post('/api/login', (req, res) => {
  const { code } = req.body || {};
  if (!code || typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ ok: false, error: 'INVALID_CODE' });
  }
  cleanupExpired();
  const key = code.trim();
  const entry = codes.get(key);
  if (!entry) {
    return res.status(404).json({ ok: false, error: 'UNKNOWN_CODE' });
  }
  if (isExpired(entry)) {
    clearTimeout(entry.timeout);
    codes.delete(key);
    return res.status(410).json({ ok: false, error: 'EXPIRED' });
  }
  entry.approved = true;
  clearTimeout(entry.timeout);
  codes.set(key, entry);
  const notify = app.get('notify');
  notify?.approved?.(key);
  return res.status(200).json({ ok: true, approved: true });
});

// Ruta raíz
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

module.exports = app;