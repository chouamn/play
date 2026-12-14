import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the POPCOUNT screen, where the responder enters how many people live at the address.
// It holds the elements of the screen, the actions a user can do on it, and the texts that
// tests compare with Excel, in English.
// The question contains the fill {PARTIALADDRESS_VALID_1}: the address shown on screen,
// taken from .env.uat when the text is checked (see CommonPage.validateTextWithFills).
// The "Who should I include?" link, the Help pop-up and the Next button are in CommonPage, not here.
// The shared link, Next and Close locators (from CommonPage) still use English text.
// TO VERIFY on UAT: replace them with language-independent ones once the HTML is confirmed.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class PopcountPage {
  readonly popcountHeading: Locator;
  readonly numberOfPeopleInput: Locator;
  readonly questionText: Locator;
  readonly numberLabel: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "POPCOUNT_Question_Text" text on the Popcount page is displayed correctly
  // The shared elements (Who should I include? link, Next button, Help pop-up) come from CommonPage
  // and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the POPCOUNT screen, using the browser page we are given.
  // The link, the Next button and the Help pop-up are the same on every screen, so they come from CommonPage.
  constructor(private page: Page) {
    // PopcountPage makes its own CommonPage on the same browser page, so it finds the same elements.
    const common = new CommonPage(page);
    this.popcountHeading = page.getByRole('heading', { name: 'POPCOUNT', exact: true });
    this.numberOfPeopleInput = page.getByLabel('Number', { exact: true });

    // The bold question with the address, WITHOUT the "Who should I include?" link on the same line.
    // TO VERIFY on UAT: assumes the field sits in a <fieldset> whose <legend> holds the question in its own
    // child element (e.g. a <span>), with the link as an <a> or <button> beside it (like VERIFY ADDRESS).
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible <label> of the number field, found through its input, not through the label's English text.
    // TO VERIFY on UAT: assumes the field is wrapped in a Bootstrap "form-group" holding one <label> and the
    // input, and that the input has type="number" or inputmode="numeric".
    // If not, use the label's position instead: page.locator('form label').first().
    this.numberLabel = page.locator('.form-group')
      .filter({ has: page.locator('input[type="number"], input[inputmode="numeric"]') })
      .locator('label');

    this.textElements = {
      POPCOUNT_Question_Text: this.questionText,
      POPCOUNT_Number_Label_Text: this.numberLabel,
      POPCOUNT_WhoShouldIInclude_Link_Text: common.whoShouldIIncludeLink,
      POPCOUNT_Next_Button_Text: common.nextButton,
      POPCOUNT_Help_Text: common.helpBody,
      POPCOUNT_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('POPCOUNT_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Popcount page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }

  // Types the given number of people into the Number box.
  async enterNumberOfPeople(numberOfPeople: string): Promise<void> {
    await this.numberOfPeopleInput.fill(numberOfPeople);
  }
}
