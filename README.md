# 🧪 Test Runner — Puppeteer-based Visual Testing

**Test Runner** is a CLI automation tool built with Puppeteer. It helps QA teams run visual popup checks across all supported game locales, showcasing how automation can streamline manual testing workflows.

---

## 🚀 Available Scripts

### `locale-popups` (main script)

📸 Automatically opens the game (rn Thunder Vault) via [AvocadoSpins Launcher](https://launcher.avocadospins.com), switches through all supported locales, and captures **two popup screenshots per locale**.

**What it does:**

- 🔐 Logs into the launcher using HTTP Basic Auth
- 🌍 Changes locale using the launcher UI (Mantine Select)
- 🎮 Launches the "Thunder Vault: Hold & Win" game
- ⚡ Speeds up gameplay with `$app.ticker.timeScale = 10`
- 🌍 Run forcer Coingame with no win and starts spin
- 📥 Waits for two `%cEvent 'Message'` events and captures screenshots
- 📁 Saves output images to `screenshots/<locale>/`

---

## 📂 Project Structure

```
📦 test-runner/
 ┣ 📂 config/                   # Configuration files for games, locales, viewports
 ┃ ┣ 📜 games.config.js        # Game list and settings
 ┃ ┣ 📜 locale.config.js       # Supported locales with labels
 ┃ ┗ 📜 viewports.config.js    # Device/viewports presets used in tests
 ┣ 📂 screenshots/             # Output folder for generated screenshots
 ┣ 📂 tests/                   # Test logic for different UI components
 ┃ ┣ 📜 paytable.js            # Paytable capture logic per device & locale
 ┃ ┣ 📜 popups.js              # Popup capture via forcer event triggers
 ┃ ┗ 📜 splashscreen.js        # Optional splashscreen test (WIP/Example)
 ┣ 📂 tools/                   # Orchestrators and runners
 ┃ ┣ 📜 locale.js              # Main test driver for all locales
 ┃ ┗ 📜 test-runner.js         # Internal utility used by CLI
 ┣ 📂 utils/                   # Shared utilities
 ┃ ┗ 📜 screenshot.js          # Screenshot logic with folder structuring
 ┣ 📜 .env                     # Environment variables (e.g., auth credentials)
 ┣ 📜 .gitignore
 ┣ 📜 index.js                 # CLI entry point (interactive test selection)
 ┣ 📜 package.json
 ┣ 📜 package-lock.json
 ┗ 📜 README.md
```

---

## 🧠 How to Use

### 1. Install

```bash
npm install
```

```
add launcher password to .env
```

### 2. Run the CLI

```bash
npm run test
```

You'll see a list of available games:

```
🎮 Select a game:
1. Thunder Vault
2. Vault Lock
3. Eight Bullets
```

Select a number, you'll see a list avaliable tests
```
🧪 Select test type:
1. popups
2. paytable
3. splashscreen
```

Select a test and the tool will take care of the rest.

---

## 📦 Output

All screenshots are saved to `screenshots/<locale>/`.  

---

## 🔐 Auth Info

The launcher is protected by HTTP Basic Auth.

**Default credentials:**  
`username: labrador`  
`password: ***` ← add to .env

---
## 🧰 TODO

Support different forcers/scenarios

---

## 🧰 Planned Extensions

TBD

---

## 🤝 Contribution

This tool was built as an internal prototype.  
Ideas, improvements, or external integrations are welcome!

---

## 📸 Sample Output

```bash
🌍 Testing locale: fr
✅ Forcer set, ready to go
📸 popup_1.png saved
📸 popup_2.png saved
```

---

**Enjoy visual testing automation ✨**

