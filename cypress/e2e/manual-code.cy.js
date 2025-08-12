describe('Ingreso manual de código', () => {
  it('envía el código al endpoint y muestra éxito', () => {
    cy.intercept('POST', '/api/login', (req) => {
      expect(req.body).to.deep.equal({ code: 'ABC123' });
      req.reply({ statusCode: 200, body: { ok: true } });
    }).as('submitCode');

    cy.visit('/');

    cy.get('[data-cy="send-btn"]').should('be.disabled');
    cy.get('[data-cy="code-input"]').type('ABC123');
    cy.get('[data-cy="send-btn"]').should('not.be.disabled').click();

    cy.wait('@submitCode');
    cy.get('[data-cy="status-msg"]').should('contain', 'éxito');
  });

  it('deshabilita el botón si el input está vacío', () => {
    cy.visit('/');
    cy.get('[data-cy="code-input"]').clear();
    cy.get('[data-cy="send-btn"]').should('be.disabled');
  });

  it('muestra "No aprobado" si el código no existe (404)', () => {
    cy.intercept('POST', '/api/login', (req) => {
      expect(req.body).to.have.property('code', 'NOPE42');
      req.reply({ statusCode: 404, body: { ok: false, error: 'UNKNOWN_CODE' } });
    }).as('submitCode404');

    cy.visit('/');
    cy.get('[data-cy="code-input"]').type('NOPE42');
    cy.get('[data-cy="send-btn"]').click();

    cy.wait('@submitCode404');
    cy.get('[data-cy="status-msg"]').should('contain', 'No aprobado');
  });

  it('muestra "Código expirado" si el código expiró (410)', () => {
    cy.intercept('POST', '/api/login', (req) => {
      expect(req.body).to.have.property('code', 'OLD999');
      req.reply({ statusCode: 410, body: { ok: false, error: 'EXPIRED' } });
    }).as('submitCodeExpired');

    cy.visit('/');
    cy.get('[data-cy="code-input"]').type('OLD999');
    cy.get('[data-cy="send-btn"]').click();

    cy.wait('@submitCodeExpired');
    cy.get('[data-cy="status-msg"]').should('contain', 'Código expirado');
  });
});
