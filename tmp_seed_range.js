const { generatePuzzle } = require('./src/game/logic');
for (let level = 1; level <= 20; level++) {
  for (let seed = 1; seed <= 500; seed++) {
    try {
      generatePuzzle({ boardLevel: level, seed });
    } catch (e) {
      console.log('fail', level, seed, e.message);
      process.exit(0);
    }
  }
}
console.log('no fail 1-20 seeds 1-500');
