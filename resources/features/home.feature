@home @regression
Feature: ISR HOME Screen Content Validation

  Scenario: ISR HOME Screen Tenure Selection and Help Text Validation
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
    And the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the responder validates the Help text "HOME_Help_Text" in "EN"
    When the responder clicks the Close button on the Help modal popup
    Then the Help modal popup is closed
    And the responder is navigated back to the Home page

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # {PARTIALADDRESS_VALID_1} is filled from .env.uat and belongs to CENSUS_ID_VALID_1.
  # The expected texts come from the screen and are to be verified against the 2027 spec.
  Scenario Outline: ISR Home Screen Text Validation - <TextName>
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
    Then the "<TextName>" text on the Home page is displayed correctly

    Examples:
      | TextName                        |
      | HOME_Question_Text              |
      | HOME_OwnedMortgage_Option_Text  |
      | HOME_OwnedFree_Option_Text      |
      | HOME_Rented_Option_Text         |
      | HOME_OccupiedNoRent_Option_Text |
      | HOME_Help_Link_Text             |
      | HOME_Previous_Button_Text       |
      | HOME_Next_Button_Text           |

  # The Help pop-up texts are checked after opening the Help pop-up on HOME.
  Scenario Outline: ISR Home Help Pop-up Text Validation - <TextName>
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
    And the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    Then the "<TextName>" text on the Home page is displayed correctly

    Examples:
      | TextName             |
      | HOME_Help_Title_Text |
      | HOME_Help_Close_Text |
