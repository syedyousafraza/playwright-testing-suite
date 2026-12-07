// src/pages/RegistrationPage.js
import { BasePage } from './BasePage.js';

export class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);

    // Account details
    this.usernameInput = page.locator('input[name="usernameRegisterPage"]');
    this.emailInput = page.locator('input[name="emailRegisterPage"]');
    this.passwordInput = page.locator('input[name="passwordRegisterPage"]');
    this.confirmPasswordInput = page.locator('input[name="confirm_passwordRegisterPage"]');

    // Personal Details section
    this.firstNameInput = page.locator('input[name="first_nameRegisterPage"]');
    this.lastNameInput = page.locator('input[name="last_nameRegisterPage"]');
    this.phoneNumberInput = page.locator('input[name="phone_numberRegisterPage"]');

    // Address section
    this.countrySelect = page.locator('select[name="countryListboxRegisterPage"]');
    this.cityInput = page.locator('input[name="cityRegisterPage"]');
    this.addressInput = page.locator('input[name="addressRegisterPage"]');
    this.stateInput = page.locator('input[name="state_/_province_/_regionRegisterPage"]');
    this.postalCodeInput = page.locator('input[name="postal_codeRegisterPage"]');

    // Checkboxes and buttons
    this.agreeCheckbox = page.locator('input[name="i_agree"]');
    this.registerButton = page.getByRole('button', { name: 'REGISTER', exact: true });
    this.homeBreadcrumbLink = page.getByRole('link', { name: 'HOME/', exact: true });
  }

  async fillAccountDetails(username, email, password, confirmPassword) {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(confirmPassword);
  }

  async fillPersonalDetails(firstName, lastName, phoneNumber) {
    if (firstName) await this.firstNameInput.fill(firstName);
    if (lastName) await this.lastNameInput.fill(lastName);
    if (phoneNumber) await this.phoneNumberInput.fill(phoneNumber);
  }

  async fillAddressDetails(country, city, address, state, postalCode) {
    if (country) await this.selectOption(this.countrySelect, country);
    if (city) await this.cityInput.fill(city);
    if (address) await this.addressInput.fill(address);
    if (state) await this.stateInput.fill(state);
    if (postalCode) await this.postalCodeInput.fill(postalCode);
  }

  async agreeToTerms() {
    await this.clickElement(this.agreeCheckbox);
  }

  async register() {
    await this.registerButton.click();
  }

  async completeRegistration(userData) {
    const {
      username,
      email,
      password,
      confirmPassword,
      firstName,
      lastName,
      phoneNumber,
      country,
      city,
      address,
      state,
      postalCode,
    } = userData;

    // Fill account details
    await this.fillAccountDetails(username, email, password, confirmPassword);

    // Fill personal details
    await this.fillPersonalDetails(firstName, lastName, phoneNumber);

    // Fill address details
    await this.fillAddressDetails(country, city, address, state, postalCode);

    // Agree to terms
    await this.agreeToTerms();

    // Submit registration
    await this.register();
  }

  async goToHome() {
    await this.homeBreadcrumbLink.click();
    await this.page.waitForLoadState('networkidle');
  }
}
