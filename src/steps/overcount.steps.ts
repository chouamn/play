import { Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the OVERCOUNT screen is displayed (its first and ninth radio buttons are visible).
Then('the responder is navigated to the Overcount page', async function (this: CustomWorld) {
  await this.pages.overcount.waitUntilLoaded();
});

// Compares one OVERCOUNT text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {FIRST_NAME_VALID_1}, {PARTIALADDRESS_VALID_1}) is filled from .env.uat.
// Example: Then the "OVERCOUNT_Question_Text" text on the Overcount page is displayed correctly
Then('the {string} text on the Overcount page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(this.pages.overcount.textElement(excelRow), excelRow, 'EN');
});
