describe('Escanear con cámara', () => {
  beforeEach(() => {
    // Simular getUserMedia devolviendo un MediaStream falso y un video reproducible
    const fakeStream = {
      getTracks: () => [{ stop: cy.stub() }],
    };
    cy.visit('/', {
      onBeforeLoad(win) {
        // Stub de getUserMedia
        win.navigator.mediaDevices = win.navigator.mediaDevices || {};
        win.navigator.mediaDevices.getUserMedia = cy.stub().resolves(fakeStream);

        // Mock requestAnimationFrame para avanzar el loop bajo control
        cy.stub(win, 'requestAnimationFrame').callsFake((cb) => setTimeout(cb, 16));
      },
    });
  });

  it('lee un QR desde la cámara y rellena el código', () => {
    cy.window().then((win) => {
      // Hacer que jsQR devuelva un valor la primera vez que el loop se ejecuta
      cy.stub(win, 'jsQR').callsFake(() => ({ data: 'CAM123' }));
    });
    cy.get('[data-cy="cam-start"]').click();
    cy.get('[data-cy="code-input"]').should('have.value', 'CAM123');
    cy.get('[data-cy="cam-stop"]').should('be.disabled');
  });

  it('permite iniciar y detener la cámara', () => {
    cy.get('[data-cy="cam-start"]').click();
    cy.get('[data-cy="cam-stop"]').should('not.be.disabled').click();
    cy.get('[data-cy="cam-stop"]').should('be.disabled');
  });
});
