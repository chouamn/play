@popcount @regression
Feature: ISR POPCOUNT Screen Content Validation

  Scenario: ISR POPCOUNT Screen Number of People and Help Text Validation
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
    And the responder clicks the Who should I include link
    Then the Help modal popup is displayed
    And the responder validates the Help text "POPCOUNT_Help_Text" in "EN"
    When the responder clicks the Close button on the Help modal popup
    Then the Help modal popup is closed
    And the responder is navigated back to the Popcount page

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # {PARTIALADDRESS_VALID_1} in the Excel text is filled from .env.uat and belongs to CENSUS_ID_VALID_1.
  Scenario Outline: ISR Popcount Screen Text Validation - <TextName>
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Yes and Next on CONFIRM, then Yes and Next on VERIFY ADDRESS
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Verify page
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Respondent page

    # Fill in RESPONDENT, then Next
    When the responder enters a generated first name
    And the responder enters a generated middle name
    And the responder enters a generated last name
    And the responder enters a generated telephone number
    And the responder enters a generated email address
    And the responder clicks the Next button
    Then the responder is navigated to the Popcount page

    Then the "<TextName>" text on the Popcount page is displayed correctly

    Examples:
      | TextName                             |
      | POPCOUNT_Question_Text               |
      | POPCOUNT_Number_Label_Text           |
      | POPCOUNT_WhoShouldIInclude_Link_Text |
      | POPCOUNT_Next_Button_Text            |

  # The Help pop-up texts are checked after opening the "Who should I include?" pop-up on POPCOUNT.
  Scenario Outline: ISR Popcount Help Pop-up Text Validation - <TextName>
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Yes and Next on CONFIRM, then Yes and Next on VERIFY ADDRESS
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Verify page
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Respondent page

    # Fill in RESPONDENT, then Next
    When the responder enters a generated first name
    And the responder enters a generated middle name
    And the responder enters a generated last name
    And the responder enters a generated telephone number
    And the responder enters a generated email address
    And the responder clicks the Next button
    Then the responder is navigated to the Popcount page

    When the responder clicks the Who should I include link
    Then the Help modal popup is displayed
    And the "<TextName>" text on the Popcount page is displayed correctly

    Examples:
      | TextName                 |
      | POPCOUNT_Help_Close_Text |
