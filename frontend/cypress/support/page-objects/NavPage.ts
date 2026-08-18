const SEL = {
  username:   '[data-cy="username"]',
  logoutBtn:  '[data-cy="logout-btn"]',
  loginLink:  '[data-cy="login-link"]',
  tripsLink:  'a[routerlink="/trips"]',
} as const;

export class NavPage {
  getUsernameText() {
    return cy.get(SEL.username);
  }

  logout() {
    cy.get(SEL.logoutBtn).click();
    return this;
  }

  goToTrips() {
    cy.get(SEL.tripsLink).click();
    return this;
  }

  expectLoggedOut() {
    cy.get(SEL.loginLink).should('be.visible');
    return this;
  }

  expectLoggedIn(username?: string) {
    if (username) {
      cy.get(SEL.username).should('contain', username);
    } else {
      cy.get(SEL.username).should('be.visible');
    }
    return this;
  }
}
