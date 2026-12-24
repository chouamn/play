import { expect, Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the OVERCOUNT screen, which asks if one person often sleeps somewhere else.
// It holds the texts that tests compare with Excel (English).
// The question contains the person's name AND the address, both filled from .env.uat:
// {FIRST_NAME_VALID_1} {MIDDLE_NAME_VALID_1} {LAST_NAME_VALID_1} and {PARTIALADDRESS_VALID_1}.
// The same name must be typed on RESPONDENT, and the address belongs to CENSUS_ID_VALID_1.
// The expected texts come from the screen. TO VERIFY against the 2027 spec.
// The locators declared here use no screen text. The shared Help, Next and Close locators
// (from CommonPage) still use English text. TO VERIFY on UAT.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class OvercountPage {
  readonly firstRadio: Locator;
  readonly lastRadio: Locator;
  readonly questionText: Locator;
  readonly noOption: Locator;
  readonly parentOption: Locator;
  readonly collegeOption: Locator;
  readonly militaryOption: Locator;
  readonly jobOption: Locator;
  readonly nursingHomeOption: Locator;
  readonly jailOption: Locator;
  readonly seasonalOption: Locator;
  readonly anotherReasonOption: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "OVERCOUNT_Question_Text" text on the Overcount page is displayed correctly
  // The shared elements (Help link, Previous and Next buttons, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the OVERCOUNT screen, using the browser page we are given.
  // OvercountPage makes its own CommonPage on the same browser page, so it finds the same elements.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The first and the ninth (last) radio button, used to check the screen is displayed.
    // TO VERIFY on UAT: assumes real radio buttons that are visible (not hidden behind styled labels).
    this.firstRadio = page.getByRole('radio').first();
    // TO VERIFY on UAT: ninth radio button (see above).
    this.lastRadio = page.getByRole('radio').nth(8);
    // The bold question, WITHOUT the Help link on the same line. TO VERIFY on UAT: assumes the
    // question is in its own element inside the <legend> of the radio group, next to the Help link.
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The visible labels of the 9 radio buttons, in screen order.
    // TO VERIFY on UAT: assumes Bootstrap "form-check-label"; this is the first one.
    this.noOption = page.locator('.form-check-label').nth(0);
    // TO VERIFY on UAT: second "form-check-label".
    this.parentOption = page.locator('.form-check-label').nth(1);
    // TO VERIFY on UAT: third "form-check-label".
    this.collegeOption = page.locator('.form-check-label').nth(2);
    // TO VERIFY on UAT: fourth "form-check-label".
    this.militaryOption = page.locator('.form-check-label').nth(3);
    // TO VERIFY on UAT: fifth "form-check-label".
    this.jobOption = page.locator('.form-check-label').nth(4);
    // TO VERIFY on UAT: sixth "form-check-label".
    this.nursingHomeOption = page.locator('.form-check-label').nth(5);
    // TO VERIFY on UAT: seventh "form-check-label".
    this.jailOption = page.locator('.form-check-label').nth(6);
    // TO VERIFY on UAT: eighth "form-check-label".
    this.seasonalOption = page.locator('.form-check-label').nth(7);
    // TO VERIFY on UAT: ninth "form-check-label".
    this.anotherReasonOption = page.locator('.form-check-label').nth(8);

    this.textElements = {
      OVERCOUNT_Question_Text: this.questionText,
      OVERCOUNT_No_Option_Text: this.noOption,
      OVERCOUNT_Parent_Option_Text: this.parentOption,
      OVERCOUNT_College_Option_Text: this.collegeOption,
      OVERCOUNT_Military_Option_Text: this.militaryOption,
      OVERCOUNT_Job_Option_Text: this.jobOption,
      OVERCOUNT_NursingHome_Option_Text: this.nursingHomeOption,
      OVERCOUNT_Jail_Option_Text: this.jailOption,
      OVERCOUNT_Seasonal_Option_Text: this.seasonalOption,
      OVERCOUNT_AnotherReason_Option_Text: this.anotherReasonOption,
      OVERCOUNT_Help_Link_Text: common.helpLink,
      OVERCOUNT_Previous_Button_Text: common.previousButton,
      OVERCOUNT_Next_Button_Text: common.nextButton,
      OVERCOUNT_Help_Title_Text: common.helpTitle,
      // The Excel file has no OVERCOUNT_Help_Text row yet, so no scenario uses this one.
      OVERCOUNT_Help_Text: common.helpBody,
      OVERCOUNT_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Waits until the OVERCOUNT screen is displayed: its first and ninth radio buttons are visible.
  // It uses no screen text, so it works in every language.
  // The first radio button is not enough: the screen before (AIAN ORIGINS) has radio buttons too,
  // so the check could pass before the screen changes. Only OVERCOUNT has nine.
  async waitUntilLoaded(): Promise<void> {
    await expect(
      this.firstRadio,
      'The Overcount page did not load: its first radio button is not visible'
    ).toBeVisible();
    await expect(
      this.lastRadio,
      'The Overcount page did not load: its ninth radio button is not visible'
    ).toBeVisible();
  }

  // Gives the element for one Excel row name, e.g. textElement('OVERCOUNT_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not an Overcount page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
