import {
  makeRng,
  generatePuzzle,
  emptyBoard,
  CELL,
  findViolations,
  resolveBoardCellAction,
  isSolved,
  nextHint,
  analyzeLogicSolve,
  puzzleParamsForLevel,
  freshSeed,
} from './logic';

describe('Game Logic', () => {
  it('makeRng is deterministic', () => {
    const rng1 = makeRng(12345);
    const rng2 = makeRng(12345);
    expect(rng1()).toBe(rng2());
    expect(rng1()).toBe(rng2());
  });

  it('generates a valid puzzle', () => {
    const puzzle = generatePuzzle({ size: 6, seed: 100, maxDifficulty: 2, givenCount: 1 });
    expect(puzzle.size).toBe(6);
    expect(puzzle.givens.length).toBe(1);
  });

  it('detects row/column/touch violations', () => {
    const board = emptyBoard(6);
    board[0][0] = CELL.HAT;
    board[0][3] = CELL.HAT;
    expect(findViolations(board).length).toBeGreaterThan(0);
  });

  it('detects region violations when regions are supplied', () => {
    const puzzle = generatePuzzle({ size: 6, seed: 777, maxDifficulty: 2, givenCount: 1 });
    const board = emptyBoard(6);
    let placed = null;
    outer:
    for (let r1 = 0; r1 < 6; r1++) for (let c1 = 0; c1 < 6; c1++) for (let r2 = 0; r2 < 6; r2++) for (let c2 = 0; c2 < 6; c2++) {
      if (r1 === r2 && c1 === c2) continue;
      if (r1 === r2 || c1 === c2) continue; // keep row/col clean so only the region rule is broken
      if (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1) continue; // keep them non-touching
      if (puzzle.regions[r1][c1] === puzzle.regions[r2][c2]) {
        board[r1][c1] = CELL.HAT;
        board[r2][c2] = CELL.HAT;
        placed = true;
        break outer;
      }
    }
    expect(placed).toBe(true);
    expect(findViolations(board, puzzle.regions).length).toBe(2);
    // Without the regions argument the same-region duplicate is invisible.
    expect(findViolations(board).length).toBe(0);
  });

  it('identifies solved state', () => {
    const puzzle = generatePuzzle({ size: 6, seed: 42, maxDifficulty: 2, givenCount: 1 });
    const board = emptyBoard(6);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (puzzle.solution[r][c]) board[r][c] = CELL.HAT;
      }
    }
    expect(isSolved(board, puzzle.regions)).toBe(true);
  });

  it('matches Meowdoku controls: single tap marks/unmarks an X, double tap always places or removes a hat', () => {
    // Single tap cycles EMPTY -> MARK -> EMPTY, independent of legality.
    expect(resolveBoardCellAction({ currentValue: CELL.EMPTY, isDoubleTap: false })).toBe(CELL.MARK);
    expect(resolveBoardCellAction({ currentValue: CELL.MARK, isDoubleTap: false })).toBe(CELL.EMPTY);
    // Double tap always places a hat, even where it would be illegal — the
    // screen is responsible for charging a heart, not for silently
    // downgrading the tap into an X.
    expect(resolveBoardCellAction({ currentValue: CELL.EMPTY, isDoubleTap: true })).toBe(CELL.HAT);
    expect(resolveBoardCellAction({ currentValue: CELL.MARK, isDoubleTap: true })).toBe(CELL.HAT);
    // Tapping a placed hat always picks it back up.
    expect(resolveBoardCellAction({ currentValue: CELL.HAT, isDoubleTap: false })).toBe(CELL.EMPTY);
    expect(resolveBoardCellAction({ currentValue: CELL.HAT, isDoubleTap: true })).toBe(CELL.EMPTY);
  });

  it('provides a valid hint', () => {
    const puzzle = generatePuzzle({ size: 6, seed: 42, maxDifficulty: 2, givenCount: 1 });
    const board = emptyBoard(6);
    const hint = nextHint(board, puzzle.solution);
    expect(hint).not.toBeNull();
    expect(puzzle.solution[hint[0]][hint[1]]).toBe(true);
  });

  it('boards 1-20 always have an obvious region-singleton first move', () => {
    for (let level = 1; level <= 20; level++) {
      const params = puzzleParamsForLevel(level);
      expect(params.maxDifficulty).toBe(1);
      expect(params.givenCount).toBe(1);
      const puzzle = generatePuzzle({
        boardLevel: level,
        seed: freshSeed() + level * 9973,
      });
      expect(puzzle.givens.length).toBe(1);
      const analysis = analyzeLogicSolve(puzzle.size, puzzle.regions, puzzle.givens, 1);
      expect(analysis.ok).toBe(true);
      expect(analysis.firstIsRegionSingle).toBe(true);
    }
  }, 180000);

  it('play-again seeds produce different layouts', () => {
    const a = generatePuzzle({ boardLevel: 4, seed: 111 });
    const b = generatePuzzle({ boardLevel: 4, seed: 222 });
    expect(JSON.stringify(a.regions)).not.toBe(JSON.stringify(b.regions));
  });
});
