import { Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the AIAN ORIGINS screen is displayed (its first radio button is visible).
Then('the responder is navigated to the AIAN page', async function (this: CustomWorld) {
  await this.pages.aian.waitUntilLoaded();
});

// Compares one AIAN ORIGINS text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {FIRST_NAME_VALID_1}) is filled from .env.uat.
// Example: Then the "AIAN_Question_Text" text on the AIAN page is displayed correctly
Then('the {string} text on the AIAN page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(this.pages.aian.textElement(excelRow), excelRow, 'EN');
});
