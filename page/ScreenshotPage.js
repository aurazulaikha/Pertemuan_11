const fs = require('fs');
const path = require('path');

class ScreenshotPage {
  constructor(driver) {
    this.driver = driver;
    this.baseDir = path.join(__dirname, '..', 'screenshots');
  }

  async takeFullScreenshot(relativeFilePath) {
    const fullPath = path.join(this.baseDir, relativeFilePath);
    const dir = path.dirname(fullPath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const base64Img = await this.driver.takeScreenshot();
    fs.writeFileSync(fullPath, base64Img, 'base64');
    return fullPath;
  }
}

module.exports = ScreenshotPage;
