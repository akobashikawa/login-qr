# Login QR

Aplicación web simple para enviar un código (de un QR) a un endpoint y flujo de login por QR con dos dispositivos.

## Desarrollo y pruebas (Cypress)

Requisitos:
- Node.js 18+

Instalación de dependencias:

```bash
npm install
```

Ejecutar pruebas en modo interactivo (levanta backend Express y abre Cypress):

```bash
npm test
```

Ejecutar pruebas en modo headless (útil para CI):

```bash
npm run test:headless
```

Scripts disponibles:
- `start`: levanta el backend Express en http://localhost:3000 (y HTTPS si hay ssl/)
- `test`: levanta el servidor y abre Cypress GUI cuando esté listo
- `test:headless`: levanta el servidor y corre Cypress en headless

## Estructura

```
.
├─ index.html
├─ app.js                  # app Express
├─ server.js               # HTTP y HTTPS opcional
├─ cypress.config.js
├─ cypress/
│  └─ e2e/
│     ├─ hello.cy.js            # smoke test
│     ├─ manual-code.cy.js      # ingresar código y enviar
│     ├─ qr-upload.cy.js        # subir imagen con QR
│     ├─ camera-scan.cy.js      # escaneo por cámara
│     └─ qr-flow.cy.js          # flujo QR de dos dispositivos
├─ ssl/
│  └─ (cert.pem, key.pem)
└─ package.json
```

## Flujo cubierto por TDD
- Input manual: botón deshabilitado en vacío, POST a `/api/login`, feedback éxito/error.
- Subida de imagen: decodifica QR con jsQR (CDN) y rellena el input.
- Cámara: usa getUserMedia y jsQR para leer QR del video.
- Flujo QR (2 dispositivos):
  - `POST /api/qr/start` devuelve `{ code, expiresAt }`.
  - Dispositivo B llama `POST /api/login { code }` y aprueba el code.
  - Dispositivo A recibe notificaciones `approved/expired` vía Socket.IO (sin polling).

## Notas
- Códigos son efímeros (TTL configurable con `CODE_TTL_MS`, default 5m) y viven en memoria.
- No se guardan sesiones reales; integra tu autenticación donde corresponde.
- `start-server-and-test` no sirve archivos; solo ejecuta `npm start` y espera a que el servidor responda antes de lanzar Cypress.

Para HTTPS en local, ver `README-HTTPS.md`.

---

# Servir por HTTPS en desarrollo

Este proyecto incluye scripts para servir la app por HTTPS usando `http-server` con certificados auto-firmados.

## Generar certificados de desarrollo

En Windows con bash (Git Bash):

```bash
./generate-dev-cert.sh
```

Esto crea `ssl/key.pem` y `ssl/cert.pem` válidos para `localhost` (SAN incluye 127.0.0.1).

## Ejecutar servidor HTTPS

```bash
npm run start:https
```

Abrir en: https://localhost:3443

## Pruebas con Cypress sobre HTTPS

Interactivo:

```bash
npm run test:https
```

Headless:

```bash
npm run test:https:headless
```

> La primera vez, el navegador mostrará advertencia por certificado auto-firmado; acepta la excepción para continuar.

---

## Frontend en otro servidor (origen distinto) con Socket.IO
Si sirves `index.html` desde un origen diferente al backend (dominio/puerto/protocolo distinto), ajusta:

1) Cargar el cliente de Socket.IO desde el backend (recomendado) o desde CDN con la misma major version del server (4.x):

```html
<!-- Desde el backend (garantiza compatibilidad) -->
<script src="https://API_HOST:PORT/socket.io/socket.io.js"></script>
<!-- o desde CDN (asegura misma major que el server) -->
<script src="https://cdn.socket.io/4.7.5/socket.io.min.js" crossorigin="anonymous"></script>
```

2) Conectar usando URL absoluta al backend y mismo `path`:

```html
<script>
  const socket = io('https://API_HOST:PORT', { path: '/socket.io', withCredentials: true });
  // luego: socket.emit('join', code) y escuchar 'approved'/'expired'
</script>
```

3) Configurar CORS en el servidor (`server.js`) para permitir el origen del frontend:

```js
const io = new Server(httpServer, {
  path: '/socket.io',
  cors: {
    origin: ['https://APP_HOST', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
```

4) HTTPS y mixed content:
- Si el frontend es HTTPS, el socket debe ser HTTPS (evita contenido mixto).
- En móviles/desarrollo con certificados auto-firmados, el dispositivo debe confiar en el backend.

5) Proxies y ruta (`path`):
- Detrás de un proxy/reverso que cambie el path, alinea `path` en cliente y servidor.

6) Parametrización (opcional):
- Puedes introducir una variable global `window.__SOCKET_URL` antes de tu app y usarla en la conexión:

```html
<script>window.__SOCKET_URL = 'https://API_HOST:PORT';</script>
<script>
  const socket = io(window.__SOCKET_URL, { path: '/socket.io', withCredentials: true });
</script>
```

Estas convenciones evitan errores como `io is not defined` y problemas de CORS/mixed content al separar frontend y backend.
