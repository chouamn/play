@verify @regression
Feature: ISR Verify Screen Content Validation

  Scenario: ISR Verify Screen Help Text Validation
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Yes and Next are on the CONFIRM screen
    When the responder selects Yes
    And the responder clicks the Next button
    # Passes when the VERIFY ADDRESS heading is visible
    Then the responder is navigated to the Verify page

    # Help open/close steps are shared with confirm.feature
    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    # "VERIFY_ADDRESS_Help_Text" is the Excel row (Screen column); the expected text stays in Excel
    And the responder validates the Help text "VERIFY_ADDRESS_Help_Text" in "EN"

    When the responder clicks the Close button on the Help modal popup
    Then the Help modal popup is closed
    And the responder is navigated back to the Verify page

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # A {KEY} in the Excel text is replaced by that key's value from .env.uat
  # ({PARTIALADDRESS_VALID_1} = the address of CENSUS_ID_VALID_1).
  Scenario Outline: ISR Verify Address Screen Text Validation - <TextName>
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Yes and Next are on the CONFIRM screen
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Verify page

    Then the "<TextName>" text on the Verify Address page is displayed correctly

    Examples:
      | TextName                            |
      | VERIFY_ADDRESS_Question_Before_Text |
      | VERIFY_ADDRESS_Help_Link_Text       |
      | VERIFY_ADDRESS_Yes_Option_Text      |
      | VERIFY_ADDRESS_No_Option_Text       |
      | VERIFY_ADDRESS_Next_Button_Text     |

  # The Help pop-up texts are checked after opening the pop-up on VERIFY ADDRESS.
  # VERIFY_ADDRESS_Help_Text is not listed here: the scenario above already checks it.
  Scenario Outline: ISR Verify Address Help Pop-up Text Validation - <TextName>
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Yes and Next are on the CONFIRM screen
    When the responder selects Yes
    And the responder clicks the Next button
    Then the responder is navigated to the Verify page

    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the "<TextName>" text on the Verify Address page is displayed correctly

    Examples:
      | TextName                       |
      | VERIFY_ADDRESS_Help_Title_Text |
      | VERIFY_ADDRESS_Help_Close_Text |
