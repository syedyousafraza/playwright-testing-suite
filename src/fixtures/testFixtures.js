// src/fixtures/testFixtures.js
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { RegistrationPage } from '../pages/RegistrationPage.js';

export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

export { expect } from '@playwright/test';
