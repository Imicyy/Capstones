describe('Login Page', () => {
  beforeEach(() => {
    // Visit login page before each test
    cy.visit('/') // Adjust this URL to match your login page route
  })

  // Test successful login for each role with active status
  const activeUsers = [
    {
      role: 'Staff',
      email: 'staff_001@gmail.com',
      password: 'Staff_123',
      name: 'IC'
    },
    {
      role: 'Admin',
      email: 'Admin_001@gmail.com',
      password: 'Admin_123',
      name: 'Jen'
    },
    {
      role: 'Super Admin',
      email: 'Superadmin_001@gmail.com',
      password: 'Superadmin_123',
      name: 'Thea'
    },
    {
      role: 'Youth',
      email: 'Youth_001@gmail.com',
      password: 'Youth_123',
      name: 'Bebz'
    }
  ]

  activeUsers.forEach((user) => {
    it(`should login successfully as ${user.role}`, () => {
      // Type email and password
      cy.get('[name="email"]').type(user.email)
      cy.get('[name="password"]').type(user.password)
      
      // Click login button
      cy.get('button[type="submit"]').click()

      // Verify successful login (adjust these assertions based on your app's behavior)
      cy.url().should('not.include', '/login')
      // Add more specific assertions here, like checking for user name display
      // or role-specific elements on the dashboard
    })
  })

  // Test inactive account login
  it('should not allow login with inactive account', () => {
    const inactiveUser = {
      email: 'Ivan123@gmail.com', // This account has "status": "Inactive"
      password: 'Ivan123' // Using the same as username for testing
    }

    cy.get('[name="email"]').type(inactiveUser.email)
    cy.get('[name="password"]').type(inactiveUser.password)
    cy.get('button[type="submit"]').click()

    // Verify SweetAlert error message for inactive account
    cy.get('.swal2-popup').should('be.visible')
    cy.get('.swal2-title').should('contain', 'Login Failed')
    cy.get('.swal2-html-container').should('contain', 'Account is not active')

    // Close the alert
    cy.get('.swal2-confirm').click()
  })

  // Test invalid credentials
  it('should show error message with invalid credentials', () => {
    cy.get('[name="email"]').type('nonexistent@email.com')
    cy.get('[name="password"]').type('wrongpassword')
    cy.get('button[type="submit"]').click()

    // Verify SweetAlert error message for invalid credentials
    cy.get('.swal2-popup').should('be.visible')
    cy.get('.swal2-title').should('contain', 'Login Failed')
    cy.get('.swal2-html-container').should('contain', 'Invalid')

    // Close the alert
    cy.get('.swal2-confirm').click()
  })

  // Test empty form validation
  it('should validate required fields', () => {
    cy.get('button[type="submit"]').click()

    // Check for validation messages (adjust selectors based on your implementation)
    cy.get('[name="email"]:invalid')
      .should('have.length', 1)
    cy.get('[name="password"]:invalid')
      .should('have.length', 1)
  })

  // Test email format validation
  it('should validate email format', () => {
    cy.get('[name="email"]').type('invalid-email-format')
    cy.get('[name="password"]').type('somepassword')
    cy.get('button[type="submit"]').click()

    // Verify email format validation message
    cy.get('[name="email"]:invalid')
      .should('have.length', 1)
  })
})
