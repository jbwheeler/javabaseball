import { NavPage } from '../support/page-objects/NavPage';
import { TripsPage } from '../support/page-objects/TripsPage';
import { LoginPage } from '../support/page-objects/LoginPage';

const nav = new NavPage();
const trips = new TripsPage();
const login = new LoginPage();

const email = `trips-${Date.now()}@test.io`;
const password = 'TestPass123!';
const username = 'TripTester';

const SAMPLE_STOPS = [
  {
    venueId: 3313, venueName: 'Yankee Stadium', teamName: 'New York Yankees',
    teamAbbr: 'NYY', city: 'Bronx', state: 'NY', lat: 40.8296, lng: -73.9262,
    primaryColor: '#003087', secondaryColor: '#ffffff', stopOrder: 0, visited: false,
  },
  {
    venueId: 2889, venueName: 'Fenway Park', teamName: 'Boston Red Sox',
    teamAbbr: 'BOS', city: 'Boston', state: 'MA', lat: 42.3467, lng: -71.0972,
    primaryColor: '#BD3039', secondaryColor: '#ffffff', stopOrder: 1, visited: false,
  },
];

before(() => {
  cy.registerViaApi(email, username, password);
});

describe('Trip auth guard', () => {
  it('redirects unauthenticated users to /login', () => {
    cy.clearLocalStorage();
    cy.visit('/trips');
    cy.url().should('include', '/login');
  });
});

describe('Trip management', () => {
  beforeEach(() => {
    cy.loginViaApi(email, password);
    window.localStorage.setItem('ballpark-trip', JSON.stringify(SAMPLE_STOPS));
    window.localStorage.setItem('ballpark-trip-name', 'My Test Trip');
  });

  it('loads the trips page and shows stops', () => {
    trips.visit();
    trips.getStopCards().should('have.length', 2);
    trips.getStopCount().should('contain', '2 stops');
  });

  it('saves trip to cloud and shows confirmation', () => {
    trips.visit();
    trips.saveToCloud();
    trips.getCloudMsg().should('contain', 'Saved');
  });

  it('loads trip from cloud and shows confirmation', () => {
    trips.visit();
    trips.loadFromCloud();
    trips.getCloudMsg().should('be.visible');
  });

  it('clears all stops', () => {
    trips.visit();
    trips.clearAll();
    trips.getStopCount().should('contain', '0 stops');
  });

  it('updates the trip name', () => {
    trips.visit();
    trips.setTripName('Boss Demo Trip');
    trips.getTripName().should('have.value', 'Boss Demo Trip');
  });
});
