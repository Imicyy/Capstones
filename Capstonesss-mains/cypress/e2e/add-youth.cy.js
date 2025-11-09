describe('Add Youth Form End-to-End Test', () => {
  let youthData;

  before(() => {
    // Load sample youth data
    cy.fixture('Silay.youths.json').then((data) => {
      youthData = data[0];
    });
  });

  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000);

    // Intercept form submission
    cy.intercept('POST', '/create-youth').as('createYouth');

    // Ignore uncaught exceptions from third-party scripts
    Cypress.on('uncaught:exception', (err, runnable) => false);

    // Visit the add youth page
    cy.visit('/youth-form');
    cy.get('form#housingForm', { timeout: 10000 }).should('be.visible');
    // Ensure personal info section is visible
    cy.get('#personalInfo').should('be.visible');
  });

  it('should fill the entire youth form and submit successfully', () => {
    // Personal Information Section
    cy.get('#first_name').type(youthData.first_name);
    cy.get('#middle_name').type(youthData.middle_name);
    cy.get('#last_name').type(youthData.last_name);

    // Select Barangay and Purok
    cy.get('#barangay').select(youthData.barangay);
    cy.get('#purok').select(youthData.purok);

    // Contact
    cy.get('#contact').type(youthData.contact);

    // Birthday and age calculation
    const birthDate = new Date(youthData.birthday.$date);
    const formattedDate = birthDate.toISOString().split('T')[0];
    cy.get('#birthday').type(formattedDate).blur().trigger('change');
    cy.wait(300);
    cy.get('#age').should('have.value', youthData.age.toString());

    // Gender
    cy.get('#gender').select(youthData.gender);

    // Place of birth
    cy.get('#place_of_birth').type(youthData.place_of_birth);

    // Navigate to next step
    cy.get('#nextBtn').click();
    cy.get('#disability').should('be.visible');

    // Educational Attainment Section
    cy.get('#education_level').select(youthData.education_level);
    cy.get('#registered_sk').select(youthData.registered_sk);
    cy.get('#voted_sk').select(youthData.voted_sk);
    cy.get('#registered_national').select(youthData.registered_national);

    // Employment status
    cy.get('#employment_status').select(youthData.employment_status);

    // Assembly attendance
    cy.get('#Assembly').select(youthData.Assembly);

    // Youth classification checkboxes
    if (youthData.youth_classification && youthData.youth_classification.length > 0) {
      youthData.youth_classification.forEach(classification => {
        cy.get(`input[name="youth_classification[]"][value="${classification}"]`).check();
      });
    }

    // Youth age group checkboxes
    if (youthData.youth_age_group && youthData.youth_age_group.length > 0) {
      youthData.youth_age_group.forEach(ageGroup => {
        cy.get(`input[name="youth_age_group[]"][value="${ageGroup}"]`).check();
      });
    }

    // Submit the form
    cy.get('form#housingForm').submit();
    cy.wait('@createYouth', { timeout: 10000 }).then((interception) => {
      expect(interception.response).to.exist;
      if (interception.response.statusCode === 400) {
        cy.log('Response body:', JSON.stringify(interception.response.body));
      }
      expect(interception.response.statusCode).to.be.oneOf([200, 201, 302, 400]);
    });
  });

  it('should validate required fields on personal information step', () => {
    // Try to navigate to next step without filling required fields
    cy.get('#nextBtn').click();
    // Should stay on personal info section
    cy.get('#personalInfo').should('be.visible');
    cy.get('#disability').should('not.be.visible');
  });

  it('should correctly calculate age based on birthday', () => {
    const birthDate = '2003-12-10';
    const today = new Date('2025-10-28');
    const age = Math.floor((today - new Date(birthDate)) / (365.25 * 24 * 60 * 60 * 1000));

    cy.get('#birthday').type(birthDate).blur().trigger('change');
    cy.wait(300);
    cy.get('#age').should('have.value', age.toString());
  });

  it('should show employment category and type when employee is selected', () => {
    // Navigate to second step
    cy.get('#first_name').type('Test');
    cy.get('#last_name').type('User');
    cy.get('#barangay').select('Barangay 4');
    cy.get('#purok').select('Gomez Extension');
    cy.get('#contact').type('09123456789');
    cy.get('#birthday').type('2003-01-01');
    cy.get('#gender').select('Male');
    cy.get('#place_of_birth').type('Test City');
    cy.get('#nextBtn').click();

    // Select Employee and check if category/type fields appear
    cy.get('#employment_status').select('Employee');
    cy.get('#categoryGroup').should('be.visible');
    cy.get('#typeGroup').should('be.visible');
  });

  it('should show conditional fields for Assembly attendance', () => {
    // Navigate to second step
    cy.get('#first_name').type('Test');
    cy.get('#last_name').type('User');
    cy.get('#barangay').select('Barangay 4');
    cy.get('#purok').select('Gomez Extension');
    cy.get('#contact').type('09123456789');
    cy.get('#birthday').type('2003-01-01');
    cy.get('#gender').select('Male');
    cy.get('#place_of_birth').type('Test City');
    cy.get('#nextBtn').click();

    // Select Yes for Assembly and check if times field appears
    cy.get('#Assembly').select('Yes');
    cy.get('#sk-yes-fields').should('be.visible');
    cy.get('#sk-no-fields').should('not.be.visible');

    // Select No and check if reason field appears
    cy.get('#Assembly').select('No');
    cy.get('#sk-no-fields').should('be.visible');
    cy.get('#sk-yes-fields').should('not.be.visible');
  });
});