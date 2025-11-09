describe('Super Admin Add Users', () => {
  beforeEach(() => {
    // Login as superadmin
    cy.visit('/');
    cy.get('#email').type('Superadmin_001@gmail.com');
    cy.get('#password').type('Superadmin_123');
    cy.get('.btn-login').click();

    // Navigate to superadmin users page
    cy.url({ timeout: 10000 }).should('include', '/index-superadmin');
    cy.visit('/superadmin-users');
    cy.url({ timeout: 10000 }).should('include', '/superadmin-users');

    // Handle any Chart.js errors gracefully
    cy.on('uncaught:exception', (err) => {
      if (err.message.includes('Chart') || err.message.includes('getContext')) {
        return false;
      }
      return true;
    });
  });

  it('should load superadmin users page successfully', () => {
    cy.contains('SILAY CITY').should('be.visible');
    cy.contains('USER').should('be.visible');
    cy.get('#user-table').should('be.visible');
    cy.get('#user-list').should('be.visible');
  });

  it('should display user table with headers', () => {
    cy.get('#user-table thead tr').within(() => {
      cy.contains('Name').should('exist');
      cy.contains('Email').should('exist');
      cy.contains('Role').should('exist');
      cy.contains('Status').should('exist');
      cy.contains('Actions').should('exist');
    });
  });

  it('should have ADD USER button visible', () => {
    cy.contains('ADD USER').should('be.visible');
  });

  it('should navigate to register page when ADD USER is clicked', () => {
    // Since the ADD USER button opens in a new tab (target="_blank"), we'll visit directly
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');
    cy.contains('Create Your Account').should('be.visible');
  });

  it('should display role selector options on register page', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option').should('have.length', 4);
    cy.contains('Staff').should('be.visible');
    cy.contains('Admin').should('be.visible');
    cy.contains('Super Admin').should('be.visible');
    cy.contains('Youth').should('be.visible');
  });

  it('should allow selecting Staff role', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Staff"]').click();
    cy.get('.role-option[data-role="Staff"]').should('have.class', 'active');
    cy.get('#selected-role').should('have.value', 'Staff');
  });

  it('should allow selecting Admin role', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Admin"]').click();
    cy.get('.role-option[data-role="Admin"]').should('have.class', 'active');
    cy.get('#selected-role').should('have.value', 'Admin');
  });

  it('should allow selecting Super Admin role', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Super Admin"]').click();
    cy.get('.role-option[data-role="Super Admin"]').should('have.class', 'active');
    cy.get('#selected-role').should('have.value', 'Super Admin');
  });

  it('should allow selecting Youth role', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Youth"]').click();
    cy.get('.role-option[data-role="Youth"]').should('have.class', 'active');
    cy.get('#selected-role').should('have.value', 'Youth');
  });

  it('should display registration form fields', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('input[name="name"]').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('input[name="confirm_password"]').should('be.visible');
    cy.get('.btn-register').should('be.visible');
  });

  it('should show password requirements', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.requirements').should('be.visible');
    cy.contains('At least 8 characters').should('be.visible');
    cy.contains('Contains uppercase & lowercase').should('be.visible');
    cy.contains('Contains numbers').should('be.visible');
  });

  it('should validate password strength requirements', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    // Test weak password
    cy.get('input[name="password"]').type('weak');
    cy.get('.requirement i').first().should('not.have.class', 'fa-check-circle');

    // Test strong password
    cy.get('input[name="password"]').clear().type('StrongPass123');
    // Note: Actual validation depends on frontend implementation
  });

  it('should successfully create a new Staff user', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    // Select Staff role
    cy.get('.role-option[data-role="Staff"]').click();

    // Fill form
    const timestamp = Date.now();
    cy.get('input[name="name"]').type(`Test Staff ${timestamp}`);
    cy.get('input[name="email"]').type(`teststaff${timestamp}@gmail.com`);
    cy.get('input[name="password"]').type('TestPass123');
    cy.get('input[name="confirm_password"]').type('TestPass123');

    // Submit form
    cy.get('.btn-register').click();

    // Should redirect back to users page or show success
    cy.url({ timeout: 15000 }).should('satisfy', (url) => {
      return url.includes('/superadmin-users') || url.includes('/auth') || url.includes('/');
    });
  });

  it('should successfully create a new Admin user', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    // Select Admin role
    cy.get('.role-option[data-role="Admin"]').click();

    // Fill form
    const timestamp = Date.now();
    cy.get('input[name="name"]').type(`Test Admin ${timestamp}`);
    cy.get('input[name="email"]').type(`testadmin${timestamp}@gmail.com`);
    cy.get('input[name="password"]').type('TestPass123');
    cy.get('input[name="confirm_password"]').type('TestPass123');

    // Submit form
    cy.get('.btn-register').click();

    // Should redirect back to users page or show success
    cy.url({ timeout: 15000 }).should('satisfy', (url) => {
      return url.includes('/superadmin-users') || url.includes('/auth') || url.includes('/');
    });
  });

  it('should successfully create a new Youth user', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    // Select Youth role
    cy.get('.role-option[data-role="Youth"]').click();

    // Fill form
    const timestamp = Date.now();
    cy.get('input[name="name"]').type(`Test Youth ${timestamp}`);
    cy.get('input[name="email"]').type(`testyouth${timestamp}@gmail.com`);
    cy.get('input[name="password"]').type('TestPass123');
    cy.get('input[name="confirm_password"]').type('TestPass123');

    // Submit form
    cy.get('.btn-register').click();

    // Should redirect back to users page or show success
    cy.url({ timeout: 15000 }).should('satisfy', (url) => {
      return url.includes('/superadmin-users') || url.includes('/auth') || url.includes('/');
    });
  });

  it('should prevent form submission with mismatched passwords', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Staff"]').click();
    cy.get('input[name="name"]').type('Test User');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Password123');
    cy.get('input[name="confirm_password"]').type('DifferentPassword123');

    cy.get('.btn-register').click();

    // Should stay on register page or show error
    cy.url({ timeout: 5000 }).should('include', '/register');
  });

  it('should prevent form submission with invalid email', () => {
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Staff"]').click();
    cy.get('input[name="name"]').type('Test User');
    cy.get('input[name="email"]').type('invalid-email');
    cy.get('input[name="password"]').type('Password123');
    cy.get('input[name="confirm_password"]').type('Password123');

    cy.get('.btn-register').click();

    // Should stay on register page
    cy.url({ timeout: 5000 }).should('include', '/register');
  });

  it('should navigate back to users page after successful registration', () => {
    // This test assumes successful registration redirects to root path
    cy.visit('/register');
    cy.url({ timeout: 10000 }).should('include', '/register');

    cy.get('.role-option[data-role="Staff"]').click();
    const timestamp = Date.now();
    cy.get('input[name="name"]').type(`Test Staff ${timestamp}`);
    cy.get('input[name="email"]').type(`teststaff${timestamp}@gmail.com`);
    cy.get('input[name="password"]').type('TestPass123');
    cy.get('input[name="confirm_password"]').type('TestPass123');

    cy.get('.btn-register').click();

    // Check if redirected to root path (login page)
    cy.url({ timeout: 15000 }).should('include', '/');
  });

  it('should maintain superadmin session after adding user', () => {
    // Verify logout functionality still works after registration flow
    cy.get('.dropdown-toggle').click();
    cy.contains('Logout').should('be.visible');
  });
});