const { makeScreenshot } = require('../utils/screenshot');

async function run({ browser, locale, gstoken, forcer, messages, specialCases }) {
  return new Promise(resolve => {
    (async () => {
      let popupCount = 0;
      const testPage = await browser.newPage();

      testPage.on('console', async (msg) => {
        const args = msg.args();
        console.log(`🛠: ${msg.text()}`);

        if (args.length === 0) return;
        const firstArg = await args[0].jsonValue();
        const match = String(firstArg).match(/^%cEvent '(.+)'/);

        if (match && match[1]) {
          const eventName = match[1];
          console.log(`📦 Event caught: ${eventName}`);

          await testPage.evaluate((event) => {
            if (typeof window.handleTestEvent === 'function') {
              window.handleTestEvent(event);
            }
          }, eventName);
        }
      });

      const demoUrl = `https://gs.avocadospins.com/demo?gstoken=${gstoken}&locale=${locale}&debug=true`;
      await testPage.goto(demoUrl, { waitUntil: 'networkidle2' });
      console.log(`[URL] ${demoUrl}`);

      if (testPage.url().includes('error') || testPage.url().includes('invalid')) {
        console.error(`❌ Invalid token for ${locale}`);
        await testPage.close();
        resolve();
        return;
      }

      await testPage.exposeFunction('handleTestEvent', async (name) => {
        console.log(`📥 Event: ${name}`);
        const { width, height } = testPage.viewport();
        console.log(`viewport ${width} ${height}`);

        switch (name) {
          case 'Message':
            await new Promise(resolve => setTimeout(resolve, 500));
            await makeScreenshot(testPage, 'popup_message_' + (popupCount + 1), locale, 'popup');
            popupCount++;
            await new Promise(resolve => setTimeout(resolve, 500));
            console.log(`🖱️ Click to ${width / 2} ${height / 2}`);
            await testPage.mouse.click(width / 2, height / 2);
            await new Promise(resolve => setTimeout(resolve, 500));
            await testPage.evaluate(() => {
              if (window.$app?.ticker) {
                console.log('⚡ Restoring timeScale = 10');
                window.$app.ticker.timeScale = 10;
              }
            });
            await new Promise(resolve => setTimeout(resolve, 500));
            if (popupCount >= messages) {
              await testPage.close();
              resolve();
            }
            break;
          case 'Intro':
            await testPage.evaluate(() => {
              if (typeof window.handleTestEvent === 'function') {
                window.handleTestEvent('forcer:select');
              }
            });
            break;

          case 'forcer:ready':
            console.log('🕹️ Forcer ready');
            await testPage.keyboard.press('Space');
            break;

          case 'forcer:select':
            console.log(`🎯 Forcer: ${forcer} ...`);
            await testPage.evaluate(() => {
              const openBtn = [...document.querySelectorAll('div')].find(btn => btn.textContent === '✚');
              openBtn?.click();
            });

            await testPage.waitForSelector('select');
            await testPage.select('select', forcer);

            await testPage.evaluate(() => {
              const playBtn = [...document.querySelectorAll('div')].find(div => div.textContent === '▶');
              playBtn?.click();
            });

            await testPage.evaluate(() => {
              const closeBtn = [...document.querySelectorAll('div')].find(btn => btn.textContent === '✖');
              closeBtn?.click();
            });

            console.log('✅ Forcer set, ready to go');
            await testPage.evaluate(() => {
              if (typeof window.handleTestEvent === 'function') {
                window.handleTestEvent('forcer:ready');
              }
            });
            break;

          default:
            if (specialCases.includes(name)) {
              await new Promise(resolve => setTimeout(resolve, 500));
              await makeScreenshot(testPage, 'special_message_' + name, locale, 'popup');
              
              await new Promise(resolve => setTimeout(resolve, 500));
              console.log(`🖱️ Click to ${width / 2} ${height / 2}`);
              await testPage.mouse.click(width / 2, height / 2);
              await testPage.evaluate(() => {
                if (window.$app?.ticker) {
                  console.log('⚡ Restoring timeScale = 10');
                  window.$app.ticker.timeScale = 10;
                }
              });
              await new Promise(resolve => setTimeout(resolve, 500));
            }
            break;
        }
      });

      await testPage.evaluate((loc) => {
        console.error(`✅ Run for locale ${loc}`);

        window.addEventListener('test:event', (e) => {
          if (typeof window.handleTestEvent === 'function') {
            window.handleTestEvent(e.detail);
          } else {
            console.warn('⚠️ handleTestEvent undefined');
          }
        });

        if (window.$app?.ticker) {
          console.log('⚡ set timeScale = 10');
          window.$app.ticker.timeScale = 10;
        } else {
          console.warn('⚠️ $app.ticker not found');
        }
      }, locale);

      await testPage.mouse.click(450, 500);

      // Wait for game ticker to initialize and allow time for stability
      await testPage.evaluate(() => {
        if (window.$app?.ticker) {
          console.log('⚡ Initial timeScale = 10');
          window.$app.ticker.timeScale = 10;
        }
      });

      await new Promise(resolve => setTimeout(resolve, 1000)); // give the game a moment to settle

      await testPage.evaluate(() => {
        if (typeof window.handleTestEvent === 'function') {
          window.handleTestEvent('forcer:select');
        }
      });

    })();
  });
}

module.exports = { run };