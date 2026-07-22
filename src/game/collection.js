// Cosmetic collection catalog. All items are purely visual.

export const TANK_SKINS = [
  { id: 'classic',   name: 'M-1 Classic',   rarity: 'common',    hue: '#e8ecf7' },
  { id: 'olive',     name: 'Olive Drab',    rarity: 'common',    hue: '#7fb094' },
  { id: 'sand',      name: 'Desert Sand',   rarity: 'common',    hue: '#d6b982' },
  { id: 'urban',     name: 'Urban Grey',    rarity: 'common',    hue: '#98a2b3' },
  { id: 'arctic',    name: 'Arctic White',  rarity: 'rare',      hue: '#eaf2ff' },
  { id: 'crimson',   name: 'Crimson Guard', rarity: 'rare',      hue: '#e05c5c' },
  { id: 'jungle',    name: 'Jungle Op',     rarity: 'rare',      hue: '#3f8a4d' },
  { id: 'stealth',   name: 'Stealth Black', rarity: 'epic',      hue: '#141821' },
  { id: 'gold',      name: 'Gold Command',  rarity: 'epic',      hue: '#f2b134' },
  { id: 'plasma',    name: 'Plasma Core',   rarity: 'legendary', hue: '#7bd6ff' },
  { id: 'phantom',   name: 'Phantom Mk-X',  rarity: 'mythic',    hue: '#c8a2ff' },
];

export const BATTLEFIELD_THEMES = [
  { id: 'desert', name: 'Desert',  tint: '#c9a875' },
  { id: 'forest', name: 'Forest',  tint: '#4d7a5c' },
  { id: 'snow',   name: 'Snow',    tint: '#b9c7d6' },
  { id: 'lava',   name: 'Lava',    tint: '#c05a2f' },
  { id: 'urban',  name: 'Urban',   tint: '#5a6478' },
  { id: 'space',  name: 'Space',   tint: '#3a3a6a' },
];

export const RARITY_COLORS = {
  common: '#8592b8',
  rare: '#5ec8ff',
  epic: '#c084fc',
  legendary: '#f2b134',
  mythic: '#ff5aa3',
};

// Deterministic "crate" reward — picks the next locked item weighted by rarity.
export function rollCrate(unlockedIds, seed) {
  const locked = TANK_SKINS.filter((s) => !unlockedIds.includes(s.id));
  if (!locked.length) return null;
  const weights = { common: 60, rare: 25, epic: 10, legendary: 4, mythic: 1 };
  const pool = [];
  for (const s of locked) for (let i = 0; i < (weights[s.rarity] || 1); i++) pool.push(s);
  const idx = Math.floor(((seed * 9301 + 49297) % 233280) / 233280 * pool.length);
  return pool[Math.min(idx, pool.length - 1)];
}