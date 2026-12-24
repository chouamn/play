@aian @regression
Feature: ISR AIAN ORIGINS Screen Content Validation

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # The name in the question comes from .env.uat and must be the name typed on RESPONDENT
  # (same _VALID_1 suffix).
  # The expected texts come from the screen and are to be verified against the 2027 spec.
  Scenario Outline: ISR AIAN Screen Text Validation - <TextName>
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
    When the responder enters the first name "FIRST_NAME_VALID_1"
    And the responder enters the middle name "MIDDLE_NAME_VALID_1"
    And the responder enters the last name "LAST_NAME_VALID_1"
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
    When the responder clicks the Start button for the first person
    Then the responder is navigated to the Sex page
    When the responder selects the "Male" option
    And the responder clicks the Next button
    Then the responder is navigated to the Agedob page
    When the responder selects a date of birth
    And the responder clicks the Next button
    Then the responder is navigated to the AIAN page
    And the "<TextName>" text on the AIAN page is displayed correctly

    Examples:
      | TextName                  |
      | AIAN_Question_Text        |
      | AIAN_No_Option_Text       |
      | AIAN_Yes_Option_Text      |
      | AIAN_Help_Link_Text       |
      | AIAN_Previous_Button_Text |
      | AIAN_Next_Button_Text     |

  # The Help pop-up texts are checked after opening the Help pop-up on AIAN ORIGINS.
  Scenario Outline: ISR AIAN Help Pop-up Text Validation - <TextName>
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
    When the responder enters the first name "FIRST_NAME_VALID_1"
    And the responder enters the middle name "MIDDLE_NAME_VALID_1"
    And the responder enters the last name "LAST_NAME_VALID_1"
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
    When the responder clicks the Start button for the first person
    Then the responder is navigated to the Sex page
    When the responder selects the "Male" option
    And the responder clicks the Next button
    Then the responder is navigated to the Agedob page
    When the responder selects a date of birth
    And the responder clicks the Next button
    Then the responder is navigated to the AIAN page
    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the "<TextName>" text on the AIAN page is displayed correctly

    Examples:
      | TextName             |
      | AIAN_Help_Title_Text |
      | AIAN_Help_Close_Text |
