// node pipeline/frota/confere.mjs [nome ...]     peso, arquivos e ficha de cada veículo; sem nome, confere todos
import { peso, le } from './arquivo.mjs'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { TIPOS } from '../../game/js/som/motor.js';
let ruim = 0; const COD = {}; for (const k in FROTA) for (const c of [FROTA[k].codigo || []].flat()) (COD[c] ||= []).push(k);
for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROTA)) {
  const c = FROTA[k], e = []; if (!c) { console.log(k, 'não está no catálogo ou ainda é null'); ruim = 1; continue; } const S = c.ficha;
  for (const f of ['nome', 'L', 'w', 'wb', 'zf', 'r', 'tw', 'y0', 'h', 'v', 'acc', 'grip', 'm', 'hx', 'cols', ...(c.moto ? ['garfo', 'pose'] : ['eixo', 'gl'])]) if (S?.[f] === undefined) e.push('falta ficha.' + f);
  if (!c.lugares?.length) e.push('falta lugares'); if (!/^[a-z][a-z0-9]{1,11}$/.test(k) || ['moto', 'bici', 'pm'].includes(k)) e.push('nome não serve'); if (!TIPOS[c.som]) e.push('som desconhecido: ' + c.som); if (c.motor && !c.giro) e.push('motor sem giro');
  if (!c.codigo) e.push('falta codigo'); for (const q of [c.codigo || []].flat()) if (COD[q].length > 1) e.push(`código ${q} repetido: ${COD[q]}`); if (!(c.rua >= 0 && c.rua <= .3)) e.push('rua vai de 0 a .3');
  try { const [p, v] = peso(k); e.push(...p); if (!c.moto && !le(k + '.perto.bin').J.vivo) e.push('sem interior que se mexe (vivo)'); console.log(k.padEnd(12), Object.entries(v).map(([a, b]) => a + ' ' + b.toFixed(2)).join('  '), e.length ? '\n   ' + e.join('\n   ') : ' ok'); } catch (x) { e.push(x.message); console.log(k, e.join('; ')); } if (e.length) ruim = 1;
}
process.exit(ruim);
