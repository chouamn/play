import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the CONFIRM screen, the first screen after login.
// It holds the heading (used to check the screen is displayed) and the texts that
// tests compare with Excel, in English and in Spanish.
// The question and the Yes/No labels use no screen text, so they work in both languages.
// The heading and the shared Help, Close and Next locators (from CommonPage) still use
// English text. TO VERIFY on UAT: they may not be found once the site is in Spanish.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class ConfirmPage {
  readonly confirmHeading: Locator;
  readonly questionText: Locator;
  readonly yesOption: Locator;
  readonly noOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "CONFIRM_Question_Text" text on the Confirm page is displayed correctly in Spanish
  // The shared elements (Help link, Next button, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the CONFIRM screen, using the browser page we are given.
  // The Help link, the Next button and the Help pop-up are the same on every screen, so they come from CommonPage.
  // ConfirmPage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The screen heading. TO VERIFY on UAT: found by its English text "CONFIRM".
    this.confirmHeading = page.getByRole('heading', { name: 'CONFIRM', exact: true });
    // The bold question above the address. TO VERIFY on UAT: assumes the question is the <legend> of the radio group.
    this.questionText = page.locator('legend');
    // The visible label of the first radio button (Yes / Sí). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.yesOption = page.locator('.form-check-label').nth(0);
    // The visible label of the second radio button (No). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.noOption = page.locator('.form-check-label').nth(1);

    this.textElements = {
      CONFIRM_Question_Text: this.questionText,
      CONFIRM_Yes_Option_Text: this.yesOption,
      CONFIRM_No_Option_Text: this.noOption,
      CONFIRM_Help_Link_Text: common.helpLink,
      CONFIRM_Next_Button_Text: common.nextButton,
      CONFIRM_Help_Title_Text: common.helpTitle,
      CONFIRM_Help_Text: common.helpBody,
      CONFIRM_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('CONFIRM_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Confirm page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
