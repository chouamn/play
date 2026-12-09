@confirm @regression
Feature: ISR Confirm Screen Content Validation

  Scenario: ISR Confirm Screen Help Text Validation
    # Log in (same steps as login.feature)
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page

    # Help open/close steps are shared with verify_address.feature
    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    # "CONFIRM_Help_Text" is the Excel row (Screen column); the expected text stays in Excel
    And the responder validates the Help text "CONFIRM_Help_Text" in "EN"

    When the responder clicks the Close button on the Help modal popup
    Then the Help modal popup is closed
    And the responder is navigated back to the Confirm page

  @spanish
  Scenario Outline: ISR Confirm Screen Text Validation (Spanish) - <TextName>
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page
    When the responder switches the language to Spanish
    # "<TextName>" is the Excel row (Screen column); the ES row holds the expected Spanish text and bold
    Then the "<TextName>" text on the Confirm page is displayed correctly in Spanish

    Examples:
      | TextName                 |
      | CONFIRM_Question_Text    |
      | CONFIRM_Yes_Option_Text  |
      | CONFIRM_No_Option_Text   |
      | CONFIRM_Help_Link_Text   |
      | CONFIRM_Next_Button_Text |

  @spanish
  Scenario Outline: ISR Confirm Help Text Validation (Spanish) - <TextName>
    Given the responder is on the Census login page
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    Then the responder is navigated to the Confirm page
    When the responder switches the language to Spanish
    # Existing shared step that opens the Help pop-up (Help / Ayuda)
    And the responder clicks the Help tooltip
    Then the "<TextName>" text on the Confirm page is displayed correctly in Spanish

    Examples:
      | TextName                |
      | CONFIRM_Help_Title_Text |
      | CONFIRM_Help_Text       |
      | CONFIRM_Help_Close_Text |
