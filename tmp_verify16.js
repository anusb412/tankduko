const { generatePuzzle } = require('./src/game/logic');
for (let seed = 1; seed <= 500; seed++) {
  try {
    generatePuzzle({ boardLevel: 16, seed });
  } catch (e) {
    console.log('fail', seed, e.message);
    process.exit(0);
  }
}
console.log('no fail for 16 seeds 1-500');
