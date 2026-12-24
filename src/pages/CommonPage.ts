import { expect, Locator, Page } from '@playwright/test';
import { ExcelReader } from '../utilities/ExcelReader';
import { ConfigReader } from '../utilities/ConfigReader';

// Page object for the elements that are the SAME on every question screen
// (CONFIRM, VERIFY ADDRESS, ...): Yes, Next, the Help link and the Help pop-up.
// They are written once here instead of in every page class.
// It also holds the text validation (text, spacing and bold, checked against Excel)
// used by every screen.
export class CommonPage {
  readonly yesRadio: Locator;
  readonly noRadio: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly helpLink: Locator;
  readonly whoShouldIIncludeLink: Locator;
  readonly helpModal: Locator;
  readonly helpTitle: Locator;
  readonly helpBody: Locator;
  readonly helpCloseButton: Locator;
  readonly spanishLanguageLink: Locator;
  readonly englishLanguageLink: Locator;

  // Finds the shared elements, using the browser page we are given.
  // helpModal is set first, because helpTitle, helpBody and helpCloseButton are found inside it.
  // The language locators use no screen text. The Help link, Close button, Yes, No and
  // Next still use English text (TO VERIFY on UAT) until their HTML is confirmed.
  // Locators marked "TO VERIFY on UAT" are best guesses: check them in the browser (F12).
  constructor(private readonly page: Page) {
    this.yesRadio = page.getByRole('radio', { name: 'Yes' });
    this.noRadio = page.getByRole('radio', { name: 'No', exact: true });
    this.nextButton = page.getByRole('button', { name: 'Next' });
    // The Previous button (shown from UNDERCOUNT on). TO VERIFY on UAT: found without
    // its English text where possible.
    // Assumes a <button> whose name or id contains "prev". Fallback if it has neither: the
    // button just before Next, e.g. page.locator('form button').first() when Previous and Next
    // are the only buttons in the form.
    this.previousButton = page.locator('button[name*="prev" i], button[id*="prev" i]');
    // TO VERIFY on UAT: English-text locator; replace with a language-independent one once the HTML is confirmed.
    this.helpLink = page.getByRole('link', { name: 'Help' });
    this.whoShouldIIncludeLink = page.getByRole('link', { name: 'Who should I include?', exact: true });
    this.helpModal = page.getByRole('dialog');
    // The title at the top of the Help pop-up (Help / Ayuda). TO VERIFY on UAT: assumes Bootstrap "modal-title".
    this.helpTitle = this.helpModal.locator('.modal-title');
    this.helpBody = this.helpModal.locator('div.modal-body');
    // Found by its visible text, because the X icon is also named "Close".
    // TO VERIFY on UAT: English-text locator; replace with a language-independent one once the HTML is confirmed.
    this.helpCloseButton = this.helpModal.getByText('Close', { exact: true });
    // The header link that switches the site to Spanish. TO VERIFY on UAT: assumes lang/hreflang="es".
    this.spanishLanguageLink = page.locator('header').locator('a[lang="es"], a[hreflang="es"]');
    // The header link back to English; it is shown once the site is in Spanish. TO VERIFY on UAT: assumes lang/hreflang="en".
    this.englishLanguageLink = page.locator('header').locator('a[lang="en"], a[hreflang="en"]');
  }

  // Clicks the header link to Spanish, then waits until the header shows the link back to English.
  async switchToSpanish(): Promise<void> {
    await this.spanishLanguageLink.click();
    await expect(this.englishLanguageLink, 'The site did not switch to Spanish: the header link to English is not visible').toBeVisible();
  }

  // Selects the Yes answer.
  async selectYes(): Promise<void> {
    await this.yesRadio.check();
  }

  // Selects the No radio button.
  async selectNo(): Promise<void> {
    await this.noRadio.check();
  }

  // Finds a radio button by its text, e.g. radioOption('Rented?').
  radioOption(optionName: string): Locator {
    return this.page.getByRole('radio', { name: optionName, exact: true });
  }

  // Selects a radio button by its text, e.g. selectOption('Rented?').
  async selectOption(optionName: string): Promise<void> {
    await this.radioOption(optionName).check();
  }

  // Clicks the Next button to go to the next screen.
  async clickNext(): Promise<void> {
    await this.nextButton.click();
  }

  // Clicks the Help link, which opens the Help pop-up.
  async clickHelp(): Promise<void> {
    await this.helpLink.click();
  }

  // On some screens (POPCOUNT, UNDERCOUNT) the Help link is called 'Who should I include?'.
  async clickWhoShouldIIncludeLink(): Promise<void> {
    await this.whoShouldIIncludeLink.click();
  }

  // Clicks the Close button in the Help pop-up, which closes the pop-up.
  async clickHelpCloseButton(): Promise<void> {
    await this.helpCloseButton.click();
  }

  // Compares the text on screen with the expected text from Excel.
  // "screen" and "language" are the Screen and Language columns of the Excel row.
  // Check 1: text and spacing – every word, space, punctuation mark and line break must match.
  // Check 2: bold – the bold parts on screen must be the same as the bold parts
  //          in Excel (text that should be bold but is not, and text that is
  //          bold but should be normal).
  // Example:
  //   await this.pages.common.validateText(this.pages.common.helpBody, 'VERIFY_ADDRESS_Help_Text', 'EN');
  async validateText(locator: Locator, screen: string, language: string): Promise<void> {
    // Read the expected text and its bold parts from Excel
    const expectedText = await ExcelReader.readText(screen, language);

    // Check 1: text, spacing and bullets (exact match, character by character)
    await expect(locator).toBeVisible();
    const actualText = await this.readTextWithBullets(locator);

    if (actualText !== expectedText.text) {
      throw new Error(this.describeTextDifference(actualText, expectedText.text, screen));
    }

    // Check 2: bold – the bold parts on screen must be the same as in Excel.
    // This catches both mistakes: text that should be bold but is not,
    // and text that is bold but should be normal.
    const boldOnScreen = await this.readBoldParts(locator);
    const boldInExcel = expectedText.boldParts.map(part => this.removeExtraSpaces(part));

    const missingBold = boldInExcel.filter(part => !boldOnScreen.includes(part));
    const extraBold = boldOnScreen.filter(part => !boldInExcel.includes(part));

    if (missingBold.length > 0 || extraBold.length > 0) {
      throw new Error(
        `Bold text on screen is different from Excel row "${screen}"\n` +
        `  Bold in Excel, but NOT bold on screen: ${this.showList(missingBold)}\n` +
        `  Bold on screen, but NOT bold in Excel: ${this.showList(extraBold)}`
      );
    }
  }

  // Same checks as validateText, but first replaces each {KEY} in the Excel text
  // with that key's value from .env.uat, e.g. {PARTIALADDRESS_VALID_1}.
  // Texts without {KEY} are checked exactly like validateText.
  async validateTextWithFills(locator: Locator, screen: string, language: string): Promise<void> {
    const expectedText = await ExcelReader.readText(screen, language);
    const text = this.fillFromEnv(expectedText.text);
    const boldInExcel = expectedText.boldParts.map(part => this.removeExtraSpaces(this.fillFromEnv(part)));

    // Check 1: text and spacing (exact match)
    await expect(locator).toBeVisible();
    const actualText = await this.readTextWithBullets(locator);
    if (actualText !== text) {
      throw new Error(this.describeTextDifference(actualText, text, screen));
    }

    // Check 2: bold, in both directions
    const boldOnScreen = await this.readBoldParts(locator);
    const missingBold = boldInExcel.filter(part => !boldOnScreen.includes(part));
    const extraBold = boldOnScreen.filter(part => !boldInExcel.includes(part));
    if (missingBold.length > 0 || extraBold.length > 0) {
      throw new Error(
        `Bold text on screen is different from Excel row "${screen}"\n` +
        `  Bold in Excel, but NOT bold on screen: ${this.showList(missingBold)}\n` +
        `  Bold on screen, but NOT bold in Excel: ${this.showList(extraBold)}`
      );
    }
  }

  // Checks the text of the option SELECTED in a dropdown against Excel.
  // Options in a closed dropdown are never "visible" to Playwright, so validateText
  // cannot read them. The dropdown itself must be visible. No bold check
  // (browsers do not show dropdown options in bold).
  async validateSelectedOption(selectLocator: Locator, screen: string, language: string): Promise<void> {
    const expectedText = await ExcelReader.readText(screen, language);

    await expect(selectLocator).toBeVisible();
    const actualText = await selectLocator.evaluate(s => (s as HTMLSelectElement).selectedOptions[0]?.text ?? '');

    if (actualText !== expectedText.text) {
      throw new Error(this.describeTextDifference(actualText, expectedText.text, screen));
    }
  }

  // Replaces each {KEY} with its value from .env.uat.
  // A missing key stops the test with the key's name (ConfigReader), never a value.
  private fillFromEnv(text: string): string {
    return text.replace(/\{([A-Z0-9_]+)\}/g, (_match, key) => ConfigReader.get(key));
  }

  // Reads the text on screen like innerText, but puts "• " in front of every bullet point.
  // The browser draws bullets itself (they are not part of the text), so without this
  // the test could not see them. Numbered lists and lists without bullets stay as they are.
  private async readTextWithBullets(locator: Locator): Promise<string> {
    return locator.evaluate(element => {
      // 1. Put "• " in front of every list item that shows a bullet
      const addedBullets: Text[] = [];
      for (const listItem of Array.from(element.querySelectorAll('li'))) {
        const bulletStyle = window.getComputedStyle(listItem).listStyleType;
        if (['disc', 'circle', 'square'].includes(bulletStyle)) {
          const bullet = document.createTextNode('• ');
          listItem.insertBefore(bullet, listItem.firstChild);
          addedBullets.push(bullet);
        }
      }
      // 2. Read the text, now with the bullets in it
      const text = (element as HTMLElement).innerText;
      // 3. Remove the "• " again, so the page is exactly as it was
      addedBullets.forEach(bullet => bullet.remove());
      return text;
    });
  }

  // Reads from the screen every part of the text that is bold.
  // It looks at each piece of text inside the element and asks the browser
  // for its font weight: 400 is normal, 600 or more is bold.
  private async readBoldParts(locator: Locator): Promise<string[]> {
    return locator.evaluate(element => {
      const boldParts: string[] = [];
      let currentBoldPart = '';

      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let textPiece = walker.nextNode();

      while (textPiece) {
        const text = textPiece.textContent ?? '';
        const isBlank = text.trim() === '';
        const fontWeight = Number(window.getComputedStyle(textPiece.parentElement as Element).fontWeight);

        if ((fontWeight >= 600 && !isBlank) || (isBlank && currentBoldPart !== '')) {
          currentBoldPart += text;                 // still inside a bold part
        } else if (!isBlank) {
          if (currentBoldPart.trim() !== '') {
            boldParts.push(currentBoldPart);       // the bold part has ended
          }
          currentBoldPart = '';
        }
        textPiece = walker.nextNode();
      }
      if (currentBoldPart.trim() !== '') {
        boldParts.push(currentBoldPart);           // bold part at the very end
      }

      // Tidy up: one space between words, no spaces at the edges
      return boldParts.map(part => part.split(/\s+/).join(' ').trim());
    });
  }

  // "Why  do\n we ask?" -> "Why do we ask?" (spacing itself is already checked in Check 1)
  private removeExtraSpaces(text: string): string {
    return text.split(/\s+/).join(' ').trim();
  }

  // Shows a list of texts in an error message, or "(none)" when it is empty.
  private showList(parts: string[]): string {
    if (parts.length === 0) return '(none)';
    return parts.map(part => `"${part}"`).join(', ');
  }

  // Builds the error message for a text mismatch.
  // It finds the FIRST character that is different and shows it, with the text around it.
  private describeTextDifference(actualText: string, expectedText: string, screen: string): string {
    // Walk through both texts until the characters stop matching
    let position = 0;
    while (
      position < actualText.length &&
      position < expectedText.length &&
      actualText[position] === expectedText[position]
    ) {
      position++;
    }

    // Which line of the text is it on? (count the line breaks before it)
    const lineNumber = expectedText.slice(0, position).split('\n').length;

    // Take 25 characters before and after the difference, to show where it is
    const from = Math.max(0, position - 25);
    const to = position + 25;

    return (
      `Text or spacing on screen is different from Excel row "${screen}"\n` +
      `First difference: line ${lineNumber}, character ${position + 1}\n` +
      `  Excel has:  ${this.showCharacter(expectedText[position])}\n` +
      `  Screen has: ${this.showCharacter(actualText[position])}\n` +
      `  Excel text:  ...${this.showSpaces(expectedText.slice(from, to))}...\n` +
      `  Screen text: ...${this.showSpaces(actualText.slice(from, to))}...\n` +
      `  (a space is shown as · and a line break as ⏎)`
    );
  }

  // Describes one character in words, so invisible characters can be seen.
  private showCharacter(character: string | undefined): string {
    if (character === undefined) return 'nothing (the text ends here)';
    if (character === ' ') return 'a space';
    if (character === '\n') return 'a line break';
    if (character === '\u00A0') return 'a non-breaking space';
    if (character === '\t') return 'a tab';
    return `[${character}]`;
  }

  // Makes spaces and line breaks visible in a piece of text.
  private showSpaces(text: string): string {
    return text
      .split(' ').join('·')
      .split('\n').join('⏎')
      .split('\u00A0').join('[NBSP]')
      .split('\t').join('[TAB]');
  }

  // Checks that an element's text is bold.
  // It asks the browser for the font weight: 400 is normal, 600 or more is bold.
  async verifyTextIsBold(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();

    const fontWeight = await locator.evaluate(element =>
      window.getComputedStyle(element).fontWeight
    );

    const isBold =
      fontWeight === 'bold' ||
      fontWeight === 'bolder' ||
      (/^\d+$/.test(fontWeight) && Number(fontWeight) >= 600);

    expect(isBold, `Expected text to be bold, but font-weight was ${fontWeight}`)
      .toBe(true);
  }
}
