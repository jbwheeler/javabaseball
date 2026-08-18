const SEL = {
  emailInput:   'input[name="email"]',
  passwordInput: 'input[name="password"]',
  submitBtn:    '[data-cy="submit-btn"]',
  errorMsg:     '[data-cy="error-msg"]',
  registerLink: '[data-cy="register-link"]',
} as const;

export class LoginPage {
  visit() {
    cy.visit('/login');
    return this;
  }

  fillEmail(email: string) {
    cy.get(SEL.emailInput).clear().type(email);
    return this;
  }

  fillPassword(password: string) {
    cy.get(SEL.passwordInput).clear().type(password);
    return this;
  }

  submit() {
    cy.get(SEL.submitBtn).click();
    return this;
  }

  getError() {
    return cy.get(SEL.errorMsg);
  }

  goToRegister() {
    cy.get(SEL.registerLink).click();
    return this;
  }
}
