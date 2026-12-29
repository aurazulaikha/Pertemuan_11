const { By } = require('selenium-webdriver');

class LocatorHelper {
  static getBy(locatorObj) {
    switch (locatorObj.type) {
      case 'id':
        return By.id(locatorObj.value);
      case 'css':
        return By.css(locatorObj.value);
      case 'xpath':
        return By.xpath(locatorObj.value);
      case 'name':
        return By.name(locatorObj.value);
      default:
        throw new Error(`Tipe locator tidak dikenal: ${locatorObj.type}`);
    }
  }
}

module.exports = LocatorHelper;
