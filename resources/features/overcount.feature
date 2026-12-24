@overcount @regression
Feature: ISR OVERCOUNT Screen Content Validation

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # The name and the address in the question come from .env.uat and belong to CENSUS_ID_VALID_1
  # (same _VALID_1 suffix). The name must be the name typed on RESPONDENT.
  # The expected texts come from the screen and are to be verified against the 2027 spec.
  # TO VERIFY on UAT: assumes OVERCOUNT comes directly after answering No on AIAN ORIGINS.
  Scenario Outline: ISR Overcount Screen Text Validation - <TextName>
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
    When the responder selects No
    And the responder clicks the Next button
    Then the responder is navigated to the Overcount page
    And the "<TextName>" text on the Overcount page is displayed correctly

    Examples:
      | TextName                            |
      | OVERCOUNT_Question_Text             |
      | OVERCOUNT_No_Option_Text            |
      | OVERCOUNT_Parent_Option_Text        |
      | OVERCOUNT_College_Option_Text       |
      | OVERCOUNT_Military_Option_Text      |
      | OVERCOUNT_Job_Option_Text           |
      | OVERCOUNT_NursingHome_Option_Text   |
      | OVERCOUNT_Jail_Option_Text          |
      | OVERCOUNT_Seasonal_Option_Text      |
      | OVERCOUNT_AnotherReason_Option_Text |
      | OVERCOUNT_Help_Link_Text            |
      | OVERCOUNT_Previous_Button_Text      |
      | OVERCOUNT_Next_Button_Text          |

  # The Help pop-up texts are checked after opening the Help pop-up on OVERCOUNT.
  Scenario Outline: ISR Overcount Help Pop-up Text Validation - <TextName>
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
    When the responder selects No
    And the responder clicks the Next button
    Then the responder is navigated to the Overcount page
    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the "<TextName>" text on the Overcount page is displayed correctly

    Examples:
      | TextName                  |
      | OVERCOUNT_Help_Title_Text |
      | OVERCOUNT_Help_Close_Text |
