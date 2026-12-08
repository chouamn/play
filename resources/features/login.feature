@login @regression
Feature: ISR Login Screen Content Validation

  Scenario: ISR Login with a valid Census ID
    # Opens BASE_URL from resources/environment/.env.uat
    Given the responder is on the Census login page
    # "CENSUS_ID_VALID_1" is the NAME of the setting in .env.uat; the real ID stays hidden there
    When the responder enters the Census ID "CENSUS_ID_VALID_1"
    And the responder clicks the Login button
    # Passes when the CONFIRM page heading is visible
    Then the responder is navigated to the Confirm page

  Scenario Outline: ISR Login Screen Text Validation - <TextName>
    # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel
    Given the responder is on the Census login page
    Then the "<TextName>" text on the Login page is displayed correctly

    Examples:
      | TextName                          |
      | LOGIN_Welcome_Text                |
      | LOGIN_CensusId_Label_Text         |
      | LOGIN_Login_Button_Text           |
      | LOGIN_NoCensusId_Link_Text        |
      | LOGIN_Session_Notice_Text         |
      | LOGIN_FindCensusId_Link_Text      |
      | LOGIN_Browser_Warning_Text        |
      | LOGIN_Browser_Recommendation_Text |
