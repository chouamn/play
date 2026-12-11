import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the VERIFY ADDRESS screen, the screen after CONFIRM.
// It holds the heading (used to check the screen is displayed) and the texts that
// tests compare with Excel, in English.
// The question contains the fill {PARTIALADDRESS_VALID_1}: the address shown on screen,
// taken from .env.uat when the text is checked (see CommonPage.validateTextWithFills).
// The question and the Yes/No labels use no screen text.
// The heading and the shared Help, Close and Next locators (from CommonPage) still use
// English text. TO VERIFY on UAT: replace them with language-independent ones once the HTML is confirmed.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class VerifyAddressPage {
  readonly verifyAddressHeading: Locator;
  readonly questionText: Locator;
  readonly yesOption: Locator;
  readonly noOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "VERIFY_ADDRESS_Question_Before_Text" text on the Verify Address page is displayed correctly
  // The shared elements (Help link, Next button, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the VERIFY ADDRESS screen, using the browser page we are given.
  // The Help link, the Next button and the Help pop-up are the same on every screen, so they come from CommonPage.
  constructor(private page: Page) {
    // VerifyAddressPage makes its own CommonPage on the same browser page, so it finds the same shared elements.
    const common = new CommonPage(page);
    // The screen heading. TO VERIFY on UAT: found by its English text "VERIFY ADDRESS".
    this.verifyAddressHeading = page.getByRole('heading', { name: 'VERIFY ADDRESS', exact: true });
    // The bold question with the address, WITHOUT the Help link on the same line.
    // TO VERIFY on UAT: assumes the question is the <legend> of the radio group, that the question text
    // sits in its own child element (e.g. a <span>) and that the Help link is an <a> or <button> beside it.
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible label of the Yes radio button (H_OCC_CODE = 1).
    // TO VERIFY on UAT: assumes Bootstrap "form-check" blocks, each holding the radio input
    // (name containing "H_OCC_CODE") and its "form-check-label". If not, use .form-check-label nth(0) like ConfirmPage.
    this.yesOption = page.locator('.form-check')
      .filter({ has: page.locator('input[name*="H_OCC_CODE"][value="1"]') })
      .locator('.form-check-label');
    // The visible label of the No radio button (H_OCC_CODE = 0).
    // TO VERIFY on UAT: same assumption as Yes. If not, use .form-check-label nth(1) like ConfirmPage.
    this.noOption = page.locator('.form-check')
      .filter({ has: page.locator('input[name*="H_OCC_CODE"][value="0"]') })
      .locator('.form-check-label');

    this.textElements = {
      VERIFY_ADDRESS_Question_Before_Text: this.questionText,
      VERIFY_ADDRESS_Yes_Option_Text: this.yesOption,
      VERIFY_ADDRESS_No_Option_Text: this.noOption,
      VERIFY_ADDRESS_Help_Link_Text: common.helpLink,
      VERIFY_ADDRESS_Next_Button_Text: common.nextButton,
      VERIFY_ADDRESS_Help_Title_Text: common.helpTitle,
      VERIFY_ADDRESS_Help_Text: common.helpBody,
      VERIFY_ADDRESS_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('VERIFY_ADDRESS_Question_Before_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Verify Address page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
