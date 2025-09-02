const puppeteer = require('puppeteer');
const path = require('path');
const games = require('../config/games.config');

const [, , gameName, testType, locale, gstoken] = process.argv;
const game = games[gameName];
if (!game) throw new Error(`Unknown game: ${gameName}`);

(async () => {
    const browser = await puppeteer.launch({
        headless: false,
        executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        dumpio: true,
        ignoreHTTPSErrors: true
    });
    const pages = await browser.pages();
    const page = pages.find(p => p.url().includes(gstoken)) || pages[pages.length - 1];

    if (!testType) {
        console.error('No test type specified.');
        process.exit(1);
    }

    try {
        const script = require(`./tests/${testType}.js`);
        await script.run({ page, game, locale, gstoken });
    } catch (err) {
        console.error(`Unknown test type or failed to load test script: ${testType}`);
        process.exit(1);
    }

    await page.close();
})();