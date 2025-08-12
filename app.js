const express = require('express');
const path = require('path');

const app = express();

app.disable('x-powered-by');
app.use(express.json());

// Servir archivos estáticos desde la raíz del proyecto
app.use(express.static(path.join(__dirname)));

// Estado en memoria para códigos efímeros
const codes = new Map(); // code -> { expiresAt:number, approved:boolean, user?:string }
const CODE_TTL_MS = parseInt(process.env.CODE_TTL_MS || '300000', 10); // 5 min

function now() { return Date.now(); }
function isExpired(entry) { return !entry || entry.expiresAt <= now(); }
function cleanupExpired() {
  const t = now();
  for (const [code, entry] of codes.entries()) {
    if (entry.expiresAt <= t) codes.delete(code);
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
  codes.set(code, { expiresAt, approved: false });
  res.status(200).json({ code, expiresAt, ttlMs: CODE_TTL_MS });
});

// Consultar estado del código (Dispositivo A)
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
  const entry = codes.get(code.trim());
  if (!entry) {
    // Para compatibilidad con el flujo inicial sin /api/qr/start,
    // aceptamos códigos "sueltos" como éxito simple.
    return res.status(200).json({ ok: true, note: 'NO_TRACKED_CODE' });
  }
  if (isExpired(entry)) {
    codes.delete(code.trim());
    return res.status(410).json({ ok: false, error: 'EXPIRED' });
  }
  entry.approved = true;
  // entry.user = 'demo-user'; // si existiera auth, asociar usuario aquí
  codes.set(code.trim(), entry);
  return res.status(200).json({ ok: true, approved: true });
});

// Ruta raíz (opcional, express.static ya sirve index.html)
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

module.exports = app;