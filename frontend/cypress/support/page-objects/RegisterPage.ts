const SEL = {
  emailInput:    'input[name="email"]',
  usernameInput: 'input[name="username"]',
  passwordInput: 'input[name="password"]',
  submitBtn:     '[data-cy="submit-btn"]',
  errorMsg:      '[data-cy="error-msg"]',
  loginLink:     '[data-cy="login-link"]',
} as const;

export class RegisterPage {
  visit() {
    cy.visit('/register');
    return this;
  }

  fillEmail(email: string) {
    cy.get(SEL.emailInput).clear().type(email);
    return this;
  }

  fillUsername(username: string) {
    cy.get(SEL.usernameInput).clear().type(username);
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

  goToLogin() {
    cy.get(SEL.loginLink).click();
    return this;
  }
}
