import { GAME, VEHICLE } from '../js/readouts.js';
import { isWrecked } from './economy.js?v=';

export function openGarage({ e, jogo, economy }) {
  const read = (i, k) => e.jogo_veiculo(jogo, i, k);
  const out = () => {
    const l = []; for (let i = 0; i < e.jogo_numero(jogo, GAME.vehicleCount); i++) if (e.jogo_owned(jogo, i)) l.push({ tipo: read(i, VEHICLE.model), dents: read(i, VEHICLE.damage) >>> 0, wear: Math.floor(read(i, VEHICLE.wear) * 1000), driving: read(i, VEHICLE.driver) === 1 });
    return l;
  };
  return {
    out,
    track() { if (!economy.inRoom()) for (const c of out()) economy.damage(c.tipo, c.dents, c.wear); },
    restore() {
      for (const c of out()) {
        const kept = economy.find(c.tipo);
        if (!kept || isWrecked(kept) !== isWrecked(c)) e.jogo_put_away(jogo, c.tipo);
        else if (!isWrecked(kept) && (kept.dents !== c.dents || kept.wear !== c.wear)) e.jogo_set_damage(jogo, c.tipo, kept.dents, kept.wear);
      }
    },
  };
}
