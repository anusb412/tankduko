// ─────────────────────────────────────────────
// challenges.js — bite-size goals that reward XP
// (and, later, bonus ingredients / hints)
// ─────────────────────────────────────────────
import { pantryCount } from './food';

export const CHALLENGES = [
  {
    id: 'first_solve',
    title: 'First Plate',
    description: 'Solve your very first board.',
    icon: 'silverware-fork-knife',
    target: 1,
    xpReward: 40,
    metric: (prog) => prog.puzzlesSolved || 0,
  },
  {
    id: 'solve_5_boards',
    title: 'Boot Camp',
    description: 'Solve 5 boards.',
    icon: 'chef-hat',
    target: 5,
    xpReward: 100,
    metric: (prog) => prog.puzzlesSolved || 0,
  },
  {
    id: 'solve_15_boards',
    title: 'Line Cook',
    description: 'Solve 15 boards.',
    icon: 'pot-steam',
    target: 15,
    xpReward: 220,
    metric: (prog) => prog.puzzlesSolved || 0,
  },
  {
    id: 'craft_3_recipes',
    title: 'Recipe Rookie',
    description: 'Cook 3 different recipes.',
    icon: 'book-open-page-variant',
    target: 3,
    xpReward: 150,
    metric: (prog) => (prog.completedRecipes || []).length,
  },
  {
    id: 'craft_8_recipes',
    title: 'Sous Chef',
    description: 'Cook 8 different recipes.',
    icon: 'book-open-variant',
    target: 8,
    xpReward: 320,
    metric: (prog) => (prog.completedRecipes || []).length,
  },
  {
    id: 'collect_20_ingredients',
    title: 'Well Stocked',
    description: 'Hold 20 pantry items at once.',
    icon: 'basket',
    target: 20,
    xpReward: 120,
    metric: (prog) => pantryCount(prog.inventory),
  },
  {
    id: 'reach_chef_level_5',
    title: 'Rising Star',
    description: 'Reach Chef Rank 5.',
    icon: 'star-circle',
    target: 5,
    xpReward: 200,
    metric: (prog) => prog.chefLevel || 1,
  },
  {
    id: 'reach_chef_level_10',
    title: 'Master of the House',
    description: 'Reach Chef Rank 10.',
    icon: 'crown',
    target: 10,
    xpReward: 500,
    metric: (prog) => prog.chefLevel || 1,
  },
];

/** Returns each challenge with live progress/done/claimed state. */
export function getChallengeStatuses(prog) {
  const claimed = prog.claimedChallenges || [];
  return CHALLENGES.map((c) => {
    const value = Math.max(0, c.metric(prog) || 0);
    const done = value >= c.target;
    return {
      ...c,
      value: Math.min(value, c.target),
      done,
      claimed: claimed.includes(c.id),
      pct: Math.min(100, Math.round((value / c.target) * 100)),
    };
  });
}

export function getClaimableCount(prog) {
  return getChallengeStatuses(prog).filter((c) => c.done && !c.claimed).length;
}
