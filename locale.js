// tools/locale.js
require('dotenv').config();

const puppeteer = require('puppeteer');
const fs = require('fs');
const gamesConfig = require('../config/games.config');
const { locales, localeLabels } = require('../config/locale.config');

const screenshotDir = 'screenshots';

const [, , gameName, testType] = process.argv;
const gameConfig = gamesConfig[gameName];
const pwd = process.env.LAUNCHER_PASSWORD

let browser

if (!gameConfig) {
    console.error(`❌ Unknown game: ${gameName}`);
    process.exit(1);
}

(async () => {
    if (fs.existsSync(screenshotDir)) fs.rmSync(screenshotDir, { recursive: true, force: true });
    fs.mkdirSync(screenshotDir, { recursive: true });

    browser = await puppeteer.launch({
        headless: false
    });
    const page = await browser.newPage();

    await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115 Safari/537.36');

    await page.goto('https://launcher.avocadospins.com', { waitUntil: 'networkidle2' });
    await page.waitForSelector('form.login-form');
    await page.type('input[data-path="username"]', 'labrador', { delay: 50 });
    await page.type('input[data-path="password"]', pwd, { delay: 50 });

    await Promise.all([
        page.click('form.login-form button[type="submit"]'),
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
    ]);
    
    console.log('🔐 Form login done, continuing...');

    for (const locale of locales) {
        console.log(`\n🌍 Locale: ${locale}`);
        try {
            const label = localeLabels[locale] || locale;

            await page.click('[aria-label="Profile"]');
            await page.waitForSelector('span[data-position="right"]');
            await page.click('span[data-position="right"]');
            await page.waitForSelector('input[data-path="locale"]');
            await page.click('input[data-path="locale"]');
            await page.waitForSelector('[role="listbox"]');

            await page.evaluate((label) => {
                const items = [...document.querySelectorAll('[role="option"]')];
                const item = items.find(el => el.textContent.trim() === label);
                item?.click();
            }, label);

            await page.click('[aria-label="Profile"]');
            await page.waitForSelector('.game-card-container--label');
            await page.evaluate((matchText) => {
                const cards = [...document.querySelectorAll('.game-card-container--label')];
                const card = cards.find(el => el.textContent.includes(matchText));
                if (card) {
                    card.closest('.game-card-container--inner')
                        ?.querySelector('.game-card-container--play-btn--inner')?.click();
                }
            }, gameConfig.match);

            await page.waitForNavigation({ waitUntil: 'networkidle2' });
            const currentUrl = page.url();
            const gstoken = new URL(currentUrl).searchParams.get('gstoken');
            console.log(`[URL] ${currentUrl}`);

            if (!gstoken) throw new Error('No GSToken found');

            await runTest(gameName, testType, locale, gstoken);
            await page.goto('https://launcher.avocadospins.com', { waitUntil: 'networkidle2' });
        } catch (err) {
            console.error(`❌ Failed for ${locale}:`, err);
        }
    }

    await browser.close();
    console.log('\n🏁 Done with all locales.');
})();

async function runTest(game, type, locale, gstoken) {
    const { run } = require(`../tests/${type}`);
    const scenarios = gameConfig.scenarios || [];
    for (const scenario of scenarios) {
        await run({ browser, locale, gstoken, forcer: scenario.forcer, messages: scenario.messages, specialCases: scenario.specialCases });
    }
}

process.on('SIGINT', async () => {
    console.log('\n🛑 SIGINT received. Closing Puppeteer...');
    if (browser && browser.isConnected()) {
        await browser.close();
    }
    process.exit(0);
});