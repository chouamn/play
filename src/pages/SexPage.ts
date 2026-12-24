import { expect, Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the SEX screen, the question about one person's sex. It is reached from the
// dashboard with the person's Start button.
// It holds the texts that tests compare with Excel (English).
// The question contains the person's name, filled from .env.uat:
// {FIRST_NAME_VALID_1} {MIDDLE_NAME_VALID_1} {LAST_NAME_VALID_1}. The same name must be typed on
// RESPONDENT, so use the "enters the first name" steps there, not the "generated" ones.
// The expected texts come from the screen. TO VERIFY against the 2027 spec, including the
// apostrophe in "'s sex?" (straight ' for now, it may be a curly ’).
// The question and the option labels use no screen text. The shared Help, Next and Close
// locators (from CommonPage) still use English text. TO VERIFY on UAT.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class SexPage {
  readonly firstRadio: Locator;
  readonly questionText: Locator;
  readonly maleOption: Locator;
  readonly femaleOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "SEX_Question_Text" text on the Sex page is displayed correctly
  // The shared elements (Help link, Previous and Next buttons, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the SEX screen, using the browser page we are given.
  // SexPage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The first radio button (Male), used to check the screen is displayed.
    // TO VERIFY on UAT: assumes a real radio button that is visible (not hidden behind a styled label).
    this.firstRadio = page.getByRole('radio').first();
    // The bold question, WITHOUT the Help link on the same line. TO VERIFY on UAT: assumes the
    // question is in its own element inside the <legend> of the radio group, next to the Help link.
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible label of the first radio button (Male). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.maleOption = page.locator('.form-check-label').nth(0);
    // The visible label of the second radio button (Female). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.femaleOption = page.locator('.form-check-label').nth(1);

    this.textElements = {
      SEX_Question_Text: this.questionText,
      SEX_Male_Option_Text: this.maleOption,
      SEX_Female_Option_Text: this.femaleOption,
      SEX_Help_Link_Text: common.helpLink,
      SEX_Previous_Button_Text: common.previousButton,
      SEX_Next_Button_Text: common.nextButton,
      SEX_Help_Title_Text: common.helpTitle,
      // The Excel file has no SEX_Help_Text row yet, so no scenario uses this one.
      SEX_Help_Text: common.helpBody,
      SEX_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Waits until the SEX screen is displayed: its first radio button is visible.
  // It uses no screen text, so it works in every language. It cannot tell SEX from another
  // screen with radio buttons; the text checks do that.
  async waitUntilLoaded(): Promise<void> {
    await expect(
      this.firstRadio,
      'The Sex page did not load: its first radio button is not visible'
    ).toBeVisible();
  }

  // Gives the element for one Excel row name, e.g. textElement('SEX_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Sex page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
