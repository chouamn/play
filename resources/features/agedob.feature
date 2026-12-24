@agedob @regression
Feature: ISR AGEDOB Screen Content Validation

  # "<TextName>" is the Excel row (Screen column); the expected text and bold stay in Excel.
  # The name in the question comes from .env.uat and must be the name typed on RESPONDENT
  # (same _VALID_1 suffix).
  # The option lists of the dropdowns and the calculated age are not validated.
  # The expected texts come from the screen and are to be verified against the 2027 spec.
  Scenario Outline: ISR Agedob Screen Text Validation - <TextName>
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
    And the "<TextName>" text on the Agedob page is displayed correctly

    Examples:
      | TextName                    |
      | AGEDOB_Question_Text        |
      | AGEDOB_DoNotKnow_Link_Text  |
      | AGEDOB_Month_Label_Text     |
      | AGEDOB_Day_Label_Text       |
      | AGEDOB_Year_Label_Text      |
      | AGEDOB_Age_Instruction_Text |
      | AGEDOB_Age_Label_Text       |
      | AGEDOB_Years_Suffix_Text    |
      | AGEDOB_Previous_Button_Text |
      | AGEDOB_Next_Button_Text     |

  # The option selected at first in the Month, Day and Year dropdowns.
  Scenario Outline: ISR Agedob Dropdown Text Validation - <TextName>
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
    And the "<TextName>" dropdown on the Agedob page shows the correct text

    Examples:
      | TextName                 |
      | AGEDOB_Month_Select_Text |
      | AGEDOB_Day_Select_Text   |
      | AGEDOB_Year_Select_Text  |
