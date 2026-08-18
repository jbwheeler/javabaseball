import { LoginPage } from '../support/page-objects/LoginPage';
import { RegisterPage } from '../support/page-objects/RegisterPage';
import { NavPage } from '../support/page-objects/NavPage';

const login = new LoginPage();
const register = new RegisterPage();
const nav = new NavPage();

const email = `cypress-${Date.now()}@test.io`;
const password = 'TestPass123!';
const username = 'CypressUser';

describe('Authentication', () => {
  it('registers a new account and lands on trips', () => {
    register.visit().fillEmail(email).fillUsername(username).fillPassword(password).submit();
    cy.url().should('include', '/trips');
    nav.expectLoggedIn(username);
  });

  it('shows an error for a duplicate email', () => {
    register.visit().fillEmail(email).fillUsername('Other').fillPassword(password).submit();
    register.getError().should('be.visible');
  });

  it('logs out and redirects to login', () => {
    cy.loginViaApi(email, password);
    cy.visit('/');
    nav.logout();
    cy.url().should('include', '/login');
    nav.expectLoggedOut();
  });

  it('logs back in with correct credentials', () => {
    login.visit().fillEmail(email).fillPassword(password).submit();
    cy.url().should('include', '/trips');
    nav.expectLoggedIn(username);
  });

  it('shows an error for wrong password', () => {
    login.visit().fillEmail(email).fillPassword('wrongpassword').submit();
    login.getError().should('be.visible');
  });
});
