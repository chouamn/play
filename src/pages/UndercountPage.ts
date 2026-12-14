import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the UNDERCOUNT screen, where the responder says if anyone else lives at the address.
// It holds the elements of the screen, the actions a user can do on it, and the texts that
// tests compare with Excel, in English.
// The question contains the fill {PARTIALADDRESS_VALID_1}: the address shown on screen,
// taken from .env.uat when the text is checked (see CommonPage.validateTextWithFills).
// The names under "The names listed so far are:" are generated test data and are not validated against Excel.
// The Previous button is screen-specific for now, so it is declared here and not in CommonPage.
// The Yes/No radios, the "Who should I include?" link, the Help pop-up and the Next button are in CommonPage.
// The shared link, Next and Close locators (from CommonPage) still use English text.
// TO VERIFY on UAT: replace them with language-independent ones once the HTML is confirmed.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class UndercountPage {
  readonly undercountHeading: Locator;
  readonly introText: Locator;
  readonly forExampleText: Locator;
  readonly examplesList: Locator;
  readonly namesListedLabel: Locator;
  readonly questionText: Locator;
  readonly yesOption: Locator;
  readonly noOption: Locator;
  readonly previousButton: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "UNDERCOUNT_Question_Text" text on the Undercount page is displayed correctly
  // The shared elements (Who should I include? link, Next button, Help pop-up) come from CommonPage
  // and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the UNDERCOUNT screen, using the browser page we are given.
  // The link, the Next button and the Help pop-up are the same on every screen, so they come from CommonPage.
  constructor(private page: Page) {
    // UndercountPage makes its own CommonPage on the same browser page, so it finds the same elements.
    const common = new CommonPage(page);
    this.undercountHeading = page.getByRole('heading', { name: 'UNDERCOUNT', exact: true });

    // The bold line "We do not want to miss anyone."
    // TO VERIFY on UAT: assumes it is the first bold element (<strong>, <b>, or Bootstrap "fw-bold"/"font-weight-bold")
    // inside the <form>, above the list.
    this.introText = page.locator('form').locator(':is(strong, b, .fw-bold, .font-weight-bold)').first();
    // The list of 5 examples. validateText puts "• " in front of each bullet itself.
    // TO VERIFY on UAT: assumes it is the first <ul> inside the <form>.
    this.examplesList = page.locator('form').locator('ul').first();
    // The "For example:" line only, not the list.
    // TO VERIFY on UAT: assumes it is the element directly before the examples <ul>.
    this.forExampleText = this.examplesList.locator('xpath=preceding-sibling::*[1]');
    // "The names listed so far are:" only, NOT the names under it.
    // TO VERIFY on UAT: assumes the names are shown in a second <ul> inside the <form>, and that the label is the
    // element directly before it. If the names are not a <ul>, find the label by its position among the paragraphs.
    this.namesListedLabel = page.locator('form').locator('ul').nth(1).locator('xpath=preceding-sibling::*[1]');
    // The bold question with the address, WITHOUT the "Who should I include?" link on the same line.
    // TO VERIFY on UAT: assumes the radios sit in a <fieldset> whose <legend> holds the question in its own
    // child element (e.g. a <span>), with the link as an <a> or <button> beside it (like VERIFY ADDRESS).
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible label of the first radio button (Yes). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.yesOption = page.locator('.form-check-label').nth(0);
    // The visible label of the second radio button (No). TO VERIFY on UAT: assumes Bootstrap "form-check-label".
    this.noOption = page.locator('.form-check-label').nth(1);
    // The Previous button, found by its attributes, not by its English text.
    // TO VERIFY on UAT: assumes a <button> whose name or id contains "prev". If not, use its position:
    // the button directly before Next, e.g. page.locator('form button').first().
    // It must be a <button>: an <input type="submit"> has no inner text for validateText to read.
    this.previousButton = page.locator('button[name*="prev" i], button[id*="prev" i]');

    this.textElements = {
      UNDERCOUNT_Intro_Text: this.introText,
      UNDERCOUNT_ForExample_Text: this.forExampleText,
      UNDERCOUNT_Examples_List_Text: this.examplesList,
      UNDERCOUNT_NamesListed_Label_Text: this.namesListedLabel,
      UNDERCOUNT_Question_Text: this.questionText,
      UNDERCOUNT_WhoShouldIInclude_Link_Text: common.whoShouldIIncludeLink,
      UNDERCOUNT_Yes_Option_Text: this.yesOption,
      UNDERCOUNT_No_Option_Text: this.noOption,
      UNDERCOUNT_Previous_Button_Text: this.previousButton,
      UNDERCOUNT_Next_Button_Text: common.nextButton,
      UNDERCOUNT_Help_Text: common.helpBody,
      UNDERCOUNT_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('UNDERCOUNT_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not an Undercount page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }

  // Finds a name in the list under "The names listed so far are:", e.g. "Kqmrwtza Bvt Pxlorev".
  listedName(fullName: string): Locator {
    return this.page.getByText(fullName, { exact: true });
  }
}
