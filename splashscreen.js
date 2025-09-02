const { makeScreenshot } = require('../utils/screenshot'); 
const { viewports } = require('../config/viewports.config'); 

exports.run = async ({ browser, locale, gstoken }) => {
  const page = await browser.newPage();
  const demoUrl = `https://gs.avocadospins.com/demo?gstoken=${gstoken}&locale=${locale}&debug=true`;

  for (const { width, height, device, orientation } of viewports) {
    await page.setViewport({ width, height });
    await page.goto(demoUrl, { waitUntil: 'networkidle2' });
    await makeScreenshot(page, `splashscreen`, locale, `splashscreen/${locale}/${device}/${orientation}`);
    await new Promise(resolve => setTimeout(resolve, 1000))
    await page.reload({ waitUntil: 'networkidle2' });
  }

  await page.close();
};