describe('Flujo QR end-to-end (mínimo)', () => {
  it('genera un código, lo aprueba desde otro cliente y el origen detecta aprobación', () => {
    // Cliente A: genera el code
    cy.visit('/');
    cy.contains('Generar QR para esta sesión');
    cy.get('[data-cy="qr-start"]').click();

    cy.get('[data-cy="qr-code"]').should('exist').then(($el) => {
      const code = $el.text().trim();
      expect(code).to.have.length.greaterThan(0);

      // Cliente B (otra sesión) aprueba el code llamando al backend real
      cy.request('POST', '/api/login', { code }).its('status').should('eq', 200);

      // Cliente A: hace polling y detecta aprobación
      cy.contains('Aprobado', { timeout: 5000 });
    });
  });
});
