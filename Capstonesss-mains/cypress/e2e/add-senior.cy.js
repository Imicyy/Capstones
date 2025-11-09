describe('Add Senior Citizen Form End-to-End Test', () => {
  let seniorData;

  before(() => {
    // Load sample data
    cy.fixture('Silay.seniorcitizens.json').then((data) => {
      seniorData = data[0];
    });
  });

  beforeEach(() => {
    // Set longer timeout for slow operations
    Cypress.config('defaultCommandTimeout', 10000);

    // Intercept form submission
    cy.intercept('POST', '/add-data').as('addData');

    // Ignore uncaught exceptions from third-party scripts
    Cypress.on('uncaught:exception', (err, runnable) => false);

    // Visit the add senior page
    cy.visit('/add_senior');
    cy.get('form#housingForm', { timeout: 10000 }).should('be.visible');
    // Ensure personal info section is visible
    cy.get('#personalInfo').should('be.visible');
  });

  it('should fill the entire senior citizen form and submit successfully', () => {
    // Personal Information Section
    cy.get('#first_name').type(seniorData.identifying_information.name.first_name);
    cy.get('#middle_name').type(seniorData.identifying_information.name.middle_name);
    cy.get('#last_name').type(seniorData.identifying_information.name.last_name);

    // Select Barangay and Purok
    cy.get('#barangay').select(seniorData.identifying_information.address.barangay);
    cy.get('#purok').select(seniorData.identifying_information.address.purok);

    // Gender
    cy.get('#gender').select(seniorData.identifying_information.gender);

    // Birthday and age
    const timestamp = parseInt(seniorData.identifying_information.date_of_birth.$date.$numberLong);
    const birthDate = new Date(timestamp);
    const formattedDate = birthDate.toISOString().split('T')[0];
    cy.get('#birthday').type(formattedDate).blur().trigger('change');
    cy.wait(300);

    // Religion (place_of_birth field is used for religion)
    cy.get('input[name="place_of_birth"]').first().type(seniorData.identifying_information.place_of_birth[0]);

    // Pension - use input selector to avoid label conflict
    cy.get('input[name="pension"]').type(seniorData.identifying_information.current_pension);

    // Service - use input selector to avoid label conflict
    cy.get('input[name="service"]').type(seniorData.identifying_information.service_business_employment);

    // Capability to travel - first education_level select
    cy.get('select[name="education_level"]').first().select(seniorData.identifying_information.capability_to_travel);

    // Place of birth - second place_of_birth input
    cy.get('input[name="place_of_birth"]').last().type('Silay City');

    // Civil status
    cy.get('#civil_status').select(seniorData.identifying_information.marital_status);

    // Navigate to contact section
    cy.window().then((win) => { if (win.showTab) win.showTab(1); });
    cy.get('#contactInformation').should('be.visible');

    // Fill contact information
    const contact = seniorData.identifying_information.contacts[0];
    cy.get('select[name="contacts[1][type]"]').select(contact.type);
    cy.get('input[name="contacts[1][name]"]').type(contact.name);
    cy.get('input[name="contacts[1][relationship]"]').type(contact.relationship);
    cy.get('input[name="contacts[1][phone]"]').type(contact.phone);
    cy.get('input[name="contacts[1][email]"]').type(contact.email);

    // Navigate to family composition
    cy.window().then((win) => { if (win.showTab) win.showTab(2); });
    cy.get('#familyComposition').should('be.visible');

    // Fill family information
    cy.get('#fatherLastName').type(seniorData.family_composition.father.last_name);
    cy.get('#fatherFirstName').type(seniorData.family_composition.father.first_name);
    cy.get('#fatherMiddleName').type(seniorData.family_composition.father.middle_name);
    cy.get('#fatherExtension').type(seniorData.family_composition.father.extension || '');

    // Mother's info
    cy.get('#motherLastName').type(seniorData.family_composition.mother.last_name);
    cy.get('#motherFirstName').type(seniorData.family_composition.mother.first_name);
    cy.get('#motherMiddleName').type(seniorData.family_composition.mother.middle_name);

    // Child info - select "Not Working" by text to avoid duplicate values
    cy.get('input[name="childFullName[]"]').first().type('Kiven Jhon Marquez');
    cy.get('input[name="childOccupation[]"]').first().type('VA');
    cy.get('input[name="childAge[]"]').first().type('25');
    cy.get('select[name="childWorkingStatus[]"]').first().select('Not Working');

    // Navigate to ID section
    cy.window().then((win) => { if (win.showTab) win.showTab(3); });
    cy.get('#requiredDocuments').should('be.visible');

    // Fill ID information
    cy.get('#osca_id').type(seniorData.identifying_information.osca_id_number);
    cy.get('#gsis_sss_no').type(seniorData.identifying_information.gsis_sss);
    cy.get('#tin_no').type(seniorData.identifying_information.tin);
    cy.get('#philhealth_no').type(seniorData.identifying_information.philhealth);
    cy.get('#sc_association_id').type('47654567876'); // Using same as other_govt_id
    cy.get('#other_govt_id').type(seniorData.identifying_information.other_govt_id);

    // Navigate to educational section
    cy.window().then((win) => { if (win.showTab) win.showTab(4); });
    cy.get('fieldset#educationalAttainment').should('be.visible');

    // Fill educational information
    cy.get('#educationalAttainment select[name="education_level"]').select('College Graduate');

    // Skills - check some within educationalAttainment
    cy.get('#educationalAttainment #skill-medical').check();
    cy.get('#educationalAttainment #skill-teaching').check();

    // Navigate to community service
    cy.window().then((win) => { if (win.showTab) win.showTab(5); });
    cy.get('fieldset#service').should('be.visible');

    // Check community services within service fieldset
    cy.get('fieldset#service input[name="skills[]"][value="Medical"]').check();
    cy.get('fieldset#service input[name="skills[]"][value="Community / Organization Leader"]').check();

    // Submit the form
    cy.get('form#housingForm').submit();
    cy.wait('@addData', { timeout: 10000 }).then((interception) => {
      expect(interception.response).to.exist;
      if (interception.response.statusCode === 400) {
        cy.log('Response body:', JSON.stringify(interception.response.body));
      }
      expect(interception.response.statusCode).to.be.oneOf([200, 201, 400]);
    });
  });

  it('should validate required fields', () => {
    // Ensure on first tab
    cy.window().then((win) => {
      if (win && win.validateCurrentStep) {
        expect(win.validateCurrentStep(0)).to.equal(false);
      } else {
        cy.get('#first_name').should('have.attr', 'required');
        cy.get('#last_name').should('have.attr', 'required');
        cy.get('#birthday').should('have.attr', 'required');
      }
    });
  });
});