const fs = require('fs');
const path = require('path');

const makeScreenshot = async (page, name, locale, type = 'default') => {
  const now = new Date();
  const shortId = `${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}${String(now.getMilliseconds()).padStart(3, '0')}`;
  const folder = path.join('screenshots', type, locale);
  fs.mkdirSync(folder, { recursive: true });

  const fileName = `${name}__${shortId}.png`;
  const filePath = path.join(folder, fileName);
  await page.screenshot({ path: filePath });
  console.log(`📸 Screenshot: ${filePath}`);
};

module.exports = {makeScreenshot};