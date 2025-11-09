describe('Add PWD Form Functionality', () => {
  // Global error handling
  before(() => {
    // Clear any existing test data if needed
    // cy.task('db:clean') // Uncomment if you have database cleanup tasks
    
    // Set viewport size to ensure consistent element visibility
    cy.viewport(1280, 720)
  })

  after(() => {
    // Cleanup after all tests
    // cy.task('db:cleanup') // Uncomment if you have database cleanup tasks
  })
  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000)
    
    // Handle uncaught exceptions
    Cypress.on('uncaught:exception', (err, runnable) => {
      // returning false here prevents Cypress from failing the test
      return false
    })

    // Custom command to handle login
    cy.visit('/', { retryOnNetworkFailure: true })
      .then(() => {
        // Wait for login form to be fully loaded
        cy.get('form', { timeout: 10000 }).should('be.visible')
        
        // Set role to staff
        cy.get('#selected-role')
          .invoke('val', 'staff')
        
        // Fill login form with staff credentials
        cy.get('#email')
          .should('be.visible')
          .clear()
          .type('staff_001@gmail.com', { delay: 50 })
        
        cy.get('#password')
          .should('be.visible')
          .clear()
          .type('Staff_123', { delay: 50 })

        // Submit form and ignore alert errors
        cy.on('window:alert', () => false)
        cy.get('form').submit()

        // Wait for redirect with increased timeout
        cy.url({ timeout: 20000 }).should('include', '/staff_dashboard')
      })

    // Wait for dashboard and navigation
    cy.url().should('include', '/staff_dashboard')
    cy.visit('/add_pwd', { timeout: 15000 })
    
    // Wait for form to be fully loaded
    cy.get('form', { timeout: 10000 })
      .should('be.visible')
      .and('exist')
  })

  describe('Form Field Validation', () => {
    it('should validate personal information fields', () => {
      // Try submitting empty form
      cy.get('button[type="submit"]').click()

      // Check required field validations
      cy.get('#first_name').should('have.attr', 'required')
      cy.get('#last_name').should('have.attr', 'required')
      cy.get('#birthday').should('have.attr', 'required')
      cy.get('#gender').should('have.attr', 'required')
      cy.get('#civil_status').should('have.attr', 'required')
      cy.get('#barangay').should('have.attr', 'required')
    })

    it('should properly format and validate phone numbers', () => {
      cy.get('#contact_phone')
        .type('123') // Invalid format
        .should('have.class', 'is-invalid')
        .clear()
        .type('09123456789') // Valid format
        .should('not.have.class', 'is-invalid')
    })

    it('should validate email format', () => {
      cy.get('#contact_email')
        .type('invalid-email')
        .should('have.class', 'is-invalid')
        .clear()
        .type('valid@email.com')
        .should('not.have.class', 'is-invalid')
    })
  })

  describe('Dynamic Form Behavior', () => {
    it('should show/hide fields based on civil status', () => {
      // Check Married status
      cy.get('#civil_status').select('Married')
      cy.get('#spouse_name').should('be.visible')
      
      // Check Single status
      cy.get('#civil_status').select('Single')
      cy.get('#spouse_name').should('not.be.visible')
    })

    it('should show/hide fields based on employment status', () => {
      // Check Employed status
      cy.get('#employment_status').select('Employee')
      cy.get('#employment_category').should('be.visible')
      cy.get('#employment_type').should('be.visible')
      
      // Check Unemployed status
      cy.get('#employment_status').select('Unemployed')
      cy.get('#employment_category').should('not.be.visible')
      cy.get('#employment_type').should('not.be.visible')
    })

    it('should automatically calculate age from birthday', () => {
      const birthDate = '1990-01-01'
      const expectedAge = '35' // As of 2025
      
      cy.get('#birthday')
        .type(birthDate)
        .blur()
      
      cy.get('#age')
        .should('have.value', expectedAge)
    })
  })

  describe('Disability Information', () => {
    it('should allow multiple disability type selection', () => {
      cy.get('input[name="disability[]"][value="Physical Disability"]').check()
      cy.get('input[name="disability[]"][value="Visual Disability"]').check()
      
      cy.get('input[name="disability[]"][value="Physical Disability"]').should('be.checked')
      cy.get('input[name="disability[]"][value="Visual Disability"]').should('be.checked')
    })

    it('should allow multiple disability cause selection', () => {
      cy.get('input[name="cause_disability[]"][value="Congenital / Inborn"]').check()
      cy.get('input[name="cause_disability[]"][value="Accident"]').check()
      
      cy.get('input[name="cause_disability[]"][value="Congenital / Inborn"]').should('be.checked')
      cy.get('input[name="cause_disability[]"][value="Accident"]').should('be.checked')
    })
  })

  describe('Form Submission', () => {
    it('should successfully submit a complete PWD registration', () => {
      // Fill personal information with proper waits and error handling
      cy.get('#first_name', { timeout: 10000 })
        .should('be.visible')
        .and('be.enabled')
        .type('John', { delay: 50 })
      
      cy.get('#middle_name')
        .should('be.visible')
        .type('Doe', { delay: 50 })
      
      cy.get('#last_name')
        .should('be.visible')
        .type('Smith', { delay: 50 })
      
      cy.get('#birthday')
        .should('be.visible')
        .type('1990-01-01')
      
      cy.get('#gender')
        .should('be.visible')
        .and('not.be.disabled')
        .select('Male')
      
      cy.get('#civil_status')
        .should('be.visible')
        .and('not.be.disabled')
        .select('Single')
      
      cy.get('#barangay')
        .should('be.visible')
        .and('not.be.disabled')
        .select('Barangay 1')
      
      // Wait for purok options to load after barangay selection
      cy.get('#purok')
        .should('be.visible')
        .and('not.be.disabled')
        .select('Purok 1')
      
      cy.get('#place_of_birth')
        .should('be.visible')
        .type('Silay City', { delay: 50 })

      // Fill contact information
      cy.get('#contact_phone').type('09123456789')
      cy.get('#contact_email').type('john.smith@email.com')

      // Fill ID information
      cy.get('#sss_id').type('SSS123456789')
      cy.get('#gsis_sss_no').type('GSIS123456789')
      cy.get('#psn_no').type('PSN123456789')
      cy.get('#philhealth_no').type('PHIL123456789')

      // Fill education and employment
      cy.get('#education_level').select('College Graduate')
      cy.get('#employment_status').select('Employee')
      cy.get('#employment_category').select('Government')
      cy.get('#employment_type').select('Regular')

      // Select disabilities
      cy.get('input[name="disability[]"][value="Physical Disability"]').check()
      cy.get('input[name="cause_disability[]"][value="Accident"]').check()

      // Submit form
      cy.get('button[type="submit"]').click()

      // Verify success
      cy.url().should('include', '/staff_pwd')
      cy.get('.alert-success').should('be.visible')
    })

    it('should handle server errors gracefully', () => {
      // Submit with minimal required fields
      cy.get('#first_name').type('Test')
      cy.get('#last_name').type('User')
      cy.get('#birthday').type('1990-01-01')
      cy.get('#gender').select('Male')
      cy.get('#civil_status').select('Single')
      cy.get('#barangay').select('Barangay 1')
      
      // Intercept the POST request and simulate an error
      cy.intercept('POST', '/add-pwd', {
        statusCode: 500,
        body: { error: 'Server error' }
      }).as('addPwdError')

      cy.get('button[type="submit"]').click()

      // Verify error handling
      cy.get('.alert-danger').should('be.visible')
      cy.get('.alert-danger').should('contain', 'Error adding PWD record')
    })
  })

  describe('Form Reset', () => {
    it('should clear all fields when reset button is clicked', () => {
      // Fill some fields
      cy.get('#first_name').type('John')
      cy.get('#last_name').type('Smith')
      cy.get('#birthday').type('1990-01-01')
      
      // Click reset button
      cy.get('button[type="reset"]').click()

      // Verify fields are cleared
      cy.get('#first_name').should('have.value', '')
      cy.get('#last_name').should('have.value', '')
      cy.get('#birthday').should('have.value', '')
    })
  })
})