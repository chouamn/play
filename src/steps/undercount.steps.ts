import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../utilities/CustomWorld';

Then('the responder is navigated to the Undercount page', async function (this: CustomWorld) {
  await expect(this.pages.undercount.undercountHeading).toBeVisible();
});

Then('the responder is navigated back to the Undercount page', async function (this: CustomWorld) {
  await expect(this.pages.undercount.undercountHeading).toBeVisible();
});

// Checks that the name generated on the Respondent screen is in the list
// under "The names listed so far are:" – written as "First Middle Last".
Then('the respondent name is listed on the Undercount page', async function (this: CustomWorld) {
  if (!this.respondentName.firstName) {
    throw new Error('No respondent name was saved. The scenario must run the "enters a generated ... name" steps on the Respondent screen first.');
  }
  const fullName = `${this.respondentName.firstName} ${this.respondentName.middleName} ${this.respondentName.lastName}`;
  await expect(this.pages.undercount.listedName(fullName)).toBeVisible();
});

// Compares one UNDERCOUNT text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {PARTIALADDRESS_VALID_1}) is filled from .env.uat.
// Example: Then the "UNDERCOUNT_Question_Text" text on the Undercount page is displayed correctly
Then('the {string} text on the Undercount page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(this.pages.undercount.textElement(excelRow), excelRow, 'EN');
});
