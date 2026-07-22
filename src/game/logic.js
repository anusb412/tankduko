// Tankduko core game logic — pure JS, no dependencies.
// Rules: exactly one cat per row, per column, per region, and no two cats
// may touch (including diagonally). Every generated puzzle is guaranteed unique.

export const DIFFICULTIES = {
  recruit:   { key: 'recruit',   label: 'Recruit',   size: 6  },
  veteran:   { key: 'veteran',   label: 'Veteran',   size: 7  },
  elite:     { key: 'elite',     label: 'Elite',     size: 8  },
  commander: { key: 'commander', label: 'Commander', size: 9  },
  general:   { key: 'general',   label: 'General',   size: 10 },
};

// ---------------- Deterministic RNG (mulberry32) ----------------
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Region layout without predetermined tank positions: N random seeds grow
// simultaneously via multi-source BFS. Produces balanced, contiguous regions.
function seedRegions(n, rng) {
  const region = Array.from({ length: n }, () => new Array(n).fill(-1));
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push([r, c]);
  const seeds = shuffled(cells, rng).slice(0, n);
  const frontiers = seeds.map(([r, c], i) => {
    region[r][c] = i;
    return [[r, c]];
  });
  let remaining = n * n - n;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  while (remaining > 0) {
    let progressed = false;
    const order = shuffled(Array.from({ length: n }, (_, i) => i), rng);
    for (const id of order) {
      const front = frontiers[id];
      if (!front.length) continue;
      const idx = Math.floor(rng() * front.length);
      const [r, c] = front[idx];
      const dOrder = shuffled(dirs, rng);
      let claimed = false;
      for (const [dr, dc] of dOrder) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
        if (region[nr][nc] !== -1) continue;
        region[nr][nc] = id;
        front.push([nr, nc]);
        remaining--; progressed = true; claimed = true;
        break;
      }
      if (!claimed) front.splice(idx, 1);
    }
    if (!progressed) break;
  }
  if (remaining > 0) return null;
  return region;
}

// ---------------- Solver (uniqueness check) ----------------
// Returns number of solutions, capped at `cap`.
export function countSolutions(n, regions, cap = 2) {
  // Precompute region cell lists.
  const regionCells = Array.from({ length: n }, () => []);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) regionCells[regions[r][c]].push([r, c]);
  }
  const usedRow = new Array(n).fill(false);
  const usedCol = new Array(n).fill(false);
  const placed = []; // [r, c] entries
  let count = 0;

  function touches(r, c) {
    for (const [pr, pc] of placed) {
      if (Math.abs(pr - r) <= 1 && Math.abs(pc - c) <= 1) return true;
    }
    return false;
  }

  // Solve region-by-region ordered by fewest available cells first (heuristic).
  function bt(regionIdx, order) {
    if (regionIdx === n) { count++; return; }
    const rid = order[regionIdx];
    for (const [r, c] of regionCells[rid]) {
      if (usedRow[r] || usedCol[c]) continue;
      if (touches(r, c)) continue;
      usedRow[r] = true; usedCol[c] = true; placed.push([r, c]);
      bt(regionIdx + 1, order);
      placed.pop(); usedRow[r] = false; usedCol[c] = false;
      if (count >= cap) return;
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
    .sort((a, b) => regionCells[a].length - regionCells[b].length);
  bt(0, order);
  return count;
}

/** Grid size / logic tier / starting clues from campaign board level. */
export function puzzleParamsForLevel(level) {
  const lvl = Math.max(1, level | 0);
  const size = Math.min(12, 5 + Math.floor((lvl - 1) / 5));

  // 1–20: always naked-singles solvable (no guessing). Exactly one starter clue.
  // 21+: intersections allowed; may need deeper reading / hints.
  if (lvl <= 20) {
    return { size, maxDifficulty: 1, givenCount: 1, easy: true };
  }
  if (lvl <= 40) {
    return { size, maxDifficulty: 2, givenCount: 1, easy: false };
  }
  return { size, maxDifficulty: 2, givenCount: 1, easy: false };
}

/** Stable hash helper (optional). Prefer freshSeed() for play sessions. */
export function seedForBoardLevel(level, revision = 7) {
  let x = ((level | 0) * 2654435761) ^ (revision * 974711);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

/** New random seed every play / play-again. */
export function freshSeed() {
  return ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
}

function regionStats(n, regions) {
  const sizes = new Array(n).fill(0);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) sizes[regions[r][c]]++;
  return {
    max: Math.max(...sizes),
    min: Math.min(...sizes),
    sizes,
  };
}

/**
 * Logic solver with technique tiers.
 * maxDifficulty 1 = naked singles only (easy / tutorial).
 * maxDifficulty 2 = + row/col/region intersections.
 *
 * Easy-friendly metrics:
 * - firstIsRegionSingle: first forced move is "only cell left in a color"
 * - regionSingleSteps: how many placements were region-singles (most human-obvious)
 */
export function analyzeLogicSolve(n, regions, givenTanks, maxDifficulty = 2) {
  const possible = Array.from({ length: n }, () => new Array(n).fill(true));
  const rowDone = new Array(n).fill(false);
  const colDone = new Array(n).fill(false);
  const regDone = new Array(n).fill(false);
  let placedCount = 0;
  let score = 0;
  let steps = 0;
  let regionSingleSteps = 0;
  let firstIsRegionSingle = false;

  function countRow(r) { let k = 0; for (let c = 0; c < n; c++) if (possible[r][c]) k++; return k; }
  function countCol(c) { let k = 0; for (let r = 0; r < n; r++) if (possible[r][c]) k++; return k; }
  function countReg(reg) {
    let k = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (regions[r][c] === reg && possible[r][c]) k++;
    }
    return k;
  }

  function eliminate(r, c) {
    if (!possible[r][c]) return true;
    possible[r][c] = false;
    if (!rowDone[r] && countRow(r) === 0) return false;
    if (!colDone[c] && countCol(c) === 0) return false;
    const reg = regions[r][c];
    if (!regDone[reg] && countReg(reg) === 0) return false;
    return true;
  }

  function placeTank(r, c) {
    if (rowDone[r] || colDone[c] || regDone[regions[r][c]]) return false;
    if (!possible[r][c]) return false;
    rowDone[r] = true; colDone[c] = true; regDone[regions[r][c]] = true;
    placedCount++;
    possible[r][c] = false;
    for (let rr = 0; rr < n; rr++) for (let cc = 0; cc < n; cc++) {
      if (!possible[rr][cc]) continue;
      if (
        rr === r || cc === c || regions[rr][cc] === regions[r][c] ||
        (Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1)
      ) {
        if (!eliminate(rr, cc)) return false;
      }
    }
    return true;
  }

  function findNakedSingles() {
    const found = [];
    for (let r = 0; r < n; r++) {
      if (rowDone[r]) continue;
      let count = 0, tgt = null;
      for (let c = 0; c < n; c++) if (possible[r][c]) { count++; tgt = [r, c]; }
      if (count === 0) return { dead: true };
      if (count === 1) found.push({ cell: tgt, kind: 'row' });
    }
    for (let c = 0; c < n; c++) {
      if (colDone[c]) continue;
      let count = 0, tgt = null;
      for (let r = 0; r < n; r++) if (possible[r][c]) { count++; tgt = [r, c]; }
      if (count === 0) return { dead: true };
      if (count === 1) found.push({ cell: tgt, kind: 'col' });
    }
    for (let reg = 0; reg < n; reg++) {
      if (regDone[reg]) continue;
      let count = 0, tgt = null;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg && possible[r][c]) { count++; tgt = [r, c]; }
      }
      if (count === 0) return { dead: true };
      if (count === 1) found.push({ cell: tgt, kind: 'reg' });
    }
    const seen = new Set();
    const uniq = [];
    for (const item of found) {
      const [r, c] = item.cell;
      const k = r + ',' + c;
      if (seen.has(k)) {
        // upgrade to region if we also found it as reg
        if (item.kind === 'reg') {
          const existing = uniq.find((u) => u.cell[0] === r && u.cell[1] === c);
          if (existing) existing.kind = 'reg';
        }
        continue;
      }
      seen.add(k);
      uniq.push(item);
    }
    return { dead: false, singles: uniq };
  }

  function applyIntersections() {
    let changed = false;
    for (let reg = 0; reg < n; reg++) {
      if (regDone[reg]) continue;
      let sharedRow = -1, ok = true;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg && possible[r][c]) {
          if (sharedRow === -1) sharedRow = r;
          else if (sharedRow !== r) ok = false;
        }
      }
      if (ok && sharedRow !== -1) {
        for (let c = 0; c < n; c++) {
          if (regions[sharedRow][c] !== reg && possible[sharedRow][c]) {
            if (!eliminate(sharedRow, c)) return { ok: false };
            changed = true;
          }
        }
      }
    }
    for (let reg = 0; reg < n; reg++) {
      if (regDone[reg]) continue;
      let sharedCol = -1, ok = true;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg && possible[r][c]) {
          if (sharedCol === -1) sharedCol = c;
          else if (sharedCol !== c) ok = false;
        }
      }
      if (ok && sharedCol !== -1) {
        for (let r = 0; r < n; r++) {
          if (regions[r][sharedCol] !== reg && possible[r][sharedCol]) {
            if (!eliminate(r, sharedCol)) return { ok: false };
            changed = true;
          }
        }
      }
    }
    for (let r = 0; r < n; r++) {
      if (rowDone[r]) continue;
      let sharedReg = -1, ok = true;
      for (let c = 0; c < n; c++) if (possible[r][c]) {
        const reg = regions[r][c];
        if (sharedReg === -1) sharedReg = reg;
        else if (sharedReg !== reg) ok = false;
      }
      if (ok && sharedReg !== -1) {
        for (let rr = 0; rr < n; rr++) for (let cc = 0; cc < n; cc++) {
          if (rr !== r && regions[rr][cc] === sharedReg && possible[rr][cc]) {
            if (!eliminate(rr, cc)) return { ok: false };
            changed = true;
          }
        }
      }
    }
    for (let c = 0; c < n; c++) {
      if (colDone[c]) continue;
      let sharedReg = -1, ok = true;
      for (let r = 0; r < n; r++) if (possible[r][c]) {
        const reg = regions[r][c];
        if (sharedReg === -1) sharedReg = reg;
        else if (sharedReg !== reg) ok = false;
      }
      if (ok && sharedReg !== -1) {
        for (let rr = 0; rr < n; rr++) for (let cc = 0; cc < n; cc++) {
          if (cc !== c && regions[rr][cc] === sharedReg && possible[rr][cc]) {
            if (!eliminate(rr, cc)) return { ok: false };
            changed = true;
          }
        }
      }
    }
    return { ok: true, changed };
  }

  for (const [r, c] of givenTanks) {
    if (!placeTank(r, c)) {
      return { ok: false, score: 1e9, steps: 0, regionSingleSteps: 0, firstIsRegionSingle: false };
    }
  }

  let first = findNakedSingles();
  if (first.dead) {
    return { ok: false, score: 1e9, steps: 0, regionSingleSteps: 0, firstIsRegionSingle: false };
  }
  if (maxDifficulty <= 1 && first.singles.length === 0 && placedCount < n) {
    return { ok: false, score: 1e9, steps: 0, regionSingleSteps: 0, firstIsRegionSingle: false };
  }

  let guard = 0;
  while (placedCount < n && guard++ < n * n * 4) {
    let singles = findNakedSingles();
    if (singles.dead) {
      return { ok: false, score: 1e9, steps, regionSingleSteps, firstIsRegionSingle };
    }

    if (singles.singles.length === 0) {
      if (maxDifficulty < 2) {
        return { ok: false, score: 1e9, steps, regionSingleSteps, firstIsRegionSingle };
      }
      const ix = applyIntersections();
      if (!ix.ok || !ix.changed) {
        return { ok: false, score: 1e9, steps, regionSingleSteps, firstIsRegionSingle };
      }
      score += 8;
      continue;
    }

    // Prefer region singles — "only square left in this color" is the obvious human move.
    singles.singles.sort((a, b) => {
      const ar = a.kind === 'reg' ? 0 : 1;
      const br = b.kind === 'reg' ? 0 : 1;
      if (ar !== br) return ar - br;
      return countReg(regions[a.cell[0]][a.cell[1]]) - countReg(regions[b.cell[0]][b.cell[1]]);
    });

    const pick = singles.singles[0];
    const [r, c] = pick.cell;
    const isReg = pick.kind === 'reg';
    if (isReg) {
      regionSingleSteps++;
      if (steps === 0) firstIsRegionSingle = true;
      score += 0.6;
    } else {
      score += 3.5; // row/col-only singles are much harder to spot without marks
    }
    if (!placeTank(r, c)) {
      return { ok: false, score: 1e9, steps, regionSingleSteps, firstIsRegionSingle };
    }
    steps++;
  }

  if (placedCount !== n) {
    return { ok: false, score: 1e9, steps, regionSingleSteps, firstIsRegionSingle };
  }
  return { ok: true, score, steps, regionSingleSteps, firstIsRegionSingle };
}

function isLogicallySolvable(n, regions, givenTanks, maxDifficulty = 2) {
  return analyzeLogicSolve(n, regions, givenTanks, maxDifficulty).ok;
}

function pickGivens(n, regions, tanks, givenCount, maxDifficulty, rng, easy) {
  let best = null;
  let bestScore = Infinity;

  // Easy: try every tank as the freebie (small n). Harder: random samples.
  const candidates = easy && givenCount === 1
    ? tanks.map((t) => [t])
    : Array.from({ length: easy ? 100 : 50 }, () => shuffled(tanks, rng).slice(0, givenCount));

  for (const chosen of candidates) {
    const analysis = analyzeLogicSolve(n, regions, chosen, maxDifficulty);
    if (!analysis.ok) continue;

    // Easy boards MUST start with an obvious color-singleton move.
    if (easy && !analysis.firstIsRegionSingle) continue;
    // Most of the path should stay region-singleton driven.
    if (easy && analysis.steps > 0 && analysis.regionSingleSteps / analysis.steps < 0.75) continue;

    let score = analysis.score;
    // Prefer more region-single steps and fewer total remaining hard steps.
    score -= analysis.regionSingleSteps * 0.8;
    if (score < bestScore) {
      bestScore = score;
      best = { givens: chosen, score: bestScore, analysis };
      if (easy && analysis.firstIsRegionSingle && analysis.regionSingleSteps === analysis.steps) {
        // Perfect teachable path — take it.
        break;
      }
    }
  }
  // Remember soft fallback for generator if nothing perfect found in this layout
  return best;
}

export function generatePuzzle({
  size,
  seed,
  boardLevel,
  maxDifficulty,
  givenCount,
} = {}) {
  const params = boardLevel != null ? puzzleParamsForLevel(boardLevel) : null;
  const n = size ?? params?.size ?? 6;
  const diff = maxDifficulty ?? params?.maxDifficulty ?? (n <= 5 ? 1 : 2);
  const clues = givenCount ?? params?.givenCount ?? 1;
  const easy = params?.easy ?? diff <= 1;
  const startSeed = (seed ?? freshSeed()) >>> 0;

  function trySeed(seedValue) {
    const rng = makeRng(seedValue);
    let bestFallback = null;
    const maxAttempts = easy ? 80000 : 50000;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const regions = seedRegions(n, rng);
      if (!regions) continue;

      const stats = regionStats(n, regions);
      // Easy: keep regions compact so color blobs are scannable.
      if (easy && stats.max > n + 2) continue;
      if (easy && stats.min < 1) continue;

      const solution = firstUniqueSolution(n, regions);
      if (!solution) continue;

      const tanks = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (solution[r][c]) tanks.push([r, c]);
        }
      }

      const pick = pickGivens(
        n,
        regions,
        tanks,
        Math.max(1, Math.min(clues, tanks.length - 1)),
        diff,
        rng,
        easy
      );
      if (!pick) continue;
      bestFallback = { ...pick, regions, solution };

      // pickGivens already enforces easy teachability; accept immediately.
      if (easy && (!pick.analysis?.firstIsRegionSingle)) continue;

      return {
        size: n,
        regions,
        solution,
        seed: seedValue,
        boardLevel: boardLevel ?? null,
        given: pick.givens[0],
        givens: pick.givens,
        logicDifficulty: diff,
      };
    }

    if (bestFallback && bestFallback.analysis?.firstIsRegionSingle) {
      return {
        size: n,
        regions: bestFallback.regions,
        solution: bestFallback.solution,
        seed: seedValue,
        boardLevel: boardLevel ?? null,
        given: bestFallback.givens[0],
        givens: bestFallback.givens,
        logicDifficulty: diff,
      };
    }

    // Last resort: regenerate without easy shape filter but still require singles solvability.
    for (let attempt = 0; attempt < 20000; attempt++) {
      const regions = seedRegions(n, rng);
      if (!regions) continue;
      const solution = firstUniqueSolution(n, regions);
      if (!solution) continue;
      const tanks = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (solution[r][c]) tanks.push([r, c]);
      }
      for (const tank of shuffled(tanks, rng)) {
        const analysis = analyzeLogicSolve(n, regions, [tank], diff);
        if (!analysis.ok) continue;
        if (easy && !analysis.firstIsRegionSingle) continue;
        return {
          size: n,
          regions,
          solution,
          seed: seedValue,
          boardLevel: boardLevel ?? null,
          given: tank,
          givens: [tank],
          logicDifficulty: diff,
        };
      }
    }

    return null;
  }

  let puzzle = trySeed(startSeed);
  if (puzzle) return puzzle;

  for (let fallback = 1; fallback <= 5; fallback++) {
    const fallbackSeed = (startSeed + fallback) >>> 0;
    puzzle = trySeed(fallbackSeed);
    if (puzzle) return puzzle;
  }

  throw new Error('Could not generate puzzle');
}

function firstUniqueSolution(n, regions) {
  const regionCells = Array.from({ length: n }, () => []);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) regionCells[regions[r][c]].push([r, c]);
  const usedRow = new Array(n).fill(false);
  const usedCol = new Array(n).fill(false);
  const placed = [];
  let firstSolution = null;
  let count = 0;
  function touches(r, c) {
    for (const [pr, pc] of placed) {
      if (Math.abs(pr - r) <= 1 && Math.abs(pc - c) <= 1) return true;
    }
    return false;
  }
  function bt(i, order) {
    if (count >= 2) return;
    if (i === n) {
      count++;
      if (count === 1) {
        firstSolution = Array.from({ length: n }, () => new Array(n).fill(false));
        for (const [r, c] of placed) firstSolution[r][c] = true;
      }
      return;
    }
    const rid = order[i];
    for (const [r, c] of regionCells[rid]) {
      if (usedRow[r] || usedCol[c]) continue;
      if (touches(r, c)) continue;
      usedRow[r] = true; usedCol[c] = true; placed.push([r, c]);
      bt(i + 1, order);
      placed.pop(); usedRow[r] = false; usedCol[c] = false;
      if (count >= 2) return;
    }
  }
  const order = Array.from({ length: n }, (_, i) => i)
    .sort((a, b) => regionCells[a].length - regionCells[b].length);
  bt(0, order);
  return count === 1 ? firstSolution : null;
}

// ---------------- Validation helpers used by the UI ----------------
// CELL.HAT is the placed piece (a chef's hat, standing in for Meowdoku's cat).
export const CELL = { EMPTY: 0, HAT: 1, MARK: 2 };

/**
 * Resolves what a tap should do to a single square. Mirrors Meowdoku's
 * control scheme exactly:
 *   - Double tap an empty/marked square -> place a hat (even if illegal;
 *     the caller is responsible for charging a heart when it's illegal).
 *   - Single tap an empty square -> mark it with an X.
 *   - Tap an X again -> remove the X.
 *   - Tap a placed hat (single or double) -> pick it back up, so a player
 *     always has a fast way to correct a mistake besides Undo.
 */
export function resolveBoardCellAction({ currentValue, isDoubleTap }) {
  if (currentValue === CELL.HAT) return CELL.EMPTY;
  if (isDoubleTap) return CELL.HAT;
  return currentValue === CELL.MARK ? CELL.EMPTY : CELL.MARK;
}

export function emptyBoard(size) {
  return Array.from({ length: size }, () => new Array(size).fill(CELL.EMPTY));
}

// Returns an array of {r,c} squares holding a cat that currently breaks a
// rule: two-in-a-row, two-in-a-column, two-in-a-region, or two touching.
// `regions` is optional — pass it to also catch same-region duplicates;
// without it only the row/column/touch rules are checked.
export function findViolations(board, regions = null) {
  const hats = [];
  for (let r = 0; r < board.length; r++) for (let c = 0; c < board.length; c++) {
    if (board[r][c] === CELL.HAT) hats.push([r, c]);
  }
  const bad = new Set();
  const key = (r, c) => `${r},${c}`;
  const rows = {}, cols = {}, regs = {};
  for (const [r, c] of hats) {
    (rows[r] = rows[r] || []).push([r, c]);
    (cols[c] = cols[c] || []).push([r, c]);
    if (regions) {
      const rid = regions[r][c];
      (regs[rid] = regs[rid] || []).push([r, c]);
    }
  }
  for (const k of Object.keys(rows)) if (rows[k].length > 1) rows[k].forEach(([r, c]) => bad.add(key(r, c)));
  for (const k of Object.keys(cols)) if (cols[k].length > 1) cols[k].forEach(([r, c]) => bad.add(key(r, c)));
  for (const k of Object.keys(regs)) if (regs[k].length > 1) regs[k].forEach(([r, c]) => bad.add(key(r, c)));
  for (let i = 0; i < hats.length; i++) {
    for (let j = i + 1; j < hats.length; j++) {
      const [r1, c1] = hats[i];
      const [r2, c2] = hats[j];
      if (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1) {
        bad.add(key(r1, c1)); bad.add(key(r2, c2));
      }
    }
  }
  const violations = [];
  bad.forEach((k) => {
    const [r, c] = k.split(',').map(Number);
    violations.push({ r, c });
  });
  return violations;
}

export function violatesPlacement(board, regions, r, c) {
  const n = board.length;
  const region = regions[r][c];
  for (let rr = 0; rr < n; rr++) {
    for (let cc = 0; cc < n; cc++) {
      if (board[rr][cc] !== CELL.HAT) continue;
      if (rr === r && cc === c) continue;
      if (rr === r) return 'row';
      if (cc === c) return 'column';
      if (regions[rr][cc] === region) return 'region';
      if (Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1) return 'touch';
    }
  }
  return null;
}

export function isSolved(board, regions) {
  const n = board.length;
  const perRow = new Array(n).fill(0);
  const perCol = new Array(n).fill(0);
  const perReg = new Array(n).fill(0);
  const hats = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (board[r][c] === CELL.HAT) {
      perRow[r]++; perCol[c]++; perReg[regions[r][c]]++;
      hats.push([r, c]);
    }
  }
  if (hats.length !== n) return false;
  for (let i = 0; i < n; i++) if (perRow[i] !== 1 || perCol[i] !== 1 || perReg[i] !== 1) return false;
  for (let i = 0; i < hats.length; i++) for (let j = i + 1; j < hats.length; j++) {
    const [r1, c1] = hats[i], [r2, c2] = hats[j];
    if (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1) return false;
  }
  return true;
}

// A hint reveals one guaranteed correct cat position not yet placed.
export function nextHint(board, solution) {
  const n = board.length;
  const candidates = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (solution[r][c] && board[r][c] !== CELL.HAT) candidates.push([r, c]);
  }
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}