const API = Cypress.env('apiUrl') as string;

Cypress.Commands.add('registerViaApi', (email: string, username: string, password: string) => {
  cy.request('POST', `${API}/auth/register`, { email, username, password }).then(res => {
    window.localStorage.setItem('bp_token', res.body.token);
    window.localStorage.setItem('bp_username', res.body.username);
  });
});

Cypress.Commands.add('loginViaApi', (email: string, password: string) => {
  cy.request('POST', `${API}/auth/login`, { email, password }).then(res => {
    window.localStorage.setItem('bp_token', res.body.token);
    window.localStorage.setItem('bp_username', res.body.username);
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      registerViaApi(email: string, username: string, password: string): Chainable<void>;
      loginViaApi(email: string, password: string): Chainable<void>;
    }
  }
}
