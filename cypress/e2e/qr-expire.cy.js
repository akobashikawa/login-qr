describe('Expiración de códigos (flujo real)', () => {
  it('muestra "Código expirado" al intentar usar un código vencido', () => {
    // Obtenemos un código real desde el backend
    cy.request('POST', '/api/qr/start').then(({ body }) => {
      const { code, ttlMs } = body;
      expect(code).to.be.a('string').and.not.be.empty;
      // Este spec asume CODE_TTL_MS pequeño (p.ej., 2000). Si es mayor, la espera será más larga.
      const waitMs = Math.max(ttlMs + 200, 2200);

      cy.visit('/');
      cy.get('[data-cy="code-input"]').type(code);

      // Esperar a que expire
      cy.wait(waitMs);

      // Enviar y verificar mensaje de expiración
      cy.get('[data-cy="send-btn"]').click();
      cy.get('[data-cy="status-msg"]').should('contain', 'Código expirado');
    });
  });
});
