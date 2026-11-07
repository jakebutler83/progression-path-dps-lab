// Reviewed 2026-11-06 against https://oldschool.runescape.wiki/w/Amulet_of_sight
// Small dated additions to the generated upstream equipment snapshot.
import { EquipmentPiece } from '@/types/Player';

const additions = [{
  name: 'Amulet of sight',
  id: 34762,
  weight: 0.01,
  version: '',
  slot: 'neck',
  image: 'Amulet of sight.png',
  speed: 0,
  category: '',
  isTwoHanded: false,
  bonuses: {
    str: 0, ranged_str: 0, magic_str: 0, prayer: 0,
  },
  offensive: {
    stab: 0, slash: 0, crush: 0, magic: 0, ranged: 10,
  },
  defensive: {
    stab: 0, slash: 0, crush: 0, magic: 0, ranged: 0,
  },
}] as EquipmentPiece[];

export default additions;
