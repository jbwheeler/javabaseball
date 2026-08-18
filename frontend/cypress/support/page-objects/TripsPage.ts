const SEL = {
  tripNameInput: '[data-cy="trip-name-input"]',
  stopCount:     '[data-cy="stop-count"]',
  stopCards:     '[data-cy="stop-card"]',
  saveBtn:       '[data-cy="save-btn"]',
  loadBtn:       '[data-cy="load-btn"]',
  optimizeBtn:   '[data-cy="optimize-btn"]',
  clearBtn:      '[data-cy="clear-btn"]',
  cloudMsg:      '[data-cy="cloud-msg"]',
} as const;

export class TripsPage {
  visit() {
    cy.visit('/trips');
    return this;
  }

  getTripName() {
    return cy.get(SEL.tripNameInput);
  }

  getStopCount() {
    return cy.get(SEL.stopCount);
  }

  getStopCards() {
    return cy.get(SEL.stopCards);
  }

  saveToCloud() {
    cy.get(SEL.saveBtn).click();
    return this;
  }

  loadFromCloud() {
    cy.get(SEL.loadBtn).click();
    return this;
  }

  optimizeRoute() {
    cy.get(SEL.optimizeBtn).click();
    return this;
  }

  clearAll() {
    cy.get(SEL.clearBtn).click();
    return this;
  }

  getCloudMsg() {
    return cy.get(SEL.cloudMsg);
  }

  setTripName(name: string) {
    cy.get(SEL.tripNameInput).clear().type(name).trigger('change');
    return this;
  }
}
