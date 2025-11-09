describe('OSCA Admin Dashboard', () => {
  beforeEach(() => {
    // Prevent Chart/Canvas/third-party errors from failing tests
    cy.on('uncaught:exception', (err) => {
      if (err.message && (err.message.includes('getContext') || err.message.includes('Chart') || err.message.includes('esri') || err.message.includes('ArcGIS'))) {
        return false;
      }
    });

    // Login as Admin
    cy.visit('/')
    cy.get('[name="email"]').type('Admin_001@gmail.com')
    cy.get('[name="password"]').type('Admin_123')
    cy.get('button[type="submit"]').click()

    // Wait for login to complete - should redirect to admin dashboard
    cy.url({ timeout: 10000 }).should('include', '/index')

    // Navigate to OSCA admin analytics page
    cy.visit('/Analytics')
  })

  it('should load the OSCA admin dashboard', () => {
    cy.url().should('include', '/Analytics')
    cy.contains('OSCA TABLE', { timeout: 10000 }).should('be.visible')
    cy.get('.stats-overview', { timeout: 10000 }).should('be.visible')
    cy.get('.table-container', { timeout: 10000 }).should('be.visible')
    cy.get('#dataTable', { timeout: 10000 }).should('be.visible')
  })

  it('should display statistics overview cards', () => {
    cy.wait(3000)
    cy.get('.stat-card').should('have.length', 3)
    cy.contains('Total Barangays').should('be.visible')
    cy.contains('Total OSCA Count').should('be.visible')
    cy.contains('Average per Barangay').should('be.visible')
  })

  it('should display the barangay OSCA table', () => {
    cy.contains('Barangay OSCA Table').should('be.visible')
    cy.get('#dataTable thead th').should('contain', 'Barangay Name')
    cy.get('#dataTable thead th').should('contain', 'OSCA Count')
    cy.get('#dataTable thead th').should('contain', 'Action')

    // Check if table has data rows
    cy.get('#dataTable tbody tr').should('have.length.greaterThan', 0)
  })

  it('should have functional search functionality', () => {
    cy.get('#searchInput').should('be.visible').clear().type('Barangay 1')

    // Wait for search to filter results
    cy.wait(1000)

    // Check if results are filtered (either shows results or no results message)
    cy.get('body').then($body => {
      if ($body.find('#dataTable tbody tr').length > 0) {
        cy.get('#dataTable tbody tr').each($row => {
          cy.wrap($row).should('contain', 'Barangay 1')
        })
      } else {
        cy.get('#noResults').should('be.visible')
      }
    })

    // Clear search
    cy.get('#searchInput').clear()
    cy.wait(1000)
    cy.get('#dataTable tbody tr').should('have.length.greaterThan', 0)
  })

  it('should display pagination controls', () => {
    // Check if pagination exists
    cy.get('body').then($body => {
      if ($body.find('#pagination').length > 0) {
        cy.get('#pagination').should('be.visible')
        cy.get('#paginationInfo').should('be.visible')
        cy.get('#paginationControls').should('be.visible')
      } else {
        cy.log('Pagination not present - all data fits on one page')
      }
    })
  })

  it('should open chart modal when action button is clicked (if available)', () => {
    // Check if action buttons exist and click the first one
    cy.get('body').then($body => {
      const actionButtons = $body.find('#dataTable tbody tr td:last-child button, #dataTable tbody tr td:last-child a')
      if (actionButtons.length > 0) {
        cy.get('#dataTable tbody tr:first td:last-child button, #dataTable tbody tr:first td:last-child a').first().click()

        // Check if modal opens
        cy.get('#chartModal').should('be.visible')
        cy.get('#modalTitle').should('be.visible')
        cy.get('#pieChart').should('be.visible')

        // Close modal
        cy.get('.close').click()
        cy.get('#chartModal').should('not.be.visible')
      } else {
        cy.log('No action buttons available to test modal functionality')
      }
    })
  })

  it('should switch between chart and table view inside modal (if modal exists)', () => {
    cy.get('body').then($body => {
      const actionButtons = $body.find('#dataTable tbody tr td:last-child button, #dataTable tbody tr td:last-child a')
      if (actionButtons.length > 0) {
        cy.get('#dataTable tbody tr:first td:last-child button, #dataTable tbody tr:first td:last-child a').first().click()

        // Test chart type switching
        cy.get('body').then($modalBody => {
          if ($modalBody.find('.chart-type-btn').length > 0) {
            // Switch to table view
            cy.contains('Table View').click()
            cy.get('#tableContainer').should('be.visible')
            cy.get('#chartContainer').should('not.be.visible')

            // Switch back to chart view
            cy.contains('Donut Chart').click()
            cy.get('#chartContainer').should('be.visible')
            cy.get('#tableContainer').should('not.be.visible')
          } else {
            cy.log('Chart type buttons not available')
          }
        })

        // Close modal
        cy.get('.close').click()
      } else {
        cy.log('No modal to test chart switching')
      }
    })
  })

  it('should have view map button in navigation', () => {
    cy.contains('View Map Senior').should('be.visible')
    cy.get('#addSeniorBtn').should('have.attr', 'href', '/Maps')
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
    cy.url({ timeout: 10000 }).should('not.include', '/Analytics')
    cy.get('[name="email"]').should('be.visible')
  })

  it('should handle no search results gracefully', () => {
    // Search for something that doesn't exist
    cy.get('#searchInput').clear().type('nonexistent barangay xyz123')

    // Wait for search
    cy.wait(2000)

    // Check for no results message
    cy.get('body').then($body => {
      if ($body.find('#noResults').length > 0) {
        cy.get('#noResults').should('be.visible')
        cy.get('#noResults').should('contain', 'No results found')
      } else {
        // If no dedicated no results element, check if table is empty
        cy.get('#dataTable tbody tr').should('have.length', 0)
      }
    })

    // Clear search to restore results
    cy.get('#searchInput').clear()
    cy.wait(1000)
    cy.get('#dataTable tbody tr').should('have.length.greaterThan', 0)
  })
})