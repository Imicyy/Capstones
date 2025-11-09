describe('Super Admin Dashboard', () => {
  beforeEach(() => {
    // Prevent third-party errors from failing tests
    cy.on('uncaught:exception', (err) => {
      if (err.message && (err.message.includes('Chart') || err.message.includes('getContext') || err.message.includes('esri'))) {
        return false;
      }
    });

    // Login as Super Admin
    cy.visit('/')
    cy.get('[name="email"]').type('Superadmin_001@gmail.com')
    cy.get('[name="password"]').type('Superadmin_123')
    cy.get('button[type="submit"]').click()

    // Wait for login to complete - should redirect to superadmin dashboard
    cy.url({ timeout: 10000 }).should('include', '/index-superadmin')
  })

  it('should load the super admin dashboard correctly', () => {
    cy.url().should('include', '/index-superadmin')
    cy.contains('Barangay & Purok Registration').should('be.visible')
    cy.contains('SILAY CITY').should('be.visible')
    cy.get('.maintenance-alert').should('be.visible')
    cy.contains('Maintenance section - Changes affect system operations').should('be.visible')
  })

  it('should display the tab navigation', () => {
    cy.get('.tabs').should('be.visible')
    cy.get('#tab-barangay').should('be.visible').and('contain', 'New Barangay')
    cy.get('#tab-purok').should('be.visible').and('contain', 'Add Purok')
    cy.get('#tab-barangay').should('have.class', 'active')
  })

  it('should show barangay registration form by default', () => {
    cy.get('#form-barangay').should('be.visible').and('have.class', 'active')
    cy.get('#form-purok').should('not.have.class', 'active')

    // Check form fields
    cy.get('#barangayName').should('be.visible')
    cy.get('#barangayCode').should('be.visible')
    cy.get('#barangayCaptain').should('be.visible')
    cy.get('#barangayContact').should('be.visible')
    cy.get('#registerBarangay button[type="submit"]').should('be.visible')
  })

  it('should switch to purok addition form when tab is clicked', () => {
    // Click on Add Purok tab
    cy.get('#tab-purok').click()

    // Check that purok form is now active
    cy.get('#form-purok').should('be.visible').and('have.class', 'active')
    cy.get('#form-barangay').should('not.have.class', 'active')
    cy.get('#tab-purok').should('have.class', 'active')
    cy.get('#tab-barangay').should('not.have.class', 'active')
  })

  it('should display purok addition form correctly', () => {
    cy.get('#tab-purok').click()

    // Check form fields
    cy.get('#selectBarangay').should('be.visible')
    cy.get('#purokName').should('be.visible')
    cy.get('#purokNumber').should('be.visible')
    cy.get('#purokLeader').should('be.visible')
    cy.get('#registerPurok button[type="submit"]').should('be.visible')
  })

  it('should switch back to barangay form when barangay tab is clicked', () => {
    // Switch to purok tab first
    cy.get('#tab-purok').click()
    cy.get('#form-purok').should('have.class', 'active')

    // Switch back to barangay tab
    cy.get('#tab-barangay').click()
    cy.get('#form-barangay').should('be.visible').and('have.class', 'active')
    cy.get('#form-purok').should('not.have.class', 'active')
  })

  it('should validate barangay registration form fields', () => {
    // Try to submit empty form
    cy.get('#registerBarangay button[type="submit"]').click()

    // Check that required fields show validation
    cy.get('#barangayName').should('have.attr', 'required')
    cy.get('#barangayCode').should('have.attr', 'required')
  })

  it('should allow filling barangay registration form', () => {
    cy.get('#barangayName').type('Test Barangay')
    cy.get('#barangayCode').type('TB001')
    cy.get('#barangayCaptain').type('Juan Dela Cruz')
    cy.get('#barangayContact').type('+63 912 345 6789')

    // Verify values are entered
    cy.get('#barangayName').should('have.value', 'Test Barangay')
    cy.get('#barangayCode').should('have.value', 'TB001')
    cy.get('#barangayCaptain').should('have.value', 'Juan Dela Cruz')
    cy.get('#barangayContact').should('have.value', '+63 912 345 6789')
  })

  it('should validate purok addition form fields', () => {
    cy.get('#tab-purok').click()

    // Try to submit empty form
    cy.get('#registerPurok button[type="submit"]').click()

    // Check that required fields show validation
    cy.get('#selectBarangay').should('have.attr', 'required')
    cy.get('#purokName').should('have.attr', 'required')
    cy.get('#purokNumber').should('have.attr', 'required')
  })

  it('should allow filling purok addition form', () => {
    cy.get('#tab-purok').click()

    // Select a barangay (assuming there are options loaded)
    cy.get('#selectBarangay').then($select => {
      if ($select.find('option').length > 1) {
        cy.get('#selectBarangay').select(1) // Select second option (first is usually placeholder)
      }
    })

    cy.get('#purokName').type('Test Purok')
    cy.get('#purokNumber').type('TP001')
    cy.get('#purokLeader').type('Maria Santos')

    // Verify values are entered
    cy.get('#purokName').should('have.value', 'Test Purok')
    cy.get('#purokNumber').should('have.value', 'TP001')
    cy.get('#purokLeader').should('have.value', 'Maria Santos')
  })

  it('should have navigation menu with dashboard links', () => {
    cy.contains('Navigation').should('be.visible')
    cy.contains('Dashboard').should('be.visible')
    cy.contains('ADMIN').should('be.visible')
    cy.contains('USER').should('be.visible')
  })

  it('should have logout functionality in user dropdown', () => {
    // Click on the dropdown toggle
    cy.get('.dropdown-toggle').click()

    // Check if logout option exists
    cy.get('.dropdown-menu').should('be.visible')
    cy.contains('Logout').should('be.visible')

    // Click logout
    cy.contains('Logout').click()

    // Should redirect to login page
    cy.url({ timeout: 10000 }).should('not.include', '/index-superadmin')
    cy.get('[name="email"]').should('be.visible')
  })

  it('should handle form submission feedback', () => {
    // Note: Since the forms use alert() for feedback, we can't easily test the actual submission
    // without mocking the backend. This test verifies the form structure is correct.

    // Fill barangay form
    cy.get('#barangayName').type('Sample Barangay')
    cy.get('#barangayCode').type('SB001')

    // Form should be ready for submission
    cy.get('#registerBarangay button[type="submit"]').should('be.visible').and('not.be.disabled')
  })

  it('should maintain tab state when switching', () => {
    // Start with barangay tab active
    cy.get('#tab-barangay').should('have.class', 'active')
    cy.get('#form-barangay').should('have.class', 'active')

    // Switch to purok tab
    cy.get('#tab-purok').click()
    cy.get('#tab-purok').should('have.class', 'active')
    cy.get('#form-purok').should('have.class', 'active')

    // Switch back to barangay tab
    cy.get('#tab-barangay').click()
    cy.get('#tab-barangay').should('have.class', 'active')
    cy.get('#form-barangay').should('have.class', 'active')
  })
})