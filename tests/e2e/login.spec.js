// tests/e2e/login.spec.js
import { test, expect } from '../../src/fixtures/testFixtures.js';

test.describe('Login Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page
    await page.goto('/');
    // LoginPage methods will handle clicking UserMenu to show the form
  });

  test('Successful login with valid credentials @smoke @regression', async ({
    page,
    loginPage,
    registrationPage,
  }) => {
    // The site has no stable demo account (the old hard-coded
    // testuser_yousaf / Test1234 no longer exists on the live site), so
    // register a fresh account first and then log in with it. This keeps
    // the test self-contained and meaningful.
    const timestamp = Date.now();
    const username = `t${timestamp}`;
    const password = 'Test1234';

    await page.goto('/#/register');
    await registrationPage.completeRegistration({
      username,
      email: `testuser_${timestamp}@test.com`,
      password,
      confirmPassword: password,
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
      country: 'United States',
      city: 'New York',
      address: '123 Main Street',
      state: 'NY',
      postalCode: '10001',
    });
    // Registration submits and navigates away from the register page
    // (the live site lands on about:blank); go home to get back to the app.
    await expect(page).not.toHaveURL(/.*#\/register/, { timeout: 60000 });
    await page.goto('/');

    // Log in with the new account.
    await loginPage.login(username, password);

    // Assert the login actually succeeded: the login form closes (the
    // SIGN IN button is gone), no error message is shown, and the user
    // menu now shows the username and offers Sign out — which only exist
    // for logged-in users.
    await expect(loginPage.signInButton).toBeHidden();
    await expect(page.locator('body')).not.toContainText('Incorrect user name or password');
    await page.locator('#hrefUserIcon').click();
    await expect(page.getByRole('link', { name: 'Sign out', exact: true })).toBeVisible();
  });

  test('Failed login with invalid credentials @regression', async ({ loginPage, page }) => {
    // Attempt login with invalid credentials
    await loginPage.login('invaliduser', 'wrongpassword');

    // The login must fail: the site shows its error, the login form stays
    // open (SIGN IN is still there), and we are still on the home page.
    await expect(page.locator('body')).toContainText('Incorrect user name or password.');
    await expect(loginPage.signInButton).toBeVisible();
    await expect(page).toHaveURL(/.*#\/$/);
  });

  test('User can clear login form @regression', async ({ loginPage }) => {
    // Ensure login form is visible
    await loginPage.ensureLoginFormVisible();

    // Fill form
    await loginPage.usernameInput.fill('testuser');
    await loginPage.passwordInput.fill('password123');

    // Clear form
    await loginPage.usernameInput.clear();
    await loginPage.passwordInput.clear();

    // Verify fields are empty
    expect(await loginPage.usernameInput.inputValue()).toBe('');
    expect(await loginPage.passwordInput.inputValue()).toBe('');
  });

  test('Remember Me checkbox can be selected for valid credentials @regression', async ({
    loginPage,
  }) => {
    await loginPage.ensureLoginFormVisible();
    await loginPage.usernameInput.fill('testuser');
    await loginPage.passwordInput.fill('password123');
    await loginPage.rememberMeCheckbox.check();

    await expect(loginPage.rememberMeCheckbox).toBeChecked();
    await expect(loginPage.signInButton).toBeEnabled();
  });

  test.describe('Data-driven login tests', () => {
    const invalidCredentials = [
      {
        username: 'invaliduser',
        password: 'wrongpass',
        description: 'Invalid user',
        expectError: true,
      },
      {
        username: '',
        password: 'TestPassword@123',
        description: 'Empty username',
        expectError: false,
      },
      {
        username: 'testuser123',
        password: '',
        description: 'Empty password',
        expectError: false,
      },
    ];

    invalidCredentials.forEach(({ username, password, description, expectError }) => {
      test(`Login fails with ${description}`, async ({ loginPage, page }) => {
        await loginPage.login(username, password);

        // Login must not succeed: the form stays open and we are still
        // on the home page.
        await expect(loginPage.signInButton).toBeVisible();
        await expect(page).toHaveURL(/.*#\/$/);

        // A submitted bad login shows the site's error. Empty
        // credentials are never submitted (client-side validation),
        // so no error appears for those cases.
        if (expectError) {
          await expect(page.locator('body')).toContainText('Incorrect user name or password.');
        }
      });
    });
  });
});
