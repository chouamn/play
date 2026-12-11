import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the VERIFY ADDRESS screen is displayed (its heading is visible).
Then('the responder is navigated to the Verify page', async function (this: CustomWorld) {
  await expect(this.pages.verifyAddress.verifyAddressHeading).toBeVisible();
});

// Checks that the responder is back on the VERIFY ADDRESS screen after closing the Help pop-up.
Then('the responder is navigated back to the Verify page', async function (this: CustomWorld) {
  await expect(this.pages.verifyAddress.verifyAddressHeading).toBeVisible();
});

// Compares one VERIFY ADDRESS text with Excel (English): text, spacing and bold.
// The expected text comes from Excel; a {KEY} in it (e.g. {PARTIALADDRESS_VALID_1}) is filled from .env.uat.
// Example: Then the "VERIFY_ADDRESS_Question_Before_Text" text on the Verify Address page is displayed correctly
Then('the {string} text on the Verify Address page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateTextWithFills(
    this.pages.verifyAddress.textElement(excelRow), excelRow, 'EN');
});
