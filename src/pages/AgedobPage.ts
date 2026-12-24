import { expect, Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the AGEDOB screen (age and date of birth of one person), shown after SEX.
// It holds the texts that tests compare with Excel (English).
// The question contains the person's name, filled from .env.uat:
// {FIRST_NAME_VALID_1} {MIDDLE_NAME_VALID_1} {LAST_NAME_VALID_1}. The same name must be typed on RESPONDENT.
// NOT validated:
//   - the option lists of the Month, Day and Year dropdowns (only the option selected at first, "-Select-")
//   - the age that the screen calculates
//   - italic text (only text, spacing and bold are checked)
// The expected texts come from the screen. TO VERIFY against the 2027 spec, including the
// apostrophe in "'s date of birth?" (straight ' for now, it may be a curly ’).
// The locators declared here use no screen text. The shared Next locator (from CommonPage)
// still uses English text. TO VERIFY on UAT.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class AgedobPage {
  readonly questionText: Locator;
  readonly doNotKnowLink: Locator;
  readonly monthSelect: Locator;
  readonly daySelect: Locator;
  readonly yearSelect: Locator;
  readonly monthLabel: Locator;
  readonly dayLabel: Locator;
  readonly yearLabel: Locator;
  readonly ageInstruction: Locator;
  readonly ageInput: Locator;
  readonly ageLabel: Locator;
  readonly yearsSuffix: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "AGEDOB_Question_Text" text on the Agedob page is displayed correctly
  // The shared Previous and Next buttons come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Links the 3 "-Select-" rows to their dropdown (the whole <select>).
  // Used by the step: Then the "AGEDOB_Month_Select_Text" dropdown on the Agedob page shows the correct text
  private readonly selectElements: Record<string, Locator>;

  // Finds the elements of the AGEDOB screen, using the browser page we are given.
  // AgedobPage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The bold question, WITHOUT the link under it. TO VERIFY on UAT: assumes the question is the
    // first <legend>, and that the "I do not know the date of birth." link is outside it.
    this.questionText = page.locator('legend').first();
    // TO VERIFY on UAT: assumes it is the first link or button after the question.
    this.doNotKnowLink = this.questionText.locator('xpath=following::*[self::a or self::button][1]');

    // The 3 dropdowns. TO VERIFY on UAT: assumes real <select> elements, in the order Month, Day,
    // Year, with no other <select> before them, and "-Select-" as a real <option> selected at first.
    this.monthSelect = page.locator('select').nth(0);
    this.daySelect = page.locator('select').nth(1);
    this.yearSelect = page.locator('select').nth(2);
    // The label of each dropdown, found through the dropdown's id.
    // TO VERIFY on UAT (all three): assumes <label for="..."> holds the id of the <select>.
    this.monthLabel = page.locator('xpath=//label[@for=(//select)[1]/@id]');
    this.dayLabel = page.locator('xpath=//label[@for=(//select)[2]/@id]');
    this.yearLabel = page.locator('xpath=//label[@for=(//select)[3]/@id]');
    // The whole line "Verify or enter...", as one element.
    // TO VERIFY on UAT: assumes one <p> that has both a bold and an italic part inside.
    this.ageInstruction = page
      .locator('p:has(:is(strong, b, .fw-bold, .font-weight-bold)):has(:is(em, i, .fst-italic, .font-italic))')
      .first();
    // TO VERIFY on UAT: assumes the age box is the first visible <input> after the Year dropdown.
    this.ageInput = this.yearSelect.locator('xpath=following::input[not(@type="hidden")][1]');
    // The label of the age box, found through the box's id.
    // TO VERIFY on UAT: assumes <label for="..."> holds the id of the age <input>.
    this.ageLabel = page.locator('xpath=//label[@for=(//select)[3]/following::input[not(@type="hidden")][1]/@id]');
    // The word "years" beside the age box.
    // TO VERIFY on UAT: assumes it is the element directly after the <input> (Bootstrap input-group addon).
    this.yearsSuffix = this.ageInput.locator('xpath=following-sibling::*[1]');

    this.textElements = {
      AGEDOB_Question_Text: this.questionText,
      AGEDOB_DoNotKnow_Link_Text: this.doNotKnowLink,
      AGEDOB_Month_Label_Text: this.monthLabel,
      AGEDOB_Day_Label_Text: this.dayLabel,
      AGEDOB_Year_Label_Text: this.yearLabel,
      AGEDOB_Age_Instruction_Text: this.ageInstruction,
      AGEDOB_Age_Label_Text: this.ageLabel,
      AGEDOB_Years_Suffix_Text: this.yearsSuffix,
      AGEDOB_Previous_Button_Text: common.previousButton,
      AGEDOB_Next_Button_Text: common.nextButton,
    };

    this.selectElements = {
      AGEDOB_Month_Select_Text: this.monthSelect,
      AGEDOB_Day_Select_Text: this.daySelect,
      AGEDOB_Year_Select_Text: this.yearSelect,
    };
  }

  // Waits until the AGEDOB screen is displayed: the Month dropdown is visible.
  // It uses no screen text, so it works in every language.
  async waitUntilLoaded(): Promise<void> {
    await expect(
      this.monthSelect,
      'The Agedob page did not load: the Month dropdown is not visible'
    ).toBeVisible();
  }

  // Selects January 1, 1990 as the date of birth, to go past this screen.
  // Month and day are selected by position (0 is "-Select-", so 1 is January and day 1), because
  // the month names change with the language. The year is selected by its number, which is the
  // same in every language; its position would change as years are added to the list.
  // TO VERIFY on UAT: assumes "-Select-" is the first option of each list, and that the Year
  // option has 1990 as its value or its text.
  async selectDateOfBirth(): Promise<void> {
    await this.monthSelect.selectOption({ index: 1 });
    await this.daySelect.selectOption({ index: 1 });
    await this.yearSelect.selectOption('1990');
  }

  // Gives the element for one Excel row name, e.g. textElement('AGEDOB_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not an Agedob page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }

  // Gives the dropdown for one Excel row name, e.g. selectElement('AGEDOB_Month_Select_Text').
  // An unknown name stops the test and lists the names that are allowed.
  selectElement(excelRow: string): Locator {
    const element = this.selectElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not an Agedob page dropdown. Allowed names: ${Object.keys(this.selectElements).join(', ')}`
      );
    }
    return element;
  }
}
