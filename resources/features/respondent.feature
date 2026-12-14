@respondent @regression
Feature: ISR Respondent Screen Content Validation

  Scenario: ISR Respondent Screen Contact Details and Help Text Validation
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
    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the responder validates the Help text "RESPONDENT_Help_Text" in "EN"
    When the responder clicks the Close button on the Help modal popup
    Then the Help modal popup is closed
    And the responder is navigated back to the Respondent page
    And the responder clicks the Next button

  # "<TextName>" is the Excel row (Screen column); the expected texts come from the screen
  # and are to be verified against the 2027 spec.
  Scenario Outline: ISR Respondent Screen Text Validation - <TextName>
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

    Then the "<TextName>" text on the Respondent page is displayed correctly

    Examples:
      | TextName                         |
      | RESPONDENT_Question_Text         |
      | RESPONDENT_Instruction_Text      |
      | RESPONDENT_FirstName_Label_Text  |
      | RESPONDENT_MiddleName_Label_Text |
      | RESPONDENT_LastName_Label_Text   |
      | RESPONDENT_Telephone_Label_Text  |
      | RESPONDENT_Email_Label_Text      |
      | RESPONDENT_Help_Link_Text        |
      | RESPONDENT_Next_Button_Text      |

  # "<TextName>" is the Excel row (Screen column); the expected texts come from the screen
  # and are to be verified against the 2027 spec.
  # The Help pop-up texts are checked after opening the pop-up on RESPONDENT.
  # RESPONDENT_Help_Text is not listed here: the first scenario already checks it.
  Scenario Outline: ISR Respondent Help Pop-up Text Validation - <TextName>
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

    When the responder clicks the Help tooltip
    Then the Help modal popup is displayed
    And the "<TextName>" text on the Respondent page is displayed correctly

    Examples:
      | TextName                   |
      | RESPONDENT_Help_Title_Text |
      | RESPONDENT_Help_Close_Text |
