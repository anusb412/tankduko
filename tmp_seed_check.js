const { generatePuzzle, freshSeed } = require('./src/game/logic');
for (let level = 1; level <= 20; level++) {
  const seedBase = freshSeed() + level * 9973;
  for (let i = 0; i < 50; i++) {
    const seed = seedBase + i;
    try {
      generatePuzzle({ boardLevel: level, seed });
    } catch (e) {
      console.log('fail', level, seed, e.message);
      process.exit(0);
    }
  }
}
console.log('no fail');
