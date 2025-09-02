const { spawn } = require('child_process');
const readline = require('readline');
const path = require('path');
const gamesConfig = require('./config/games.config');

const games = Object.keys(gamesConfig);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log('🎮 Select a game:');
games.forEach((g, i) => console.log(`${i + 1}. ${g}`));

rl.question('\nEnter game number: ', (gameAnswer) => {
  const gameIndex = parseInt(gameAnswer, 10) - 1;
  const selectedGame = games[gameIndex];

  if (!selectedGame) return exitWithError('Invalid game');

  const testTypes = ['popups', 'paytable', 'splashscreen'];
  console.log('\n🧪 Select test type:');
  testTypes.forEach((t, i) => console.log(`${i + 1}. ${t}`));

  rl.question('\nEnter test type: ', (testTypeAnswer) => {
    const testIndex = parseInt(testTypeAnswer, 10) - 1;
    const selectedTest = testTypes[testIndex];

    if (!selectedTest) return exitWithError('Invalid test type');

    const child = spawn('node', ['./tools/locale.js', selectedGame, selectedTest], {
      stdio: 'inherit'
    });

    child.on('exit', (code) => process.exit(code));
  });
});

function exitWithError(msg) {
  console.error('❌ ' + msg);
  rl.close();
  process.exit(1);
}