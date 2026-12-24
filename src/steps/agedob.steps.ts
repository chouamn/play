import { When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the AGEDOB screen is displayed (its Month dropdown is visible).
Then('the responder is navigated to the Agedob page', async function (this: CustomWorld) {
  await this.pages.agedob.waitUntilLoaded();
});

// Selects a fixed date of birth (month 1, day 1, year 1990), to go past AGEDOB.
// The options are selected by position or number, never by English text, so it works in every language.
When('the responder selects a date of birth', async function (this: CustomWorld) {
  await this.pages.agedob.selectDateOfBirth();
});

// Compares one AGEDOB text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {FIRST_NAME_VALID_1}) is filled from .env.uat.
// Example: Then the "AGEDOB_Question_Text" text on the Agedob page is displayed correctly
Then('the {string} text on the Agedob page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(this.pages.agedob.textElement(excelRow), excelRow, 'EN');
});

// Compares the option selected in one AGEDOB dropdown with Excel (English): text only, no bold.
// Example: Then the "AGEDOB_Month_Select_Text" dropdown on the Agedob page shows the correct text
Then('the {string} dropdown on the Agedob page shows the correct text', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateSelectedOption(this.pages.agedob.selectElement(excelRow), excelRow, 'EN');
});
