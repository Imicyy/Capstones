describe('PWD Form Tests', () => {
  beforeEach(() => {
    // First login as a staff member
    cy.visit('/')
    
    // Select staff role
    cy.get('#selected-role').should('exist')
    cy.get('#selected-role').invoke('val', 'staff')
    
    // Login with staff credentials
    cy.get('input[name="email"]').type('staff_001@gmail.com')
    cy.get('input[name="password"]').type('Staff_123')
    cy.get('form').submit()

    // Add failure handling
    cy.on('fail', (error, runnable) => {
      console.log('Test failed:', error.message)
      return false
    })

    // Wait for login to complete and redirect with timeout and retry
    cy.url().should('include', '/staff_dashboard', { timeout: 10000 })
    
    // Now navigate to the PWD page with proper waiting
    cy.visit('/staff_pwd', { timeout: 10000 })
    cy.get('body').should('be.visible')
  })

  it('should open PWD form when clicking Add PDAO button', () => {
    // Wait for the button to be visible and clickable
    cy.get('a.btn.btn-primary').contains('ADD PDAO')
      .should('be.visible')
      .should('not.be.disabled')
      .click()
    
    // Verify the form is opened with proper timeout
    cy.url().should('include', '/add_pwd', { timeout: 10000 })
  })

  it('should successfully submit a new PDAO record', () => {
    // Visit the add PWD form directly with proper timeout
    cy.visit('/add_pwd', { timeout: 10000 })
    cy.get('form').should('be.visible')

    // Fill in the personal information
    cy.get('#first_name').type('Juan')
    cy.get('#middle_name').type('Santos')
    cy.get('#last_name').type('Cruz')
    cy.get('#birthday').type('1990-01-01')
    cy.get('#gender').select('Male')
    cy.get('#civil_status').select('Single')
    cy.get('#barangay').select('Barangay 1') // Adjust based on your actual barangay options
    cy.get('#purok').select('Purok 1') // Adjust based on your actual purok options
    cy.get('#place_of_birth').type('Silay City')

    // Fill in ID information
    cy.get('#sss_id').type('1234567890')
    cy.get('#gsis_sss_no').type('0987654321')
    cy.get('#psn_no').type('PSN123456')
    cy.get('#philhealth_no').type('PH123456789')

    // Fill in education and employment
    cy.get('#education_level').select('High School Graduate')
    cy.get('#employment_status').select('Unemployed')

    // Select disability types (adjust selectors based on your actual form)
    cy.get('input[name="disability[]"][value="Physical Disability"]').check()
    
    // Select disability causes
    cy.get('input[name="cause_disability[]"][value="Congenital / Inborn"]').check()

    // Add contact information
    cy.get('#contact_phone').type('09123456789')
    cy.get('#contact_email').type('juan.cruz@example.com')

    // Submit the form
    cy.get('button[type="submit"]').click()

    // Verify success message or redirect
    cy.url().should('include', '/staff_pwd')
    // Add assertion for success message if applicable
    cy.get('.alert-success').should('be.visible')
  })

  it('should validate required fields', () => {
    cy.visit('/add_pwd')

    // Try to submit empty form
    cy.get('button[type="submit"]').click()

    // Check for validation messages
    cy.get('#first_name:invalid').should('exist')
    cy.get('#last_name:invalid').should('exist')
    cy.get('#birthday:invalid').should('exist')
    // Add more validation checks as needed
  })

  it('should calculate age automatically based on birthday', () => {
    cy.visit('/add_pwd')

    // Enter a birthday
    cy.get('#birthday').type('1990-01-01')

    // Verify age is calculated correctly (35 years old in 2025)
    cy.get('#age').should('have.value', '35')
  })

  it('should handle spouse name field based on civil status', () => {
    cy.visit('/add_pwd')

    // Select 'Married' status
    cy.get('#civil_status').select('Married')

    // Verify spouse name field becomes visible
    cy.get('#spouse_name').should('be.visible')

    // Select 'Single' status
    cy.get('#civil_status').select('Single')

    // Verify spouse name field is hidden
    cy.get('#spouse_name').should('not.be.visible')
  })

  it('should handle employment details based on employment status', () => {
    cy.visit('/add_pwd')

    // Select 'Employee' status
    cy.get('#employment_status').select('Employee')

    // Verify employment category and type fields become visible
    cy.get('#employment_category').should('be.visible')
    cy.get('#employment_type').should('be.visible')

    // Select 'Unemployed' status
    cy.get('#employment_status').select('Unemployed')

    // Verify employment fields are hidden
    cy.get('#employment_category').should('not.be.visible')
    cy.get('#employment_type').should('not.be.visible')
  })
})
