import { describe, expect, test } from '@jest/globals';
import { ammoApplicability, AmmoApplicability, availableEquipment } from '@/lib/Equipment';
import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import { getTestMonster, getTestPlayer, findEquipmentById } from '../utils/TestUtils';

describe('Archive upgrade regressions', () => {
  test('charged/uncharged Obligator and Smash never share passive damage', () => {
    const monster = getTestMonster('Ocellus', 'Phase 3');
    const calc = (id:number, name:string) => new PlayerVsNPCCalc(getTestPlayer(monster, {
      equipment: { weapon: findEquipmentById(id) }, style: { name, type: 'crush', stance: 'Aggressive' },
    }), monster);
    expect(calc(34715, 'Thrust-Agg').getDps()).toBeGreaterThan(calc(34717, 'Thrust-Agg').getDps());
    expect(calc(34715, 'Smash').getDps()).toBe(calc(34717, 'Smash').getDps());
  });
  test('ascension crossbows accept their own bolts, not ordinary dragon bolts', () => {
    expect(ammoApplicability(34681, 34684)).toBe(AmmoApplicability.INCLUDED);
    expect(ammoApplicability(34681, 21946)).toBe(AmmoApplicability.INVALID);
  });
  test('Ocellus final explosion phase changes damage and expected attack speed', () => {
    const monster = getTestMonster('Ocellus', 'Phase 3');
    const player = getTestPlayer(monster, { equipment: { weapon: findEquipmentById(34715) }, style: { name: 'Thrust-Agg', type: 'crush', stance: 'Aggressive' } });
    const normal = new PlayerVsNPCCalc(player, monster);
    const explosions = new PlayerVsNPCCalc(player, { ...monster, inputs: { ...monster.inputs, phase: 'Phase 4 Explosions' } });
    const spedUp = new PlayerVsNPCCalc(player, { ...monster, inputs: { ...monster.inputs, phase: 'Phase 4 Explosions - With Speed-Up' } });
    expect(explosions.getDistribution().getExpectedDamage()).toBeLessThan(normal.getDistribution().getExpectedDamage());
    expect(spedUp.getExpectedAttackSpeed()).toBe(2);
  });
  test('new amulet is accuracy only, without invented ranged strength', () => {
    const item = availableEquipment.find((row) => row.id === 34762)!;
    expect(item.offensive.ranged).toBe(10); expect(item.bonuses.ranged_str).toBe(0);
  });
});
