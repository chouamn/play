import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../utilities/CustomWorld';
import { ConfigReader } from '../utilities/ConfigReader';

// Opens the Census login page (BASE_URL from .env.uat) and waits until it has loaded.
Given('the responder is on the Census login page', async function (this: CustomWorld) {
  await this.pages.login.navigateToLoginPage();
  await this.pages.login.waitUntilLoaded();
});

// Types a Census ID into the Census ID box.
// The feature file gives the NAME of the setting in .env.uat, e.g.:
//   When the responder enters the Census ID "CENSUS_ID_VALID_1"
// The real Census ID stays hidden in .env.uat.
// Only keys that start with CENSUS_ID_ are allowed, so no other setting (e.g. BASE_URL) is ever typed.
// The error shows the key only, never its value.
When('the responder enters the Census ID {string}', async function (this: CustomWorld, censusIdKey: string) {
  if (!censusIdKey.startsWith('CENSUS_ID_')) {
    throw new Error(`"${censusIdKey}" is not a Census ID setting. Use a .env.uat key that starts with CENSUS_ID_.`);
  }
  await this.pages.login.enterCensusId(ConfigReader.get(censusIdKey));
});

// Clicks the Log In button.
When('the responder clicks the Login button', async function (this: CustomWorld) {
  await this.pages.login.clickLogin();
});

// Compares one Login page text (text, spacing and bold) with one row of the Excel file.
// The feature file gives the Excel row name, e.g.:
//   Then the "LOGIN_Welcome_Text" text on the Login page is displayed correctly
Then('the {string} text on the Login page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateText(this.pages.login.textElement(excelRow), excelRow, 'EN');
});
