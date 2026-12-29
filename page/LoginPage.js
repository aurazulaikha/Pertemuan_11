const { until } = require('selenium-webdriver');
const LOGIN_LOCATORS = require('../locator/LoginPage.locator');
const LocatorHelper = require('../locator/LocatorHelper');

class LoginPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(LOGIN_LOCATORS.url);
  }

  async usernameField() {
    const by = LocatorHelper.getBy(LOGIN_LOCATORS.selectors.usernameInput);
    return this.driver.wait(until.elementLocated(by), 10000);
  }

  async passwordField() {
    const by = LocatorHelper.getBy(LOGIN_LOCATORS.selectors.passwordInput);
    return this.driver.wait(until.elementLocated(by), 10000);
  }

  async loginBtn() {
    const by = LocatorHelper.getBy(LOGIN_LOCATORS.selectors.loginButton);
    return this.driver.wait(until.elementLocated(by), 10000);
  }

  async enterUsername(username) {
    const el = await this.usernameField();
    await el.clear();
    if (username !== '') {
      await el.sendKeys(username);
    }
  }

  async enterPassword(password) {
    const el = await this.passwordField();
    await el.clear();
    if (password !== '') {
      await el.sendKeys(password);
    }
  }

  async clickLogin() {
    const btn = await this.loginBtn();
    await btn.click();
  }

  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async getErrorMessage() {
    const by = LocatorHelper.getBy(LOGIN_LOCATORS.selectors.errorMessage);
    const errEl = await this.driver.wait(until.elementLocated(by), 10000);
    return (await errEl.getText()).trim();
  }

    async isInventoryDisplayed() {
    await this.driver.wait(until.urlContains('/inventory.html'), 10000);
    const by = LocatorHelper.getBy(LOGIN_LOCATORS.selectors.inventoryContainer);
    const el = await this.driver.wait(until.elementLocated(by), 10000);
    return await el.isDisplayed();
  }
}

module.exports = LoginPage;
