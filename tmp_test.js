const { generatePuzzle } = require('./src/game/logic');
for (let seed = 1; seed <= 5; seed++) {
  try {
    const p = generatePuzzle({ boardLevel: 1, seed });
    console.log('seed', seed, 'size', p.size, 'regions', p.regions?.length, 'given', p.given, 'solutionCount', p.solution.flat().filter(Boolean).length);
  } catch (e) {
    console.error('seed', seed, 'error', e.message);
  }
}
