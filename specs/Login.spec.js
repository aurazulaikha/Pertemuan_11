const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');
const LoginPage = require('../page/LoginPage');
const ScreenshotPage = require('../page/ScreenshotPage');
const VisualRegressionHelper = require('../utilities/VisualRegressionHelper');

describe('Saucedemo Login Automation', function () {
  let driver;
  let loginPage;
  let screenshotPage;
  let visualHelper;

  beforeEach(async function () {
    const options = new chrome.Options();
    options.addArguments('--window-size=1366,768');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    loginPage = new LoginPage(driver);
    screenshotPage = new ScreenshotPage(driver);
    visualHelper = new VisualRegressionHelper();

    await loginPage.open();
  });

  afterEach(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  async function runVisualCheck(fileName) {
    await screenshotPage.takeFullScreenshot(`current/${fileName}`);
    const vr = await visualHelper.compareImages(fileName);

    if (!vr.hasBaseline) {
      console.log(`[VR] Baseline dibuat untuk ${fileName}`);
    } else if (vr.match) {
      console.log(`[VR] Pass (${fileName}), diff pixels: ${vr.diffPixels}`);
    } else {
      console.log(
        `[VR] Ada selisih visual (${fileName}), diff pixels: ${vr.diffPixels}`
      );
    }

    expect(vr.match, `Visual regression gagal pada ${fileName}`).to.be.true;
  }

  it('Positive - login success dengan standard_user', async function () {
    await loginPage.login('standard_user', 'secret_sauce');

    const currentUrl = await driver.getCurrentUrl();
    const inventoryVisible = await loginPage.isInventoryDisplayed();

    expect(currentUrl).to.include('/inventory.html');
    expect(inventoryVisible).to.be.true;

    await runVisualCheck('login-success.png');
  });

  it('Negative - invalid username', async function () {
    await loginPage.login('user_salah_123', 'secret_sauce');

    const errorText = await loginPage.getErrorMessage();
    expect(errorText).to.include(
      'Username and password do not match any user in this service'
    );

    await runVisualCheck('negative-invalid-username.png');
  });

  it('Negative - wrong password', async function () {
    await loginPage.login('standard_user', 'password_salah');

    const errorText = await loginPage.getErrorMessage();
    expect(errorText).to.include(
      'Username and password do not match any user in this service'
    );

    await runVisualCheck('negative-wrong-password.png');
  });

  it('Negative - locked_out_user', async function () {
    await loginPage.login('locked_out_user', 'secret_sauce');

    const errorText = await loginPage.getErrorMessage();
    expect(errorText).to.include(
      'Sorry, this user has been locked out.'
    );

    await runVisualCheck('negative-locked-out-user.png');
  });
});
