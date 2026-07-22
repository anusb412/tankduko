import AsyncStorage from '@react-native-async-storage/async-storage';
import { computeChefLevel, chefXpForNextLevel, getBoardRewards, getMaxBoardLevel, RECIPES, isRecipeUnlocked } from '../game/food';

const KEY = '@tankduko/progress-v2';

const DEFAULTS = {
  // Chef identity
  chefLevel: 1,
  chefXp: 0,
  // Board progression  
  maxBoardLevel: 1,    // Highest board level the player can play
  currentBoardLevel: 1,// The board they're currently on
  bestTimes: {},       // level -> ms
  puzzlesSolved: 0,
  // Ingredient inventory  { tomato: 2, onion: 1, ... }
  inventory: {},
  // Recipe history
  completedRecipes: [], // array of recipe ids
  // Challenges
  claimedChallenges: [], // array of challenge ids already redeemed
  // Legacy / misc
  streak: 0,
  lastDailyDate: null,
  // Settings
  haptics: true,
  sound: true,
};

let cache = null;
const listeners = new Set();

export async function loadProgress() {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    cache = { ...DEFAULTS };
  }
  return cache;
}

export function getProgress() {
  return cache || { ...DEFAULTS };
}

export async function updateProgress(patch) {
  const current = await loadProgress();
  cache = { ...current, ...(typeof patch === 'function' ? patch(current) : patch) };
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l(cache));
  return cache;
}

export function subscribeProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ── Called when a board is completed ─────────
// Returns { ingredients: [...id strings], newBoardLevel: n }
export async function grantBoardReward(boardLevel, timeMs, seed) {
  const ingredients = getBoardRewards(boardLevel, seed || Date.now());

  await updateProgress((cur) => {
    // Update inventory
    const inventory = { ...cur.inventory };
    for (const id of ingredients) {
      inventory[id] = (inventory[id] || 0) + 1;
    }

    // Record best time
    const bestTimes = { ...cur.bestTimes };
    if (!bestTimes[boardLevel] || timeMs < bestTimes[boardLevel]) {
      bestTimes[boardLevel] = timeMs;
    }

    // Advance the board level if completed current max
    const currentMax = cur.maxBoardLevel || 1;
    const newMax = boardLevel >= currentMax ? currentMax + 1 : currentMax;

    return {
      inventory,
      bestTimes,
      puzzlesSolved: cur.puzzlesSolved + 1,
      maxBoardLevel: newMax,
      currentBoardLevel: Math.min(newMax, boardLevel + 1),
    };
  });

  return { ingredients };
}

// ── Called when a recipe is crafted ──────────
// Returns { success, newChefLevel, xpGained } or { success: false, reason }
export async function craftRecipe(recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { success: false, reason: 'Unknown recipe' };

  const cur = await loadProgress();

  // Check unlock (station board + chef rank)
  if (!isRecipeUnlocked(recipe, cur.maxBoardLevel || 1, cur.chefLevel || 1)) {
    return { success: false, reason: 'Recipe still locked' };
  }

  // Check ingredients
  for (const [id, qty] of Object.entries(recipe.ingredients)) {
    if ((cur.inventory[id] || 0) < qty) {
      return { success: false, reason: `Not enough ${id}` };
    }
  }

  // Deduct ingredients & award XP
  const inventory = { ...cur.inventory };
  for (const [id, qty] of Object.entries(recipe.ingredients)) {
    inventory[id] = (inventory[id] || 0) - qty;
  }

  const newXp = (cur.chefXp || 0) + recipe.xpReward;
  const newChefLevel = computeChefLevel(newXp);
  const completedRecipes = [...(cur.completedRecipes || [])];
  if (!completedRecipes.includes(recipeId)) completedRecipes.push(recipeId);

  // Unlocking new board levels is tied to recipe count
  const newMaxBoard = Math.max(
    cur.maxBoardLevel || 1,
    getMaxBoardLevel(completedRecipes)
  );

  await updateProgress({
    inventory,
    chefXp: newXp,
    chefLevel: newChefLevel,
    completedRecipes,
    maxBoardLevel: newMaxBoard,
  });

  return { success: true, newChefLevel, xpGained: recipe.xpReward };
}

// ── Called when a player claims a completed challenge ─────
export async function claimChallenge(challengeId) {
  const { CHALLENGES } = await import('../game/challenges');
  const challenge = CHALLENGES.find((c) => c.id === challengeId);
  if (!challenge) return { success: false, reason: 'Unknown challenge' };

  const cur = await loadProgress();
  const claimed = cur.claimedChallenges || [];
  if (claimed.includes(challengeId)) return { success: false, reason: 'Already claimed' };

  const value = challenge.metric(cur) || 0;
  if (value < challenge.target) return { success: false, reason: 'Not complete yet' };

  const newXp = (cur.chefXp || 0) + challenge.xpReward;
  const newChefLevel = computeChefLevel(newXp);

  await updateProgress({
    chefXp: newXp,
    chefLevel: newChefLevel,
    claimedChallenges: [...claimed, challengeId],
  });

  return { success: true, xpGained: challenge.xpReward, newChefLevel };
}

export async function resetProgress() {
  cache = { ...DEFAULTS };
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l(cache));
  return cache;
}

// ── Helper exports ────────────────────────────
export { computeChefLevel, chefXpForNextLevel };