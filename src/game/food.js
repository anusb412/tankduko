// ─────────────────────────────────────────────
// food.js — Stations, pantry drops, and dishes
// ─────────────────────────────────────────────

export const INGREDIENTS = {
  tomato:    { id: 'tomato',    name: 'Tomato',      emoji: '🍅', tier: 1 },
  onion:     { id: 'onion',     name: 'Onion',       emoji: '🧅', tier: 1 },
  carrot:    { id: 'carrot',    name: 'Carrot',      emoji: '🥕', tier: 1 },
  lettuce:   { id: 'lettuce',   name: 'Lettuce',     emoji: '🥬', tier: 1 },
  garlic:    { id: 'garlic',    name: 'Garlic',      emoji: '🧄', tier: 1 },
  lemon:     { id: 'lemon',     name: 'Lemon',       emoji: '🍋', tier: 1 },
  egg:       { id: 'egg',       name: 'Egg',         emoji: '🥚', tier: 1 },
  cheese:    { id: 'cheese',    name: 'Cheese',      emoji: '🧀', tier: 2 },
  chicken:   { id: 'chicken',   name: 'Chicken',     emoji: '🍗', tier: 2 },
  pasta:     { id: 'pasta',     name: 'Pasta',       emoji: '🍝', tier: 2 },
  milk:      { id: 'milk',      name: 'Milk',        emoji: '🥛', tier: 2 },
  butter:    { id: 'butter',    name: 'Butter',      emoji: '🧈', tier: 2 },
  bread:     { id: 'bread',     name: 'Bread',       emoji: '🍞', tier: 2 },
  mushroom:  { id: 'mushroom',  name: 'Mushroom',    emoji: '🍄', tier: 2 },
  beef:      { id: 'beef',      name: 'Beef',        emoji: '🥩', tier: 3 },
  shrimp:    { id: 'shrimp',    name: 'Shrimp',      emoji: '🍤', tier: 3 },
  wine:      { id: 'wine',      name: 'Red Wine',    emoji: '🍷', tier: 3 },
  herbs:     { id: 'herbs',     name: 'Fresh Herbs', emoji: '🌿', tier: 3 },
  olive_oil: { id: 'olive_oil', name: 'Olive Oil',   emoji: '🫒', tier: 3 },
  lobster:   { id: 'lobster',   name: 'Lobster',     emoji: '🦞', tier: 3 },
};

/** Campaign stations — each unlocks a pantry pool + matching dishes. */
export const STATIONS = [
  { id: 'garden',   name: 'Garden Patch',     minBoard: 1,  maxBoard: 5,  emoji: '🌿', pool: ['tomato', 'lettuce', 'carrot', 'onion'] },
  { id: 'spice',    name: 'Spice Corner',     minBoard: 6,  maxBoard: 10, emoji: '🌶️', pool: ['garlic', 'lemon', 'onion', 'tomato'] },
  { id: 'morning',  name: 'Morning Kitchen',  minBoard: 11, maxBoard: 15, emoji: '☀️', pool: ['egg', 'butter', 'milk', 'garlic'] },
  { id: 'dairy',    name: 'Dairy Station',    minBoard: 16, maxBoard: 20, emoji: '🧀', pool: ['cheese', 'butter', 'milk', 'egg'] },
  { id: 'bakery',   name: 'Bakery',           minBoard: 21, maxBoard: 25, emoji: '🥖', pool: ['bread', 'butter', 'cheese', 'egg'] },
  { id: 'farm',     name: 'Farmhouse',        minBoard: 26, maxBoard: 30, emoji: '🚜', pool: ['chicken', 'pasta', 'tomato', 'mushroom'] },
  { id: 'bistro',   name: 'Bistro',           minBoard: 31, maxBoard: 35, emoji: '🍷', pool: ['pasta', 'chicken', 'cheese', 'mushroom'] },
  { id: 'steak',    name: 'Steakhouse',       minBoard: 36, maxBoard: 45, emoji: '🔥', pool: ['beef', 'mushroom', 'wine', 'herbs'] },
  { id: 'seafood',  name: 'Seafood Cove',     minBoard: 46, maxBoard: 55, emoji: '🌊', pool: ['shrimp', 'garlic', 'lemon', 'olive_oil'] },
  { id: 'atelier',  name: 'Gourmet Atelier',  minBoard: 56, maxBoard: 999, emoji: '✨', pool: ['lobster', 'wine', 'herbs', 'olive_oil', 'shrimp'] },
];

const KITCHENS = STATIONS.map((s) => ({
  minLevel: s.minBoard,
  maxLevel: s.maxBoard,
  name: s.name,
  pool: s.pool,
  id: s.id,
  emoji: s.emoji,
}));

export function getKitchenForLevel(level) {
  return KITCHENS.find((k) => level >= k.minLevel && level <= k.maxLevel) || KITCHENS[0];
}

export function getStationById(id) {
  return STATIONS.find((s) => s.id === id) || STATIONS[0];
}

export function getBoardRewards(level, rngSeed) {
  const kitchen = getKitchenForLevel(level);
  const pool = kitchen.pool;
  const gridSize = Math.min(12, 5 + Math.floor((level - 1) / 5));
  const count = gridSize <= 5 ? 2 : gridSize <= 7 ? 3 : 4;
  let s = (rngSeed ^ 0x9e3779b9) >>> 0;
  const next = () => {
    s = (s ^ (s << 13)) >>> 0;
    s = (s ^ (s >> 17)) >>> 0;
    s = (s ^ (s << 5)) >>> 0;
    return s / 4294967296;
  };
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[Math.floor(next() * pool.length)]);
  }
  return result;
}

/**
 * Dishes unlock with the station that can supply their ingredients.
 * unlockBoard = first board of that station (reach it by solving prior boards).
 */
export const RECIPES = [
  // Garden
  {
    id: 'garden_salad',
    name: 'Garden Salad',
    emoji: '🥗',
    description: 'Crisp greens and sun-warmed tomato from the patch.',
    tier: 1, station: 'garden', unlockBoard: 1, requiredChefLevel: 1,
    ingredients: { lettuce: 2, tomato: 1, carrot: 1 },
    xpReward: 50,
  },
  {
    id: 'carrot_soup',
    name: 'Carrot Soup',
    emoji: '🍲',
    description: 'Silky soup that tastes like the first harvest.',
    tier: 1, station: 'garden', unlockBoard: 1, requiredChefLevel: 1,
    ingredients: { carrot: 3, onion: 1, tomato: 1 },
    xpReward: 60,
  },
  {
    id: 'onion_relish',
    name: 'Onion Relish',
    emoji: '🫙',
    description: 'Sweet-savory relish for anything off the board.',
    tier: 1, station: 'garden', unlockBoard: 3, requiredChefLevel: 1,
    ingredients: { onion: 3, tomato: 1 },
    xpReward: 40,
  },
  // Spice
  {
    id: 'lemon_garlic_dressing',
    name: 'Garlic Dressing',
    emoji: '🍋',
    description: 'Bright, punchy dressing from the spice rack.',
    tier: 1, station: 'spice', unlockBoard: 6, requiredChefLevel: 1,
    ingredients: { garlic: 2, lemon: 2 },
    xpReward: 55,
  },
  {
    id: 'spiced_tomato',
    name: 'Spiced Tomato',
    emoji: '🍅',
    description: 'Tomato simmered with garlic until fragrant.',
    tier: 1, station: 'spice', unlockBoard: 6, requiredChefLevel: 1,
    ingredients: { tomato: 2, garlic: 2, onion: 1 },
    xpReward: 65,
  },
  // Morning
  {
    id: 'scrambled_eggs',
    name: 'Scrambled Eggs',
    emoji: '🍳',
    description: 'Cloud-soft eggs with a ribbon of butter.',
    tier: 1, station: 'morning', unlockBoard: 11, requiredChefLevel: 1,
    ingredients: { egg: 2, butter: 1 },
    xpReward: 70,
  },
  {
    id: 'garlic_omelette',
    name: 'Garlic Omelette',
    emoji: '🥚',
    description: 'Folded eggs with gentle garlic warmth.',
    tier: 1, station: 'morning', unlockBoard: 11, requiredChefLevel: 2,
    ingredients: { egg: 3, garlic: 1, butter: 1 },
    xpReward: 80,
  },
  // Dairy
  {
    id: 'cream_sauce',
    name: 'Cream Sauce',
    emoji: '🥛',
    description: 'Velvet base for later bistro plates.',
    tier: 2, station: 'dairy', unlockBoard: 16, requiredChefLevel: 2,
    ingredients: { milk: 2, butter: 1, cheese: 1 },
    xpReward: 90,
  },
  {
    id: 'cheese_scramble',
    name: 'Cheese Scramble',
    emoji: '🧀',
    description: 'Eggs and cheese, simply done right.',
    tier: 2, station: 'dairy', unlockBoard: 16, requiredChefLevel: 2,
    ingredients: { egg: 2, cheese: 2, butter: 1 },
    xpReward: 95,
  },
  // Bakery
  {
    id: 'garlic_bread',
    name: 'Garlic Bread',
    emoji: '🥖',
    description: 'Toasted loaf loaded with herb butter.',
    tier: 2, station: 'bakery', unlockBoard: 21, requiredChefLevel: 3,
    ingredients: { bread: 2, garlic: 2, butter: 1 },
    xpReward: 110,
  },
  {
    id: 'grilled_cheese',
    name: 'Grilled Cheese',
    emoji: '🥪',
    description: 'Golden crust, molten center.',
    tier: 2, station: 'bakery', unlockBoard: 21, requiredChefLevel: 3,
    ingredients: { bread: 2, cheese: 3, butter: 1 },
    xpReward: 120,
  },
  {
    id: 'margherita_pizza',
    name: 'Margherita Pizza',
    emoji: '🍕',
    description: 'Thin crust, tomato, and soft cheese.',
    tier: 2, station: 'bakery', unlockBoard: 23, requiredChefLevel: 3,
    ingredients: { bread: 2, tomato: 2, cheese: 2 },
    xpReward: 130,
  },
  // Farm / Bistro
  {
    id: 'pasta_primavera',
    name: 'Pasta Primavera',
    emoji: '🍝',
    description: 'Al dente pasta with garden vegetables.',
    tier: 2, station: 'farm', unlockBoard: 26, requiredChefLevel: 4,
    ingredients: { pasta: 2, tomato: 2, garlic: 1, onion: 1 },
    xpReward: 140,
  },
  {
    id: 'chicken_salad',
    name: 'Chicken Salad',
    emoji: '🥙',
    description: 'Tender chicken, crisp lettuce, lemon.',
    tier: 2, station: 'farm', unlockBoard: 26, requiredChefLevel: 4,
    ingredients: { chicken: 2, lettuce: 2, lemon: 1 },
    xpReward: 145,
  },
  {
    id: 'mushroom_omelette',
    name: 'Mushroom Omelette',
    emoji: '🍄',
    description: 'Silky eggs, sautéed mushrooms, cheese.',
    tier: 2, station: 'bistro', unlockBoard: 31, requiredChefLevel: 5,
    ingredients: { egg: 3, mushroom: 2, cheese: 1, butter: 1 },
    xpReward: 160,
  },
  // Gourmet
  {
    id: 'beef_stew',
    name: 'Beef Stew',
    emoji: '🥘',
    description: 'Slow braise with roots and wine.',
    tier: 3, station: 'steak', unlockBoard: 36, requiredChefLevel: 6,
    ingredients: { beef: 3, carrot: 2, onion: 1, wine: 1 },
    xpReward: 220,
  },
  {
    id: 'garlic_shrimp',
    name: 'Garlic Shrimp',
    emoji: '🍤',
    description: 'Sizzling shrimp in lemon-garlic oil.',
    tier: 3, station: 'seafood', unlockBoard: 46, requiredChefLevel: 6,
    ingredients: { shrimp: 2, garlic: 2, lemon: 1, olive_oil: 1 },
    xpReward: 230,
  },
  {
    id: 'truffle_pasta',
    name: 'Truffle Pasta',
    emoji: '🍝',
    description: 'Earthy mushrooms and silk cheese sauce.',
    tier: 3, station: 'bistro', unlockBoard: 33, requiredChefLevel: 7,
    ingredients: { pasta: 3, mushroom: 2, cheese: 2, chicken: 1 },
    xpReward: 280,
  },
  {
    id: 'wine_braised_beef',
    name: 'Beef Bourguignon',
    emoji: '🍖',
    description: 'French classic — wine, herbs, patience.',
    tier: 3, station: 'steak', unlockBoard: 40, requiredChefLevel: 8,
    ingredients: { beef: 3, wine: 2, mushroom: 2, herbs: 2 },
    xpReward: 350,
  },
  {
    id: 'lobster_bisque',
    name: 'Lobster Bisque',
    emoji: '🦞',
    description: 'Velvet bisque from the atelier.',
    tier: 3, station: 'atelier', unlockBoard: 56, requiredChefLevel: 9,
    ingredients: { lobster: 2, butter: 2, milk: 1, herbs: 1 },
    xpReward: 400,
  },
  {
    id: 'chefs_feast',
    name: "Chef's Feast",
    emoji: '👨‍🍳',
    description: 'The plate only masters attempt.',
    tier: 3, station: 'atelier', unlockBoard: 56, requiredChefLevel: 10,
    ingredients: { lobster: 2, shrimp: 2, wine: 1, herbs: 2, olive_oil: 1 },
    xpReward: 600,
  },
];

const CHEF_XP_CURVE = [
  0, 100, 200, 350, 550, 800, 1100, 1500, 2000, 2700, 3500,
];

export function chefXpForNextLevel(chefLevel) {
  return CHEF_XP_CURVE[Math.min(chefLevel, CHEF_XP_CURVE.length - 1)] || chefLevel * 500;
}

export function computeChefLevel(chefXp) {
  let lvl = 1;
  let cumulative = 0;
  for (let i = 1; i < CHEF_XP_CURVE.length; i++) {
    cumulative += CHEF_XP_CURVE[i];
    if (chefXp < cumulative) return lvl;
    lvl = i + 1;
  }
  return lvl;
}

export function getMaxBoardLevel(completedRecipes) {
  const count = completedRecipes.length;
  if (count === 0) return 5;
  if (count < 2) return 10;
  if (count < 4) return 15;
  if (count < 6) return 20;
  if (count < 9) return 30;
  if (count < 12) return 45;
  return 999;
}

export function canCraft(recipe, inventory) {
  return Object.entries(recipe.ingredients).every(
    ([id, qty]) => (inventory[id] || 0) >= qty
  );
}

export function recipeProgress(recipe, inventory) {
  const needed = Object.entries(recipe.ingredients);
  if (!needed.length) return 0;
  const ratios = needed.map(([id, qty]) => Math.min(1, (inventory[id] || 0) / qty));
  return ratios.reduce((a, b) => a + b, 0) / ratios.length;
}

/** Dish is unlocked once the player has reached its station board. */
export function isRecipeUnlocked(recipe, maxBoardLevel, chefLevel = 1) {
  const boardOk = (maxBoardLevel || 1) >= (recipe.unlockBoard || 1);
  const chefOk = (chefLevel || 1) >= (recipe.requiredChefLevel || 1);
  return boardOk && chefOk;
}

export function getRecipesForStation(stationId) {
  return RECIPES.filter((r) => r.station === stationId);
}

/** Best dish to spotlight on the hub: craftable first, then closest to done. */
export function getFeaturedRecipe(prog) {
  const inventory = prog.inventory || {};
  const completed = prog.completedRecipes || [];
  const maxBoard = prog.maxBoardLevel || 1;
  const chefLevel = prog.chefLevel || 1;

  const open = RECIPES.filter(
    (r) => isRecipeUnlocked(r, maxBoard, chefLevel) && !completed.includes(r.id)
  );
  if (!open.length) return null;

  const craftable = open.filter((r) => canCraft(r, inventory));
  if (craftable.length) {
    return craftable.sort((a, b) => b.xpReward - a.xpReward)[0];
  }
  return open.sort((a, b) => recipeProgress(b, inventory) - recipeProgress(a, inventory))[0];
}

export function pantryCount(inventory) {
  return Object.values(inventory || {}).reduce((a, b) => a + b, 0);
}
