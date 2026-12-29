const fs = require('fs');
const path = require('path');
const pixelmatch = require('pixelmatch');
const { PNG } = require('pngjs');

class VisualRegressionHelper {
  constructor(threshold = 0.1, maxDiffRatio = 0.01) {
    this.threshold = threshold;
    this.maxDiffRatio = maxDiffRatio;
    this.screenshotsDir = path.join(__dirname, '..', 'screenshots');
    this.baselineDir = path.join(this.screenshotsDir, 'baseline');
    this.currentDir = path.join(this.screenshotsDir, 'current');
    this.diffDir = path.join(this.screenshotsDir, 'diff');

    [this.baselineDir, this.currentDir, this.diffDir].forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async compareImages(imageName) {
    const baselinePath = path.join(this.baselineDir, imageName);
    const currentPath = path.join(this.currentDir, imageName);
    const diffPath = path.join(this.diffDir, imageName);

    if (!fs.existsSync(currentPath)) {
      throw new Error(`File current tidak ditemukan: ${currentPath}`);
    }

    if (!fs.existsSync(baselinePath)) {
      fs.copyFileSync(currentPath, baselinePath);
      return {
        hasBaseline: false,
        match: true,
        diffPixels: 0,
        diffRatio: 0,
      };
    }

    const imgBaseline = PNG.sync.read(fs.readFileSync(baselinePath));
    const imgCurrent = PNG.sync.read(fs.readFileSync(currentPath));

    if (
      imgBaseline.width !== imgCurrent.width ||
      imgBaseline.height !== imgCurrent.height
    ) {
      throw new Error(
        `Ukuran gambar berbeda (${imgBaseline.width}x${imgBaseline.height} vs ${imgCurrent.width}x${imgCurrent.height}) pada ${imageName}`
      );
    }

    const { width, height } = imgBaseline;
    const diffImg = new PNG({ width, height });

    const diffPixels = pixelmatch(
      imgBaseline.data,
      imgCurrent.data,
      diffImg.data,
      width,
      height,
      { threshold: this.threshold }
    );

    const totalPixels = width * height;
    const diffRatio = diffPixels / totalPixels;
    const isMatch = diffRatio <= this.maxDiffRatio;

    if (!isMatch) {
      fs.writeFileSync(diffPath, PNG.sync.write(diffImg));
    }

    return {
      hasBaseline: true,
      match: isMatch,
      diffPixels,
      diffRatio,
    };
  }
}

module.exports = VisualRegressionHelper;
