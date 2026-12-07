// src/pages/BasePage.js
// Shared helpers for page objects. Only the helpers actually used by the
// page objects live here — dead helpers were removed (see git history).
export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async clickElement(locator) {
    await locator.click();
  }

  async fillInput(locator, value) {
    await locator.fill(value);
  }

  async selectOption(locator, value) {
    await locator.selectOption(value);
  }

  async isElementVisible(locator) {
    return await locator.isVisible();
  }
}
