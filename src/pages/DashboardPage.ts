import { expect, Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the DEMO_DASHBOARD screen, shown after HOME. It lists the people in the
// household, with a Start button for each person.
// It holds the texts that tests compare with Excel (English): the two section headings, the
// instructions, the Start and "+ Add another person" buttons, and the FAQ and Español header links.
// NOT validated:
//   - the progress bar at the top (Address Verification, Household Questions, People Questions,
//     Final Questions)
//   - the person's name in the person row: it is test data, entered on RESPONDENT
// The "+" in "+ Add another person" may be an icon. If so, it is not part of the text on screen:
// remove it from the Excel row.
// The expected texts come from the screen. TO VERIFY against the 2027 spec.
// No locator uses screen text, so they also work in Spanish.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class DashboardPage {
  readonly householdQuestionsHeading: Locator;
  readonly peopleQuestionsHeading: Locator;
  readonly instructionText: Locator;
  readonly firstPersonRow: Locator;
  readonly personInstructionText: Locator;
  readonly startButton: Locator;
  readonly addPersonButton: Locator;
  readonly faqLink: Locator;
  readonly spanishLink: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "DASHBOARD_Start_Button_Text" text on the Dashboard page is displayed correctly
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the dashboard, using the browser page we are given.
  // The header link to Spanish is the same on every screen, so it comes from CommonPage.
  constructor(page: Page) {
    const common = new CommonPage(page);
    // The two section headings in the page body, in screen order (not the progress bar labels).
    // TO VERIFY on UAT: assumes they are the first and second <h2> inside <main>, that the
    // "DEMO_DASHBOARD" title is an <h1>, and that the progress bar has no <h2>.
    this.householdQuestionsHeading = page.locator('main h2').nth(0);
    // TO VERIFY on UAT: second <h2> inside <main> (see above).
    this.peopleQuestionsHeading = page.locator('main h2').nth(1);
    // The sentence under "People Questions".
    // TO VERIFY on UAT: assumes it is the element directly after that heading.
    this.instructionText = this.peopleQuestionsHeading.locator('xpath=following-sibling::*[1]');
    // The row of the FIRST person: name, instruction and Start button.
    // TO VERIFY on UAT: assumes it is the first element after the instruction, at the same level,
    // that has a button inside it.
    this.firstPersonRow = this.instructionText.locator('xpath=following-sibling::*[.//button][1]');
    // The sentence under the person's name.
    // TO VERIFY on UAT: assumes it is the first <p> in the row without bold text inside (the name is bold).
    this.personInstructionText = this.firstPersonRow.locator('p:not(:has(strong, b))').first();
    // TO VERIFY on UAT: assumes Start is a <button> (not a link) and the first one in the row.
    this.startButton = this.firstPersonRow.locator('button').first();
    // The "+ Add another person" button, below the last person.
    // TO VERIFY on UAT: assumes it is the last <button> inside <main>. If the button has an id or
    // a data-testid, use that instead.
    this.addPersonButton = page.locator('main button').last();
    // TO VERIFY on UAT: assumes the header link's address (href) contains "faq".
    this.faqLink = page.locator('header').locator('a[href*="faq" i]');
    // TO VERIFY on UAT: the shared CommonPage locator, which assumes lang/hreflang="es".
    this.spanishLink = common.spanishLanguageLink;

    this.textElements = {
      DASHBOARD_HouseholdQuestions_Heading_Text: this.householdQuestionsHeading,
      DASHBOARD_PeopleQuestions_Heading_Text: this.peopleQuestionsHeading,
      DASHBOARD_Instruction_Text: this.instructionText,
      DASHBOARD_Person_Instruction_Text: this.personInstructionText,
      DASHBOARD_Start_Button_Text: this.startButton,
      DASHBOARD_AddPerson_Button_Text: this.addPersonButton,
      DASHBOARD_FAQ_Link_Text: this.faqLink,
      DASHBOARD_Spanish_Link_Text: this.spanishLink,
    };
  }

  // Waits until the dashboard is displayed: the first person's Start button is visible.
  // It uses no screen text, so it works in every language.
  async waitUntilLoaded(): Promise<void> {
    await expect(
      this.startButton,
      'The Dashboard page did not load: the Start button of the first person is not visible'
    ).toBeVisible();
  }

  // Clicks the Start button of the first person, which opens that person's questions.
  async clickStart(): Promise<void> {
    await this.startButton.click();
  }

  // Gives the element for one Excel row name, e.g. textElement('DASHBOARD_Start_Button_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Dashboard page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
