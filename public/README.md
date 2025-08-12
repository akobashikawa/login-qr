# Login QR - Frontend standalone (otro servidor)

Este frontend puede hospedarse en un servidor distinto al backend (API/Socket.IO). Está listo para funcionar con configuración dinámica sin re-compilar.

## Cómo configurarlo

Puedes indicar la configuración por cualquiera de estos medios (prioridad en este orden):

1) Query string en la URL (recomendado para pruebas)
- Parámetros soportados:
  - apiBase: URL base del backend HTTP (por ejemplo, https://api.ejemplo.com)
  - socketUrl: URL del servidor Socket.IO (por ejemplo, https://api.ejemplo.com)
  - socketPath: Path de Socket.IO (por defecto /socket.io)
  - saveConfig: '1' para guardar en localStorage
- Ejemplo:
  - https://mi-frontend.ejemplo.com/?apiBase=https://api.ejemplo.com&socketUrl=https://api.ejemplo.com&socketPath=/socket.io&saveConfig=1

2) localStorage (persistente)
- Claves: apiBase, socketUrl, socketPath
- Ejemplo en consola:
  - localStorage.setItem('apiBase', 'https://api.ejemplo.com')
  - localStorage.setItem('socketUrl', 'https://api.ejemplo.com')
  - localStorage.setItem('socketPath', '/socket.io')

3) Variables globales (inyectar antes del script principal)
- window.API_BASE = 'https://api.ejemplo.com'
- window.SOCKET_URL = 'https://api.ejemplo.com'
- window.SOCKET_PATH = '/socket.io'

Si no configuras nada, el frontend asume mismo origen (útil en desarrollo con el servidor Express del proyecto).

## Qué hace cada opción
- apiBase: Se aplica a Axios como baseURL; todas las peticiones HTTP (por ejemplo, POST /api/qr/start, POST /api/login) irán a ese origen. Se habilita withCredentials para incluir cookies si las hay.
- socketUrl y socketPath: Se usan para conectar el cliente de Socket.IO al servidor indicado. El path debe coincidir con el configurado en el backend (por defecto /socket.io).

## Carga del cliente Socket.IO
- El cliente se carga dinámicamente desde {socketUrl|apiBase}{socketPath}/socket.io.js.
- Si esa carga falla, se usa un CDN compatible (socket.io-client 4.7.5).
- Luego se establece la conexión con withCredentials y el path configurado.

## Requisitos de CORS en el backend
- API HTTP:
  - Access-Control-Allow-Origin: incluir el origen del frontend.
  - Access-Control-Allow-Credentials: true (si hay cookies/sesiones).
  - Manejar OPTIONS (preflight) cuando aplique.
- Socket.IO:
  - Configurar cors.origin con el origen del frontend y cors.credentials=true, y usar el mismo path que expone el servidor.

## HTTPS y contenido mixto
- Evita contenido mixto: si el frontend está en HTTPS, el backend también debe estar en HTTPS.
- Asegura certificados válidos en producción.

## Ejemplos rápidos
- Demo con parámetros en URL:
  - https://mi-frontend.ejemplo.com/?apiBase=https://api.ejemplo.com&socketUrl=https://api.ejemplo.com&saveConfig=1
- Limpiar configuración persistida:
  - localStorage.removeItem('apiBase'); localStorage.removeItem('socketUrl'); localStorage.removeItem('socketPath');

## Notas
- Si usas un proxy/reverse proxy (NGINX, etc.), asegura que reenvía correctamente el path de Socket.IO y soporta websockets/long-polling.
- El frontend mantiene compatibilidad con mismo origen y funciona sin configuración adicional cuando se sirve desde el servidor Express del proyecto.