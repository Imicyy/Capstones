describe('PWD Dashboard End-to-End Test', () => {
  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000)

    // Ignore uncaught exceptions from third-party scripts
    Cypress.on('uncaught:exception', (err, runnable) => false)

    // Use cy.session to cache login
    cy.session('staff-login', () => {
      cy.visit('/')
      cy.get('#email').type('staff_001@gmail.com')
      cy.get('#password').type('Staff_123')
      cy.get('form').submit()
      cy.url().should('include', '/Pwd-form')
    })

    // Now visit the dashboard (session should be restored)
    cy.visit('/Pwd-form')
    cy.url().should('include', '/Pwd-form')
  })

  it('should load the PWD dashboard correctly', () => {
    // Verify dashboard title or header
    cy.get('body').should('contain', 'PWD-PERSON WITH DISABILITY')

    // Check for key elements like navigation or buttons
    cy.get('a[href="/add_pwd"]').should('be.visible') // Link to add PWD
    // Check for the table or list of PWDs
    cy.get('table').should('exist') // Assuming there's a table for PWD records
  })

  it('should navigate to add PWD page', () => {
    // Remove target="_blank" to prevent opening in new tab, then click
    cy.get('a[href="/add_pwd"]').invoke('removeAttr', 'target').click()

    // Verify navigation to add PWD page
    cy.url().should('include', '/add_pwd')
    cy.get('form#housingForm').should('be.visible')
  })

  it('should display PWD list or analytics', () => {
    // Check for the PWD records table
    cy.get('table').should('be.visible')
    // If there are PWDs, check for at least one row
    cy.get('tbody tr').should('have.length.greaterThan', 0) // Assuming there are records
  })
})