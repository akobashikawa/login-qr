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
