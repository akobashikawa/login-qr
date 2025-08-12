describe('Aplicación', () => {
  it('carga la página de inicio', () => {
    cy.visit('/');
    cy.contains('Login QR');
  });
});