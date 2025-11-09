describe('Youth Login End-to-End Test', () => {
  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000);

    // Ignore uncaught exceptions from third-party scripts
    Cypress.on('uncaught:exception', (err, runnable) => false);

    // Clear cookies and local storage before each test
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('should login successfully as youth user and redirect to youth dashboard', () => {
    // Visit login page
    cy.visit('/');

    // Enter youth credentials
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');

    // Submit login form
    cy.get('form').submit();

    // Verify redirect to youth dashboard
    cy.url().should('include', '/index-youth');

    // Verify youth dashboard content is loaded
    cy.get('body').should('contain', 'YOUTH');
    cy.get('table').should('exist'); // Youth data table

    // Check for youth-specific elements
    cy.get('a[href="/youth-form"]').should('be.visible'); // Add youth form link
    cy.get('a[href="/Youth"]').should('be.visible'); // Youth view link
  });

  it('should display youth records in the dashboard table', () => {
    // Login first
    cy.visit('/');
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');
    cy.get('form').submit();

    // Wait for dashboard to load
    cy.url().should('include', '/index-youth');

    // Check if youth records are displayed
    cy.get('tbody tr').should('have.length.greaterThan', 0);

    // Verify table headers
    cy.get('table thead').should('contain', 'Name');
    cy.get('table thead').should('contain', 'Age');
    cy.get('table thead').should('contain', 'Barangay');
    cy.get('table thead').should('contain', 'Purok');
  });

  it('should allow youth user to access youth form', () => {
    // Login first
    cy.visit('/');
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');
    cy.get('form').submit();

    // Click on add youth form link
    cy.get('a[href="/youth-form"]').invoke('removeAttr', 'target').click();

    // Verify youth form loads
    cy.url().should('include', '/youth-form');
    cy.get('form#housingForm').should('be.visible');
    cy.get('#first_name').should('be.visible');
  });

  it('should allow youth user to navigate within their allowed areas', () => {
    // Login as youth
    cy.visit('/');
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');
    cy.get('form').submit();

    // Verify on youth dashboard
    cy.url().should('include', '/index-youth');

    // Can access youth form
    cy.get('a[href="/youth-form"]').invoke('removeAttr', 'target').click();
    cy.url().should('include', '/youth-form');

    // Can go back to youth dashboard
    cy.visit('/index-youth');
    cy.url().should('include', '/index-youth');
  });

  it('should maintain youth session across page refreshes', () => {
    // Login as youth
    cy.visit('/');
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');
    cy.get('form').submit();

    // Verify on youth dashboard
    cy.url().should('include', '/index-youth');

    // Refresh the page
    cy.reload();

    // Should still be on youth dashboard
    cy.url().should('include', '/index-youth');
    cy.get('body').should('contain', 'YOUTH');
  });

  it('should logout youth user successfully', () => {
    // Login as youth
    cy.visit('/');
    cy.get('[name="email"]').type('Youth_001@gmail.com');
    cy.get('[name="password"]').type('Youth_123');
    cy.get('form').submit();

    // Verify logged in
    cy.url().should('include', '/index-youth');

    // Look for logout functionality (assuming there's a user dropdown or logout button)
    // This might need adjustment based on actual UI
    cy.get('body').then($body => {
      if ($body.find('.dropdown-toggle, .user-menu, [data-toggle="dropdown"]').length > 0) {
        // Click user menu dropdown
        cy.get('.dropdown-toggle, .user-menu, [data-toggle="dropdown"]').first().click();

        // Look for logout link
        cy.get('a').contains(/logout|sign out/i).click();
      } else {
        // Alternative logout method - might be a direct logout button
        cy.get('a[href*="logout"], button[type="submit"]').contains(/logout|sign out/i).click();
      }
    });

    // Verify redirected to login page
    cy.url().should('not.include', '/index-youth');
    cy.get('[name="email"]').should('be.visible');
  });
});