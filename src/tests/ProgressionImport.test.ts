import { describe, expect, test } from '@jest/globals';
import parseProgressionImport from '@/lib/ProgressionImport';
import { fetchShortlinkData, generateShortlink } from '@/utils';
import RootStore from '@/state/RootStore';
import { readFileSync } from 'fs';

const fixture = () => ({
  schema: 'progression-path-dps/v1',
  character: {
    name: 'HP Shooter',
    skills: {
      Attack: 75, Strength: 80, Defence: 70, Hitpoints: 77, Ranged: 76, Magic: 75, Prayer: 70, Mining: 64, Herblore: 65, Farming: 45,
    },
  },
  loadout: { slots: { weapon: { name: 'Abyssal whip', id: 4151 }, neck: { name: 'Amulet of glory(6)', id: 11978 }, shield: { name: 'Dragon defender', id: 12954 } } },
  target: { name: 'King Black Dragon' },
  source: { bankUpdatedAt: 1726000000 },
});
describe('Progression Path import boundary', () => {
  test('the embedded import no longer probes WikiSync and help opens outside the frame', () => {
    const source = readFileSync('src/app/components/player/WikiSyncButton.tsx', 'utf8');
    expect(source).not.toContain('findRuneLiteInstances');
    expect(source).toMatch(/href="https:\/\/oldschool.runescape.wiki\/w\/RS:WSHELP" target="_blank" rel="noopener noreferrer"/);
    expect(source).toContain('embeddedViewport={viewport}');
  });
  test('imports real levels and item aliases without carrying boosts', () => {
    const { player, name, unmatched } = parseProgressionImport(JSON.stringify(fixture()));
    expect(name).toBe('HP Shooter'); expect(player.skills.atk).toBe(75); expect(player.skills.mining).toBe(64);
    expect(player.equipment.weapon?.name).toBe('Abyssal whip'); expect(player.equipment.neck?.name).toContain('Amulet of glory'); expect(unmatched).toEqual([]);
    expect(player.prayers).toEqual([]); expect(player.boosts.atk).toBe(0); expect(player.buffs.onSlayerTask).toBe(false);
    expect(player.buffs.kandarinDiary).toBe(false);
  });
  test('rejects missing/invented max stats and wrong schemas', () => {
    const input = fixture(); delete (input.character.skills as Partial<typeof input.character.skills>).Magic;
    expect(() => parseProgressionImport(JSON.stringify(input))).toThrow('Magic');
    expect(() => parseProgressionImport(JSON.stringify({ ...fixture(), schema: 'other' }))).toThrow('setup export');
    expect(() => parseProgressionImport('x'.repeat(100001))).toThrow('too large');
  });
  test('labels worn RuneLite snapshots separately from bank plans and retains their timestamp', () => {
    const input = { ...fixture(), target: { name: '' }, source: { kind: 'runelite-snapshot-worn', snapshotUpdatedAt: '2026-10-16T02:00:00.000Z' } };
    const result = parseProgressionImport(JSON.stringify(input));
    expect(result.player.name).toBe('HP Shooter · synced gear');
    expect(result.sourceLabel).toBe('last synced worn gear');
    expect(result.snapshotUpdatedAt).toBe('2026-10-16T02:00:00.000Z');
    expect(result.targetName).toBe('');
    expect(result.player.prayers).toEqual([]);
  });
  test('unknown equipment is left empty, not fuzzy-matched to a stronger item', () => {
    const input = fixture(); input.loadout.slots.weapon = { name: 'Fake abyssal whip ultimate', id: 999999 };
    const result = parseProgressionImport(JSON.stringify(input)); expect(result.player.equipment.weapon).toBeNull(); expect(result.unmatched).toEqual(['Fake abyssal whip ultimate']);
  });
  test('new raid equipment and the November amulet import by exact IDs', () => {
    for (const id of [34715, 34717, 34681, 34725, 34727]) {
      const input = fixture(); input.loadout.slots.weapon = { id, name: 'Exact ID' };
      const result = parseProgressionImport(JSON.stringify(input)); expect(result.player.equipment.weapon?.id).toBe(id); expect(result.unmatched).toEqual([]);
    }
    const input = fixture(); input.loadout.slots.neck = { id: 34762, name: 'Amulet of sight' };
    expect(parseProgressionImport(JSON.stringify(input)).player.equipment.neck?.offensive.ranged).toBe(10);
  });
  test('two-handed imports remove the shield', () => {
    const input = fixture(); input.loadout.slots.weapon = { name: 'Dragon 2h sword', id: 7158 };
    const result = parseProgressionImport(JSON.stringify(input)); expect(result.player.equipment.weapon?.isTwoHanded).toBe(true); expect(result.player.equipment.shield).toBeNull();
  });
  test('ignores extra private fields and prototype keys', () => {
    const input = {
      ...fixture(), token: 'never-import', email: 'never-import', __proto__: { injected: true },
    };
    const result = parseProgressionImport(JSON.stringify(input)); expect(JSON.stringify(result)).not.toContain('never-import'); expect(Object.prototype).not.toHaveProperty('injected');
  });
  test('share links round-trip locally without making a network request', async () => {
    const data = new RootStore().snapshot;
    const id = await generateShortlink(data); expect(id.startsWith('pp1:')).toBe(true);
    expect(await fetchShortlinkData(id)).toEqual(data);
    await expect(fetchShortlinkData('old-wiki-id')).rejects.toThrow('Unrecognised');
  });
});
