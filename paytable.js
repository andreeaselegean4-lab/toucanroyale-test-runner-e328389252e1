const { makeScreenshot } = require('../utils/screenshot');
const { viewports } = require('../config/viewports.config');

async function elementExists(page, selector, timeout = 1000) {
  try {
    await page.waitForSelector(selector, { timeout });
    return true;
  } catch (error) {
    return false;
  }
}

exports.run = async ({ browser, locale, gstoken }) => {
  const page = await browser.newPage();
  const demoUrl = `https://gs.avocadospins.com/demo?gstoken=${gstoken}&locale=${locale}&debug=true`;

  for (const { width, height, device, orientation } of viewports) {
    await page.setViewport({ width, height });
    console.log('⚠️ test viewport:', width, height)
    await page.goto(demoUrl, { waitUntil: 'networkidle2' });

    await new Promise(resolve => setTimeout(resolve, 1000))
    await page.mouse.click(450, 500);

    await page.evaluate(() => {
      if (window.$app?.ticker) {
        window.$app.ticker.timeScale = 1;
      }
    });

    await new Promise(resolve => setTimeout(resolve, 500))

    try {
      // Check if hamburger button exists
      const hasHamburger = await elementExists(page, '.game-button.hamburger-button');

      if (hasHamburger) {
        console.log('Found hamburger button');

        // Click on hamburger
        const hamburgerButton = await page.waitForSelector('.game-button.hamburger-button.enabled.interactive', { timeout: 5000 });
        console.log('Clicking hamburger:', hamburgerButton);
        await hamburgerButton.click({ delay: 100 });

        // Search for nested buttons by priority
        const hasDrawerButton = await elementExists(page, '.pay-table-button-drawer', 2000);

        if (hasDrawerButton) {
          console.log('Found drawer button');
          const drawerButton = await page.waitForSelector('.pay-table-button-drawer', { timeout: 5000 });
          console.log('Clicking drawer:', drawerButton);
          await drawerButton.click({ delay: 100 });
        } else {
          // If no drawer, search for secondary-button
          console.log('Drawer button not found, searching for secondary-button');
          const secondaryButton = await page.waitForSelector('.game-button.secondary-button.enabled.interactive', { timeout: 5000 });
          console.log('Clicking secondary:', secondaryButton);
          await secondaryButton.click({ delay: 100 });
        }

      } else {
        // If no hamburger, search for menu-button
        console.log('Hamburger not found, searching for menu-button');
        const menuButton = await page.waitForSelector('.game-button.menu-button.enabled.interactive', { timeout: 5000 });
        console.log('Clicking menu:', menuButton);
        await menuButton.click({ delay: 100 });
      }

    } catch (error) {
      console.error('Error while searching and clicking buttons:', error);
    }

    await page.waitForSelector('.modal__wrapper', { timeout: 10000 });

    let index = 1;
    while (index <= 7) {
      await new Promise(resolve => setTimeout(resolve, 500))
      const folder = `paytable/${locale}/${device}/${orientation}`;
      await makeScreenshot(page, `paytable_${index}`, locale, folder);
      index++;

      try {
        await page.click('.modal-right-container');
      } catch {
        break;
      }
    }

    await page.reload({ waitUntil: 'networkidle2' });
  }

  await page.close();
};