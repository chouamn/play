import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the CONFIRM screen is displayed (its heading is visible).
Then('the responder is navigated to the Confirm page', async function (this: CustomWorld) {
  await expect(this.pages.confirm.confirmHeading).toBeVisible();
});

// Checks that the responder is back on the CONFIRM screen after closing the Help pop-up.
Then('the responder is navigated back to the Confirm page', async function (this: CustomWorld) {
  await expect(this.pages.confirm.confirmHeading).toBeVisible();
});

// Compares one CONFIRM screen text (text, spacing and bold) with the Spanish (ES) row of the Excel file.
// The feature file gives the Excel row name, e.g.:
//   Then the "CONFIRM_Question_Text" text on the Confirm page is displayed correctly in Spanish
Then('the {string} text on the Confirm page is displayed correctly in Spanish', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateText(this.pages.confirm.textElement(excelRow), excelRow, 'ES');
});
