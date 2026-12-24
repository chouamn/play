@dashboard @regression
Feature: ISR DASHBOARD Screen Content Validation

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # The expected texts come from the screen and are to be verified against the 2027 spec.
  # The progress bar at the top of the page is not validated.
  # The person's name is test data (entered on RESPONDENT) and is not validated.
  Scenario Outline: ISR Dashboard Screen Text Validation - <TextName>
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Verify page
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Respondent page
    When the responder enters a generated first name
    And the responder enters a generated middle name
    And the responder enters a generated last name
    And the responder enters a generated telephone number
    And the responder enters a generated email address
    And the responder clicks the Next button
    Then the responder is navigated to the Popcount page
    When the responder enters "1" as the number of people
    And the responder clicks the Next button
    Then the responder is navigated to the Undercount page
    When the responder selects No
    And the responder clicks the Next button
    Then the responder is navigated to the Home page
    When the responder selects the "Rented?" option
    And the responder clicks the Next button
    Then the responder is navigated to the Dashboard page
    And the "<TextName>" text on the Dashboard page is displayed correctly

    Examples:
      | TextName                                  |
      | DASHBOARD_HouseholdQuestions_Heading_Text |
      | DASHBOARD_PeopleQuestions_Heading_Text    |
      | DASHBOARD_Instruction_Text                |
      | DASHBOARD_Person_Instruction_Text         |
      | DASHBOARD_Start_Button_Text               |
      | DASHBOARD_AddPerson_Button_Text           |
      | DASHBOARD_FAQ_Link_Text                   |
      | DASHBOARD_Spanish_Link_Text               |
