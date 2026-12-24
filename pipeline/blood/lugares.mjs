// Lugares que o jogo em JavaScript calcula ao abrir e a versão em Blood recebe prontos.
// 1. Abra o jogo com ?test e guarde num arquivo o que TIRA devolve no console. 2. node pipeline/blood/lugares.mjs arquivo.json
import fs from 'fs';
export const TIRA = async () => {
  const T = window.T, W = T.WW.W, L = await import('/js/lombadas.js'), life = T.life, o = {};
  o.cant = W.roads.filter(r => r.cant).map(r => [r.i, r.cant]); o.lomb = L.lombadas.map(l => [l.x, l.z, l.tx, l.tz, l.hw, l.M, l.t]);
  o.faixas = W.faixas.map(f => { const q = T.WW.along(f.r, f.d); return [q[0], q[1], q[2], q[3], f.r.w]; }); o.fixed = life.fixed.map(f => [f[0], f[1], f[2], f[3], f[6]]); o.vagas = life.vagas; return JSON.stringify(o);
};
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), n = (x, c = 2) => { const s = String(+(+x).toFixed(c)); return /[.e]/.test(s) ? s : s + '.0'; }, tab = (nome, tipo, L, por = 4) => `pub const ${nome}: [${tipo}; ${L.length}] = [\n${Array.from({ length: Math.ceil(L.length / por) }, (_, i) => '    ' + L.slice(i * por, i * por + por).join(', ')).join(',\n')}\n]\n`;
const SM = [-55, -148], AP = [[-.707, .707, 0], [.707, -.707, 0], [-.75, -.66, 1], [.75, .66, 1]].map(([dx, dz, g]) => { let para = 11; for (const f of d.faixas) { const k = -((f[0] - SM[0]) * dx + (f[1] - SM[1]) * dz), o = Math.abs((f[0] - SM[0]) * dz - (f[1] - SM[1]) * dx); if (k > 5 && k < 24 && o < 8) para = k + 2.6; } return `(${n(dx, 3)}, ${n(dz, 3)}, ${g}, ${n(para)})`; });
const P = d.fixed.map(([x, z, pose, a, o]) => `Papel { x: ${n(x)}, z: ${n(z)}, yaw: ${n(a)}, y: ${n(o.sy ?? 0)}, assento: ${n(o.assento ?? 0)}, grupo: ${o.gr ?? 99}, vez: ${n(o.vez ?? 0)}, fala: ${pose === 'chat' || o.vez !== undefined}, senta: ${pose === 'banco'}, noite: ${!!o.noite}, fone: ${!!(o.ik && o.ik.fone)} }`);
fs.writeFileSync(new URL('../../blood/jogo/lugares.blood', import.meta.url), `/// Lugares que o jogo em JavaScript calcula ao abrir. Este arquivo é gravado por pipeline/blood/lugares.mjs: não edite aqui.
namespace jogo

/// Pistas de avenida com canteiro no meio: só um sentido.
${tab('CANTEIRO', 'u16', d.cant.map(c => c[0]), 16)}
/// Lombadas e travessias elevadas: lugar, direção da rua, meia largura, meia extensão, altura.
${tab('LOMBADAS', '(f32, f32, f32, f32, f32, f32, f32)', d.lomb.map(l => `(${n(l[0])}, ${n(l[1])}, ${n(l[2], 3)}, ${n(l[3], 3)}, ${n(l[4])}, ${n(l[5])}, ${l[6] === 'l' ? .09 : .13})`))}
/// Semáforo do cruzamento em (${SM}): rumo de quem chega, qual fase, distância da faixa de parar.
${tab('CHEGAM', '(f32, f32, u32, f32)', AP)}
/// Faixas de pedestre: lugar, direção da rua, largura.
${tab('FAIXAS_PE', '(f32, f32, f32, f32, f32)', d.faixas.map(f => `(${n(f[0])}, ${n(f[1])}, ${n(f[2], 3)}, ${n(f[3], 3)}, ${n(f[4])})`), 5)}
/// Vagas com Fuscas em volta da praça: lugar, direção, cor, sorte de estar ocupada.
${tab('VAGAS', '(f32, f32, f32, u32, f32)', d.vagas.map(v => `(${n(v.x)}, ${n(v.z)}, ${n(v.yaw)}, 0x${v.cor.toString(16).toUpperCase()}, ${n(v.n)})`))}
/// Quem fica na praça: em roda conversando, no banco, no quiosque, no letreiro.
@derive(Copy)
pub struct Papel { pub x: f32, pub z: f32, pub yaw: f32, pub y: f32, pub assento: f32, pub grupo: u32, pub vez: f32, pub fala: bool, pub senta: bool, pub noite: bool, pub fone: bool }

${tab('PAPEIS', 'Papel', P, 1)}`);
