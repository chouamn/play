import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../utilities/CustomWorld';

Then('the responder is navigated to the Home page', async function (this: CustomWorld) {
  await expect(this.pages.home.homeHeading).toBeVisible();
});

Then('the responder is navigated back to the Home page', async function (this: CustomWorld) {
  await expect(this.pages.home.homeHeading).toBeVisible();
});

// Compares one HOME text with Excel (English): text, spacing and bold.
// A {KEY} in the Excel text (e.g. {PARTIALADDRESS_VALID_1}) is filled from .env.uat.
// Example: Then the "HOME_Question_Text" text on the Home page is displayed correctly
Then('the {string} text on the Home page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(this.pages.home.textElement(excelRow), excelRow, 'EN');
});
