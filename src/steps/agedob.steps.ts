import { Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the AGEDOB screen is displayed (its Month dropdown is visible).
Then('the responder is navigated to the Agedob page', async function (this: CustomWorld) {
  await this.pages.agedob.waitUntilLoaded();
});

// Compares one AGEDOB text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {FIRST_NAME_VALID_1}) is filled from .env.uat.
// The 3 "-Select-" rows are checked by AgedobPage, because the option of a closed dropdown
// never counts as visible.
// Example: Then the "AGEDOB_Question_Text" text on the Agedob page is displayed correctly
Then('the {string} text on the Agedob page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  if (this.pages.agedob.isSelectedOption(excelRow)) {
    await this.pages.agedob.validateSelectedOption(excelRow, 'EN');
    return;
  }
  await this.pages.common.validateTextWithFills(this.pages.agedob.textElement(excelRow), excelRow, 'EN');
});
