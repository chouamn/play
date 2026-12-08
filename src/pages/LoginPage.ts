import { expect, Locator, Page } from '@playwright/test';
import { ConfigReader } from '../utilities/ConfigReader';

// Page object for the Login screen ("Welcome to the 2027 Census Test").
// It holds the elements of the screen and the actions a user can do on it.
export class LoginPage {
  readonly censusIdInput: Locator;
  readonly loginButton: Locator;
  readonly welcomeText: Locator;
  readonly censusIdLabel: Locator;
  readonly noCensusIdLink: Locator;
  readonly sessionNotice: Locator;
  readonly findCensusIdLink: Locator;
  readonly browserWarning: Locator;
  readonly browserRecommendation: Locator;

  // Links each Excel row name (Screen column) to the element whose text it holds.
  // Used by the step: Then the "LOGIN_Welcome_Text" text on the Login page is displayed correctly
  private readonly textElements: Record<string, Locator>;

  // Finds the elements of the Login screen, using the browser page we are given.
  // The text elements are found by the START of their text only, so a wrong word
  // further on is reported by validateText (with the exact difference) instead of
  // "element not found".
  constructor(private readonly page: Page) {
    // The Census ID box, found by its label.
    this.censusIdInput = page.getByLabel('Census ID (12-digit)');
    // The Login button.
    this.loginButton = page.getByRole('button', { name: 'Log In' });
    // The bold welcome text at the top: "Welcome to the 2027 Census Test. Please enter ..."
    this.welcomeText = page.getByText('Welcome to the');
    // The label above the Census ID box: "Census ID (12-digit)".
    this.censusIdLabel = page.locator('label').filter({ hasText: 'Census ID' });
    // The "I do not have a Census ID" link.
    this.noCensusIdLink = page.getByRole('link', { name: 'I do not have' });
    // The notice "Your session will expire after 15 minutes of inactivity. ..."
    this.sessionNotice = page.getByText('Your session will expire');
    // The bold link "Where can I find my 12-digit Census ID?".
    this.findCensusIdLink = page.getByRole('link', { name: 'Where can I find' });
    // The bold warning "Do not use the web browser buttons ...".
    this.browserWarning = page.getByText('Do not use the web browser buttons');
    // The bold tip "For best results, use the latest version of ...".
    this.browserRecommendation = page.getByText('For best results');

    this.textElements = {
      LOGIN_Welcome_Text: this.welcomeText,
      LOGIN_CensusId_Label_Text: this.censusIdLabel,
      LOGIN_Login_Button_Text: this.loginButton,
      LOGIN_NoCensusId_Link_Text: this.noCensusIdLink,
      LOGIN_Session_Notice_Text: this.sessionNotice,
      LOGIN_FindCensusId_Link_Text: this.findCensusIdLink,
      LOGIN_Browser_Warning_Text: this.browserWarning,
      LOGIN_Browser_Recommendation_Text: this.browserRecommendation,
    };
  }

  // Opens the Login screen, using BASE_URL from .env.uat.
  async navigateToLoginPage(): Promise<void> {
    await this.page.goto(ConfigReader.get('BASE_URL'));
  }

  // Waits until the Census ID box is visible, so a page that did not load fails here.
  async waitUntilLoaded(): Promise<void> {
    await expect(this.censusIdInput, 'The Login page did not load: the Census ID box is not visible').toBeVisible();
  }

  // Types the given Census ID into the Census ID box (clears it first).
  async enterCensusId(censusId: string): Promise<void> {
    await this.censusIdInput.clear();
    await this.censusIdInput.pressSequentially(censusId);
  }

  // Clicks the Log In button.
  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  // Gives the element for one Excel row name, e.g. textElement('LOGIN_Welcome_Text').
  // An unknown name stops the test and lists the names that are allowed.
  textElement(excelRow: string): Locator {
    const element = this.textElements[excelRow];
    if (!element) {
      throw new Error(
        `"${excelRow}" is not a Login page text. Allowed names: ${Object.keys(this.textElements).join(', ')}`
      );
    }
    return element;
  }
}
