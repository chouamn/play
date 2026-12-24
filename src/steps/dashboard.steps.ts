import { When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';

// Checks that the dashboard is displayed (the first person's Start button is visible).
Then('the responder is navigated to the Dashboard page', async function (this: CustomWorld) {
  await this.pages.dashboard.waitUntilLoaded();
});

// Clicks Start for the first person on the dashboard, which opens that person's questions.
When('the responder clicks the Start button for the first person', async function (this: CustomWorld) {
  await this.pages.dashboard.clickStart();
});

// Compares one dashboard text with Excel (English): text, spacing and bold.
// Example: Then the "DASHBOARD_Start_Button_Text" text on the Dashboard page is displayed correctly
Then('the {string} text on the Dashboard page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateText(this.pages.dashboard.textElement(excelRow), excelRow, 'EN');
});
