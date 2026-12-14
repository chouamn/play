import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the HOME screen, where the responder says if the home is owned, rented
// or occupied without rent. It holds the heading (used to check the screen is displayed)
// and the texts that tests compare with Excel (English).
// The question contains {PARTIALADDRESS_VALID_1}, filled from .env.uat, and ends with an
// en dash (–, U+2013) after one space.
// The question and the 4 option labels use no screen text. The heading and the shared
// Help, Previous, Next and Close locators (from CommonPage) still use English text or
// guessed attributes. TO VERIFY on UAT.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class HomePage {
  readonly homeHeading: Locator;
  readonly questionText: Locator;
  readonly ownedMortgageOption: Locator;
  readonly ownedFreeOption: Locator;
  readonly rentedOption: Locator;
  readonly occupiedNoRentOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "HOME_Question_Text" text on the Home page is displayed correctly
  // The shared elements (Help link, Previous and Next buttons, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the HOME screen, using the browser page we are given.
  // The Help link, the Previous and Next buttons and the Help pop-up are the same on every screen, so they come from CommonPage.
  // HomePage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    this.homeHeading = page.getByRole('heading', { name: 'HOME', exact: true });
    // The bold question, WITHOUT the Help link on the same line. TO VERIFY on UAT: assumes the
    // question is in its own element inside the <legend> of the radio group, next to the Help link.
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible labels of the 4 radio buttons, in screen order. TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.ownedMortgageOption = page.locator('.form-check-label').nth(0);
    // TO VERIFY on UAT: second "form-check-label".
    this.ownedFreeOption = page.locator('.form-check-label').nth(1);
    // TO VERIFY on UAT: third "form-check-label".
    this.rentedOption = page.locator('.form-check-label').nth(2);
    // TO VERIFY on UAT: fourth "form-check-label".
    this.occupiedNoRentOption = page.locator('.form-check-label').nth(3);

    this.textElements = {
      HOME_Question_Text: this.questionText,
      HOME_OwnedMortgage_Option_Text: this.ownedMortgageOption,
      HOME_OwnedFree_Option_Text: this.ownedFreeOption,
      HOME_Rented_Option_Text: this.rentedOption,
      HOME_OccupiedNoRent_Option_Text: this.occupiedNoRentOption,
      HOME_Help_Link_Text: common.helpLink,
      HOME_Previous_Button_Text: common.previousButton,
      HOME_Next_Button_Text: common.nextButton,
      HOME_Help_Title_Text: common.helpTitle,
      HOME_Help_Text: common.helpBody,
      HOME_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('HOME_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Home page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
