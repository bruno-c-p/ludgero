// Os carros dos pátios (pipeline/gerador/js/patios.js) para a versão em Blood: node pipeline/blood/patios.mjs
import fs from 'node:fs';
const t = fs.readFileSync(new URL('../gerador/js/patios.js', import.meta.url), 'utf8'), a = t.indexOf('const PATIOS = '), L = new Function(t.slice(a, t.indexOf('\n];', a) + 3) + 'return PATIOS')();
const n = x => (Number.isInteger(x) ? x + '.0' : String(x)), v = L.flatMap(([, l, tipo], p) => l.map(([x, z, yaw], i) => `(${n(x)}, ${n(z)}, ${n(yaw)}, ${p}, ${i}, ${tipo === 'pm' ? 2 : tipo === 'fusca' ? 1 : 0})`));
if (/\], '(?!pm'|fusca')/.test(t.slice(a, t.indexOf('\n];', a)))) throw Error('modelo novo num pátio');
fs.writeFileSync(new URL('../../blood/jogo/patios.blood', import.meta.url), `/// Carros parados em pátios, garagens e revendas. Este arquivo é gravado por pipeline/blood/patios.mjs: não edite aqui.
namespace jogo

/// Lugar, rumo, qual pátio, qual carro dele e o modelo: 0 um dos que estão na rua, 1 Fusca, 2 viatura.
pub const PATIOS: [(f32, f32, f32, u64, u64, u32); ${v.length}] = [
${Array.from({ length: Math.ceil(v.length / 4) }, (_, i) => '    ' + v.slice(i * 4, i * 4 + 4).join(', ')).join(',\n')}
]
`); console.log(v.length, 'carros');
