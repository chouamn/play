import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../utilities/CustomWorld';
import { TestDataGenerator } from '../utilities/TestDataGenerator';
import { ConfigReader } from '../utilities/ConfigReader';

Then('the responder is navigated to the Respondent page', async function (this: CustomWorld) {
  await expect(this.pages.respondent.respondentHeading).toBeVisible();
});

Then('the responder is navigated back to the Respondent page', async function (this: CustomWorld) {
  await expect(this.pages.respondent.respondentHeading).toBeVisible();
});

// Each step below creates new random data, types it, and checks the box holds it.

When('the responder enters a generated first name', async function (this: CustomWorld) {
  const firstName = TestDataGenerator.generateFirstName();
  this.respondentName.firstName = firstName;
  await this.pages.respondent.enterFirstName(firstName);
  await expect(this.pages.respondent.firstNameInput).toHaveValue(firstName);
});

When('the responder enters a generated middle name', async function (this: CustomWorld) {
  const middleName = TestDataGenerator.generateMiddleName();
  this.respondentName.middleName = middleName;
  await this.pages.respondent.enterMiddleName(middleName);
  await expect(this.pages.respondent.middleNameInput).toHaveValue(middleName);
});

When('the responder enters a generated last name', async function (this: CustomWorld) {
  const lastName = TestDataGenerator.generateLastName();
  this.respondentName.lastName = lastName;
  await this.pages.respondent.enterLastName(lastName);
  await expect(this.pages.respondent.lastNameInput).toHaveValue(lastName);
});

When('the responder enters a generated telephone number', async function (this: CustomWorld) {
  const phoneNumber = TestDataGenerator.generatePhoneNumber();
  await this.pages.respondent.enterPhoneNumber(phoneNumber);
  // The screen shows (703)555-0142, so compare the digits only.
  const phoneOnScreen = await this.pages.respondent.phoneNumberInput.inputValue();
  expect(phoneOnScreen.replace(/\D/g, '')).toBe(phoneNumber);
});

When('the responder enters a generated email address', async function (this: CustomWorld) {
  const email = TestDataGenerator.generateEmail();
  await this.pages.respondent.enterEmail(email);
  await expect(this.pages.respondent.emailInput).toHaveValue(email);
});

// Each step below types a fixed name from .env.uat, for screens that show the name in a question (e.g. SEX).
// The feature file gives the NAME of the setting, never the value, e.g.:
//   When the responder enters the first name "FIRST_NAME_VALID_1"

// Reads one name from .env.uat. Only keys with the right prefix are allowed, so no other setting
// (e.g. a Census ID) is ever typed. The error shows the key only, never its value.
function readNameSetting(key: string, nameType: string, prefix: string): string {
  if (!key.startsWith(prefix)) {
    throw new Error(`"${key}" is not a ${nameType} name setting. Use a .env.uat key that starts with ${prefix}.`);
  }
  return ConfigReader.get(key);
}

When('the responder enters the first name {string}', async function (this: CustomWorld, nameKey: string) {
  const firstName = readNameSetting(nameKey, 'first', 'FIRST_NAME_');
  this.respondentName.firstName = firstName;
  await this.pages.respondent.enterFirstName(firstName);
});

When('the responder enters the middle name {string}', async function (this: CustomWorld, nameKey: string) {
  const middleName = readNameSetting(nameKey, 'middle', 'MIDDLE_NAME_');
  this.respondentName.middleName = middleName;
  await this.pages.respondent.enterMiddleName(middleName);
});

When('the responder enters the last name {string}', async function (this: CustomWorld, nameKey: string) {
  const lastName = readNameSetting(nameKey, 'last', 'LAST_NAME_');
  this.respondentName.lastName = lastName;
  await this.pages.respondent.enterLastName(lastName);
});

// Compares one RESPONDENT text with Excel (English): text, spacing and bold.
// Example: Then the "RESPONDENT_Question_Text" text on the Respondent page is displayed correctly
Then('the {string} text on the Respondent page is displayed correctly', async function (this: CustomWorld, excelRow: string) {
  await this.pages.common.validateText(this.pages.respondent.textElement(excelRow), excelRow, 'EN');
});
