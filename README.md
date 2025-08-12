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
  - Dispositivo A hace polling `GET /api/qr/status?code=...` y detecta aprobación.

## Notas
- Códigos son efímeros (TTL configurable con `CODE_TTL_MS`, default 5m) y viven en memoria.
- No se guardan sesiones reales; integra tu autenticación donde corresponde.
- `start-server-and-test` no sirve archivos; solo ejecuta `npm start` y espera a que el servidor responda antes de lanzar Cypress.

Para HTTPS en local, ver `README-HTTPS.md`.
