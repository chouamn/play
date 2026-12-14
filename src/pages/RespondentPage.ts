import { Locator, Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

// Page object for the RESPONDENT screen, where the responder gives their name, phone number and email.
// It holds the elements of the screen, the actions a user can do on it, and the texts that
// tests compare with Excel, in English.
// The expected texts in Excel were taken from the screen: check them against the 2027 spec.
// The instruction line under the question is italic; validateText checks text and bold only, not italic.
// The Help link, the Help pop-up and the Next button are in CommonPage, not here.
// Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
export class RespondentPage {
  readonly respondentHeading: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly phoneNumberInput: Locator;
  readonly emailInput: Locator;
  readonly questionText: Locator;
  readonly instructionText: Locator;
  readonly firstNameLabel: Locator;
  readonly middleNameLabel: Locator;
  readonly lastNameLabel: Locator;
  readonly telephoneLabel: Locator;
  readonly emailLabel: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "RESPONDENT_Question_Text" text on the Respondent page is displayed correctly
  // The shared elements (Help link, Next button, Help pop-up) come from CommonPage and are not declared again here.
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the RESPONDENT screen, using the browser page we are given.
  // The Help link, the Next button and the Help pop-up are the same on every screen, so they come from CommonPage.
  constructor(private page: Page) {
    // RespondentPage makes its own CommonPage on the same browser page, so it finds the same elements.
    const common = new CommonPage(page);
    this.respondentHeading = page.getByRole('heading', { name: 'RESPONDENT', exact: true });
    this.firstNameInput = page.getByLabel('First name', { exact: true });
    this.middleNameInput = page.getByLabel('Middle name', { exact: true });
    this.lastNameInput = page.getByLabel('Last name(s)', { exact: true });
    this.phoneNumberInput = page.getByLabel('Telephone number', { exact: true });
    this.emailInput = page.getByLabel('Email address', { exact: true });

    // The bold question, WITHOUT the Help link on the same line.
    // TO VERIFY on UAT: assumes the fields sit in a <fieldset> whose <legend> holds the question
    // in its own child element (e.g. a <span>), with the Help link as an <a> or <button> beside it (like VERIFY ADDRESS).
    this.questionText = page.locator('legend').locator(':scope > :not(a):not(button)').first();
    // The italic line under the question.
    // TO VERIFY on UAT: assumes it is the first italic element (<em>, <i>, or Bootstrap "fst-italic"/"font-italic")
    // inside the <form>.
    this.instructionText = page.locator('form').locator(':is(em, i, .fst-italic, .font-italic)').first();

    // The visible <label> of each field, found through its input, not through the label's English text.
    // Playwright cannot follow <label for="..."> from an input without knowing the input's id, so each label is
    // found inside the field's wrapper, and the wrapper is found by the input it holds.
    // TO VERIFY on UAT (all five labels): assumes each field is wrapped in its own Bootstrap "form-group" holding
    // one <label> and one <input>. If the wrappers differ, use the labels' position instead:
    // page.locator('form label').nth(0) to nth(4), in screen order.
    const labelOf = (input: string) =>
      page.locator('.form-group').filter({ has: page.locator(input) }).locator('label');
    // TO VERIFY on UAT: assumes the input has autocomplete="given-name".
    this.firstNameLabel = labelOf('input[autocomplete="given-name"]');
    // TO VERIFY on UAT: assumes the input has autocomplete="additional-name".
    this.middleNameLabel = labelOf('input[autocomplete="additional-name"]');
    // TO VERIFY on UAT: assumes the input has autocomplete="family-name".
    this.lastNameLabel = labelOf('input[autocomplete="family-name"]');
    // TO VERIFY on UAT: assumes the input has type="tel".
    this.telephoneLabel = labelOf('input[type="tel"]');
    // TO VERIFY on UAT: assumes the input has type="email".
    this.emailLabel = labelOf('input[type="email"]');

    this.textElements = {
      RESPONDENT_Question_Text: this.questionText,
      RESPONDENT_Instruction_Text: this.instructionText,
      RESPONDENT_FirstName_Label_Text: this.firstNameLabel,
      RESPONDENT_MiddleName_Label_Text: this.middleNameLabel,
      RESPONDENT_LastName_Label_Text: this.lastNameLabel,
      RESPONDENT_Telephone_Label_Text: this.telephoneLabel,
      RESPONDENT_Email_Label_Text: this.emailLabel,
      RESPONDENT_Help_Link_Text: common.helpLink,
      RESPONDENT_Next_Button_Text: common.nextButton,
      RESPONDENT_Help_Title_Text: common.helpTitle,
      RESPONDENT_Help_Text: common.helpBody,
      RESPONDENT_Help_Close_Text: common.helpCloseButton,
    };
  }

  // Gives the element for one Excel row name, e.g. textElement('RESPONDENT_Question_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Respondent page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }

  // Types the given first name into the First name box.
  async enterFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
  }

  // Types the given middle name into the Middle name box.
  async enterMiddleName(middleName: string): Promise<void> {
    await this.middleNameInput.fill(middleName);
  }

  // Types the given last name into the Last name(s) box.
  async enterLastName(lastName: string): Promise<void> {
    await this.lastNameInput.fill(lastName);
  }

  // The box has a mask, so type the digits one by one (like LoginPage.enterCensusId).
  async enterPhoneNumber(phoneNumber: string): Promise<void> {
    await this.phoneNumberInput.fill('');
    await this.phoneNumberInput.pressSequentially(phoneNumber);
  }

  // Types the given email address into the Email address box.
  async enterEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }
}
