describe('Subir imagen con QR', () => {
  const tinyPngDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';

  function attachFile(selector, dataUrl, fileName = 'qr.png') {
    cy.get(selector).then(($input) => {
      return fetch(dataUrl)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], fileName, { type: blob.type || 'image/png' });
          const dt = new DataTransfer();
          dt.items.add(file);
          const inputEl = $input[0];
          inputEl.files = dt.files;
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        });
    });
  }

  it('decodifica el QR y rellena el input de código', () => {
    cy.visit('/');
    cy.window().then((win) => {
      // Stub jsQR para devolver un valor decodificado sin depender de una imagen real
      cy.stub(win, 'jsQR').callsFake(() => ({ data: 'ABC123' }));
    });

    attachFile('[data-cy="qr-file"]', tinyPngDataUrl);
    cy.get('[data-cy="code-input"]').should('have.value', 'ABC123');
  });

  it('muestra mensaje de error cuando no se puede leer un QR', () => {
    cy.visit('/');
    cy.window().then((win) => {
      cy.stub(win, 'jsQR').returns(null);
    });

    attachFile('[data-cy="qr-file"]', tinyPngDataUrl);
    cy.get('[data-cy="status-msg"]').should('contain', 'No se pudo leer el QR');
  });
});
