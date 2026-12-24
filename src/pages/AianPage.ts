import { expect, Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the AIAN ORIGINS screen, which asks if one person is American Indian or Alaska Native.
// It holds the texts that tests compare with Excel (English).
// The question contains the person's name, filled from .env.uat:
// {FIRST_NAME_VALID_1} {MIDDLE_NAME_VALID_1} {LAST_NAME_VALID_1}. The same name must be typed on RESPONDENT.
// NOT validated:
//   - the write-in box under the Yes option: it has no text to check
//   - italic text, such as the examples in the Yes option (only text, spacing and bold are checked)
// The expected texts come from the screen. TO VERIFY against the 2027 spec.
// The locators declared here use no screen text. The shared Help, Next and Close locators
// (from CommonPage) still use English text. TO VERIFY on UAT.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class AianPage {
  readonly firstRadio: Locator;
  readonly questionText: Locator;
  readonly noOption: Locator;
  readonly yesOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "AIAN_Question_Text" text on the AIAN page is displayed correctly
  // The shared elements (Help link, Previous and Next buttons, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the AIAN ORIGINS screen, using the browser page we are given.
  // AianPage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The first radio button (No comes first on this screen), used to check the screen is displayed.
    // TO VERIFY on UAT: assumes a real radio button that is visible (not hidden behind a styled label).
    this.firstRadio = page.getByRole('radio').first();
    // The bold question, WITHOUT the Help link on the same line. TO VERIFY on UAT: assumes the
    // question is in its own element inside the <legend> of the radio group, next to the Help link.
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible label of the first radio button (No). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.noOption = page.locator('.form-check-label').nth(0);
    // The WHOLE label of the second radio button: "Yes" and the italic examples.
    // TO VERIFY on UAT: assumes Bootstrap "form-check-label", with the examples inside the same label
    // and the write-in box outside it.
    this.yesOption = page.locator('.form-check-label').nth(1);

    this.textElements = {
      AIAN_Question_Text: this.questionText,
      AIAN_No_Option_Text: this.noOption,
      AIAN_Yes_Option_Text: this.yesOption,
      AIAN_Help_Link_Text: common.helpLink,
      AIAN_Previous_Button_Text: common.previousButton,
      AIAN_Next_Button_Text: common.nextButton,
      AIAN_Help_Title_Text: common.helpTitle,
      // The Excel file has no AIAN_Help_Text row yet, so no scenario uses this one.
      AIAN_Help_Text: common.helpBody,
      AIAN_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Waits until the AIAN ORIGINS screen is displayed: its first radio button is visible.
  // It uses no screen text, so it works in every language. It cannot tell this screen from
  // another one with radio buttons; the text checks do that.
  async waitUntilLoaded(): Promise<void> {
    await expect(
      this.firstRadio,
      'The AIAN page did not load: its first radio button is not visible'
    ).toBeVisible();
  }

  // Gives the element for one Excel row name, e.g. textElement('AIAN_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not an AIAN page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
