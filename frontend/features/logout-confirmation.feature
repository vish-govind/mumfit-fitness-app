Feature: Logout Confirmation
  As a user,
  I want the app to ask for confirmation before logging me out
  So that I don't accidentally end my session.

  Background:
    Given I am logged in as "crystal"

  Scenario: User sees a confirmation dialog when clicking logout
    When I click the "Logout" button in the navbar
    Then I should see a confirmation dialog with the message "Are you sure you want to log out?"

  Scenario: User confirms logout
    When I click the "Logout" button in the navbar
    And I confirm the logout
    Then I should be redirected to the login page
    And I should no longer be logged in

  Scenario: User cancels logout
    When I click the "Logout" button in the navbar
    And I cancel the logout
    Then I should remain on the current page
    And I should still be logged in
