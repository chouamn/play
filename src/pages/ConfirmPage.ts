import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the CONFIRM screen, the first screen after login.
// It holds the heading (used to check the screen is displayed) and the texts that
// tests compare with Excel, in English and in Spanish.
// No locator here uses screen text, so the same locator works in both languages.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class ConfirmPage {
  readonly confirmHeading: Locator;
  readonly questionText: Locator;
  readonly yesOption: Locator;
  readonly noOption: Locator;
  readonly helpLink: Locator;
  readonly nextButton: Locator;
  readonly helpTitle: Locator;
  readonly helpBody: Locator;
  readonly helpCloseButton: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "CONFIRM_Question_Text" text on the Confirm page is displayed correctly in Spanish
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the CONFIRM screen, using the browser page we are given.
  // The Help link and the Help pop-up are the same on every screen, so they come from CommonPage.
  constructor(private readonly page: Page, common: CommonPage) {
    // The screen heading. It reads "CONFIRM" in English and in Spanish.
    this.confirmHeading = page.getByRole('heading', { name: 'CONFIRM', exact: true });
    // The bold question above the address. TO VERIFY on UAT: assumes the question is the <legend> of the radio group.
    this.questionText = page.locator('legend');
    // The visible label of the first radio button (Yes / Sí). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.yesOption = page.locator('.form-check-label').nth(0);
    // The visible label of the second radio button (No). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.noOption = page.locator('.form-check-label').nth(1);
    // The Help link next to the question (Help / Ayuda), shared with every screen.
    this.helpLink = common.helpLink;
    // The Next button (Next / Siguiente). TO VERIFY on UAT: assumes it is the only submit button on the screen.
    this.nextButton = page.locator('button[type="submit"]');
    // The title of the Help pop-up (Help / Ayuda), shared with every screen.
    this.helpTitle = common.helpTitle;
    // The text inside the Help pop-up, shared with every screen.
    this.helpBody = common.helpBody;
    // The Close button at the bottom of the Help pop-up (Close / Cerrar), shared with every screen.
    this.helpCloseButton = common.helpCloseButton;

    this.textElements = {
      CONFIRM_Question_Text: this.questionText,
      CONFIRM_Yes_Option_Text: this.yesOption,
      CONFIRM_No_Option_Text: this.noOption,
      CONFIRM_Help_Link_Text: this.helpLink,
      CONFIRM_Next_Button_Text: this.nextButton,
      CONFIRM_Help_Title_Text: this.helpTitle,
      CONFIRM_Help_Text: this.helpBody,
      CONFIRM_Help_Close_Text: this.helpCloseButton,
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
