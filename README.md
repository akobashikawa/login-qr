# Login QR

Aplicación web simple para enviar un código (de un QR) a un endpoint.

## Desarrollo y pruebas (Cypress)

Requisitos:
- Node.js 18+

Instalación de dependencias:

```bash
npm install
```

Ejecutar pruebas en modo interactivo (levanta un servidor estático y abre Cypress):

```bash
npm test
```

Ejecutar pruebas en modo headless (útil para CI):

```bash
npm run test:headless
```

Scripts disponibles:
- `start`: sirve la app en http://localhost:3000
- `test`: levanta server y abre Cypress GUI
- `test:headless`: levanta server y corre Cypress en headless

## Estructura

```
.
├─ index.html
├─ cypress.config.js
├─ cypress/
│  └─ e2e/
│     ├─ hello.cy.js            # smoke test
│     └─ manual-code.cy.js      # flujo de ingresar código y enviar
└─ package.json
```

## Flujo cubierto por TDD inicial
- La página muestra input para código y botón Enviar deshabilitado si está vacío.
- Al escribir un código válido, se habilita el botón.
- Al enviar, se hace POST a `/api/login` con `{ code: "<valor>" }`.
- Se muestra estado de éxito o error según respuesta.

> El endpoint `/api/login` es interceptado en pruebas. Para integración real, reemplace `endpoint` en `index.html` o sirva un backend compatible.
