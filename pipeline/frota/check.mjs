import { weigh, readVehicle } from './vehicle_file.mjs'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { TIPOS, MAX_CYLINDERS } from '../../game/js/som/engines.js';
let failed = 0;
for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROTA)) {
  const c = FROTA[k], e = []; if (!c) { console.log(k, 'is not in the catalog or is still null'); failed = 1; continue; } const S = c.ficha;
  for (const f of ['nome', 'L', 'w', 'wb', 'zf', 'r', 'tw', 'y0', 'h', 'v', 'acc', 'grip', 'm', 'hx', 'cols', ...(c.moto ? ['garfo', 'pose'] : ['eixo', 'gl'])]) if (S?.[f] === undefined) e.push('missing ficha.' + f);
  if (!c.lugares?.length) e.push('missing lugares'); if (!/^[a-z][a-z0-9]{1,11}$/.test(k) || ['moto', 'bici', 'pm'].includes(k)) e.push('invalid name'); if (!TIPOS[c.som]) e.push('unknown sound: ' + c.som); if (c.motor && !c.giro) e.push('motor without giro'); if (c.motor?.cil > MAX_CYLINDERS) e.push(`motor with more than ${MAX_CYLINDERS} cylinders`);
  const limit = k === 'fusca' ? .6 : .3; if (!(c.rua >= 0 && c.rua <= limit)) e.push(`rua goes from 0 to ${limit}`);
  try { const [p, v] = weigh(k); e.push(...p); if (!c.moto && !readVehicle(k + '.perto.bin').J.vivo) e.push('no moving interior (vivo)'); console.log(k.padEnd(12), Object.entries(v).map(([a, b]) => a + ' ' + b.toFixed(2)).join('  '), e.length ? '\n   ' + e.join('\n   ') : ' ok'); } catch (x) { e.push(x.message); console.log(k, e.join('; ')); } if (e.length) failed = 1;
}
process.exit(failed);
