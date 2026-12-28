import fs from 'node:fs';
const t = fs.readFileSync(new URL('../gerador/js/patios.js', import.meta.url), 'utf8'), a = t.indexOf('const PATIOS = '), L = new Function(t.slice(a, t.indexOf('\n];', a) + 3) + 'return PATIOS')();
const n = x => (Number.isInteger(x) ? x + '.0' : String(x)), v = L.flatMap(([, l, tipo], p) => l.map(([x, z, yaw], i) => `(${n(x)}, ${n(z)}, ${n(yaw)}, ${p}, ${i}, ${tipo === 'pm' ? 2 : tipo === 'fusca' ? 1 : 0})`));
if (/\], '(?!pm'|fusca')/.test(t.slice(a, t.indexOf('\n];', a)))) throw Error('modelo novo num pátio');
fs.writeFileSync(new URL('../../blood/jogo/patios.blood', import.meta.url), `namespace jogo

pub const PATIOS: [(f32, f32, f32, u64, u64, u32); ${v.length}] = [
${Array.from({ length: Math.ceil(v.length / 4) }, (_, i) => '    ' + v.slice(i * 4, i * 4 + 4).join(', ')).join(',\n')}
]
`); console.log(v.length, 'carros');
