import { rollCrate, TANK_SKINS } from './collection';

describe('Collection Logic', () => {
  it('rolls a new skin when available', () => {
    const unlocked = ['classic', 'olive'];
    const skin = rollCrate(unlocked, 12345);
    expect(skin).not.toBeNull();
    expect(unlocked.includes(skin.id)).toBe(false);
    expect(TANK_SKINS.find(s => s.id === skin.id)).toBeDefined();
  });

  it('returns null when everything is unlocked', () => {
    const unlocked = TANK_SKINS.map(s => s.id);
    const skin = rollCrate(unlocked, 12345);
    expect(skin).toBeNull();
  });
});
