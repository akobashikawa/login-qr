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
});
