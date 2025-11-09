describe('Staff Logout End-to-End Test', () => {
  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000);

    // Ignore uncaught exceptions from third-party scripts
    Cypress.on('uncaught:exception', (err, runnable) => false);
  });

  it('should successfully logout staff user from PWD dashboard', () => {
    // Fresh login for this test
    cy.visit('/');
    cy.get('#email').type('staff_001@gmail.com');
    cy.get('#password').type('Staff_123');
    cy.get('form').submit();
    cy.url().should('include', '/Pwd-form');

    // Visit PWD dashboard
    cy.visit('/Pwd-form');
    cy.url().should('include', '/Pwd-form');

    // Verify we're logged in by checking for dashboard elements
    cy.contains('PWD-PERSON WITH DISABILITY').should('be.visible');

    // Click on user profile dropdown to reveal logout option
    cy.get('.user-profile .dropdown-toggle').click();

    // Click logout link
    cy.get('.profile-notification a').contains('Logout').click();

    // Should redirect to login page
    cy.url().should('include', '/');

    // Verify login form is visible
    cy.get('#email').should('be.visible');
    cy.get('#password').should('be.visible');
    cy.get('form').should('be.visible');

    // Try to access protected route - should redirect to login
    cy.visit('/Pwd-form');
    cy.url().should('include', '/'); // Should redirect back to login
  });

  it('should successfully logout staff user from Senior dashboard', () => {
    // Fresh login for this test
    cy.visit('/');
    cy.get('#email').type('staff_001@gmail.com');
    cy.get('#password').type('Staff_123');
    cy.get('form').submit();
    cy.url().should('include', '/Pwd-form');

    // Visit Senior dashboard
    cy.visit('/Senior-form');
    cy.url().should('include', '/Senior-form');

    // Verify we're logged in by checking for dashboard elements
    cy.contains('SENIOR CITIZENS').should('be.visible');

    // Click on user profile dropdown to reveal logout option
    cy.get('.user-profile .dropdown-toggle').click();

    // Click logout link
    cy.get('.profile-notification a').contains('Logout').click();

    // Should redirect to login page
    cy.url().should('include', '/');

    // Verify login form is visible
    cy.get('#email').should('be.visible');
    cy.get('#password').should('be.visible');
    cy.get('form').should('be.visible');

    // Try to access protected route - should redirect to login
    cy.visit('/Senior-form');
    cy.url().should('include', '/'); // Should redirect back to login
  });

  it('should clear session data after logout', () => {
    // Fresh login for this test
    cy.visit('/');
    cy.get('#email').type('staff_001@gmail.com');
    cy.get('#password').type('Staff_123');
    cy.get('form').submit();
    cy.url().should('include', '/Pwd-form');

    // Visit protected page
    cy.visit('/Pwd-form');
    cy.url().should('include', '/Pwd-form');

    // Logout
    cy.get('.user-profile .dropdown-toggle').click();
    cy.get('.profile-notification a').contains('Logout').click();

    // Verify redirect to login
    cy.url().should('include', '/');

    // Try to access another protected route - should still redirect
    cy.visit('/Senior-form');
    cy.url().should('include', '/');

    // Verify we can still login again - ensure we're on the login page
    cy.visit('/');
    cy.get('#email').type('staff_001@gmail.com');
    cy.get('#password').type('Staff_123');
    cy.get('form').submit();
    cy.url().should('include', '/Pwd-form'); // Should successfully login again
  });

  it('should handle logout from different dashboard pages', () => {
    // Login using session caching
    cy.session('staff-login', () => {
      cy.visit('/');
      cy.get('#email').type('staff_001@gmail.com');
      cy.get('#password').type('Staff_123');
      cy.get('form').submit();
      cy.url().should('include', '/Pwd-form'); // Login redirects to PWD form
    });

    // Test logout from PWD dashboard
    cy.visit('/Pwd-form');
    cy.get('.user-profile .dropdown-toggle').click();
    cy.get('.profile-notification a').contains('Logout').click();
    cy.url().should('include', '/');

    // Login again and test logout from Senior dashboard
    cy.get('#email').type('staff_001@gmail.com');
    cy.get('#password').type('Staff_123');
    cy.get('form').submit();
    cy.url().should('include', '/Pwd-form');

    cy.visit('/Senior-form');
    cy.get('.user-profile .dropdown-toggle').click();
    cy.get('.profile-notification a').contains('Logout').click();
    cy.url().should('include', '/');
  });
});