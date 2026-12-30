import fs from 'fs';
export const CAPTURE = async () => {
  const T = window.T, W = T.WW.W, L = await import('/js/speed_bumps.js'), life = T.life, o = {};
  o.lomb = L.lombadas.map(l => [l.x, l.z, l.tx, l.tz, l.hw, l.M, l.t]);
  o.faixas = W.faixas.map(f => { const q = T.WW.along(f.r, f.d); return [q[0], q[1], q[2], q[3], f.r.w]; }); o.fixed = life.fixed.map(f => [f[0], f[1], f[2], f[3], f[6]]); o.vagas = life.vagas;
  const VP = await import('/js/square_life.js'), { praçaMundo: q } = await import('/js/square.js');
  const D = o.destinos = [[...q(0, 3.2), 3.2, 0], [57.6, -39.2, 1.6, 1], [-4, -88, 1.2, 1], [81, -13, 1.4, 1], [20, 31, .9, 1], [-76, -18, .8, 1], [-52, -43, .7, 1], [-4.8, -76.4, 1, 0], [...q(-3.5, 49), .9, 0], [13.5, -53.4, .5, 0], [...q(5, 30), .9, 0], [...q(7.5, 16), .6, 0]]; o.trilhas = [];
  for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const r = VP.caminho(D[i][0], D[i][1], D[j][0], D[j][1]); if (r) o.trilhas.push([i, j, r]); } return JSON.stringify(o);
};
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), n = (x, c = 2) => { const s = String(+(+x).toFixed(c)); return /[.e]/.test(s) ? s : s + '.0'; }, table = (name, type, L, perRow = 4) => `pub const ${name}: [${type}; ${L.length}] = [\n${Array.from({ length: Math.ceil(L.length / perRow) }, (_, i) => '    ' + L.slice(i * perRow, i * perRow + perRow).join(', ')).join(',\n')}\n]\n`;
const SM = [-55, -148], AP = [[-.707, .707, 0], [.707, -.707, 0], [-.75, -.66, 1], [.75, .66, 1]].map(([dx, dz, g]) => { let stop = 11; for (const f of d.faixas) { const k = -((f[0] - SM[0]) * dx + (f[1] - SM[1]) * dz), o = Math.abs((f[0] - SM[0]) * dz - (f[1] - SM[1]) * dx); if (k > 5 && k < 24 && o < 8) stop = k + 2.6; } return `(${n(dx, 3)}, ${n(dz, 3)}, ${g}, ${n(stop)})`; });
const v3 = v => `[${v.map(x => n(x, 3)).join(', ')}]`, gesture = o => o.foto ? 1 : o.ik && o.ik.fone ? 2 : o.posa ? 3 : o.gin !== undefined ? 4 + o.gin : 0;
const hands = o => { const k = o.ik || {}, g = gesture(o), L = []; if (k.mL) L.push(`me: ${v3(k.mL)}, tem_e: true`); if (k.mR) L.push(`md: ${v3(k.mR)}, tem_d: true`); if (k.pL) L.push(`pe: ${v3(k.pL)}, pd: ${v3(k.pR)}, pes: true`); for (const [a, b] of [['fecha', 'fecha'], ['cab', 'cab'], ['incl', 'incl'], ['fora', 'fora'], ['y', 'sobe']]) if (k[a]) L.push(`${b}: ${n(k[a], 3)}`); if (k.fone) L.push(`fone: ${v3(k.fone)}`); if (g) L.push(`gesto: ${g}`); if (o.gin !== undefined) L.push(`mx: ${n(o.mx)}, mz: ${n(o.mz)}`); return L.length ? `, k: Maos { ${L.join(', ')} }` : ''; };
const P = d.fixed.map(([x, z, pose, a, o]) => `Papel { x: ${n(x)}, z: ${n(z)}, yaw: ${n(a)}, y: ${n(o.sy ?? 0)}, assento: ${n(o.assento ?? 0, 3)}, grupo: ${o.gr ?? 99}, vez: ${n(o.vez ?? 0)}, fala: ${pose === 'chat' || o.vez !== undefined}, senta: ${pose === 'banco'}, noite: ${!!o.noite}, seco: ${!!o.seco}, ne: ${o.fg === 'ne'}, ordem: ${o.n}${hands(o)} }`);
fs.writeFileSync(new URL('../../blood/jogo/lugares.blood', import.meta.url), `
namespace jogo

${table('LOMBADAS', '(f32, f32, f32, f32, f32, f32, f32)', d.lomb.map(l => `(${n(l[0])}, ${n(l[1])}, ${n(l[2], 3)}, ${n(l[3], 3)}, ${n(l[4])}, ${n(l[5])}, ${l[6] === 'l' ? .09 : .13})`))}
${table('CHEGAM', '(f32, f32, u32, f32)', AP)}
${table('FAIXAS_PE', '(f32, f32, f32, f32, f32)', d.faixas.map(f => `(${n(f[0])}, ${n(f[1])}, ${n(f[2], 3)}, ${n(f[3], 3)}, ${n(f[4])})`), 5)}
${table('VAGAS', '(f32, f32, f32, u32, f32)', d.vagas.map(v => `(${n(v.x)}, ${n(v.z)}, ${n(v.yaw)}, 0x${v.cor.toString(16).toUpperCase()}, ${n(v.n)})`))}
@derive(Copy)
pub struct Papel {
    pub x: f32, pub z: f32, pub yaw: f32, pub y: f32, pub assento: f32, pub grupo: u32, pub vez: f32, pub fala: bool, pub senta: bool, pub noite: bool
    pub seco: bool, pub ne: bool, pub ordem: u64
    pub k: Maos = Maos {}
}

@derive(Copy)
pub struct Maos {
    pub me: [f32; 3] = [0.0f32; 3], pub md: [f32; 3] = [0.0f32; 3], pub tem_e: bool = false, pub tem_d: bool = false
    pub pe: [f32; 3] = [0.0f32; 3], pub pd: [f32; 3] = [0.0f32; 3], pub pes: bool = false
    pub fecha: f32 = 0.3, pub cab: f32 = 0.0, pub incl: f32 = 0.0, pub fora: f32 = 0.5, pub sobe: f32 = 0.0
    pub fone: [f32; 3] = [0.0f32; 3], pub gesto: u32 = 0, pub mx: f32 = 0.0, pub mz: f32 = 0.0
}

${table('PAPEIS', 'Papel', P, 1)}
${table('DESTINOS', '(f32, f32, f32, bool)', d.destinos.map(l => `(${n(l[0])}, ${n(l[1])}, ${n(l[2])}, ${!!l[3]})`))}
${table('TRILHAS', '(u64, u64, u64, u64)', d.trilhas.map(([a, b, r], k) => `(${a}, ${b}, ${d.trilhas.slice(0, k).reduce((s, q) => s + q[2].length, 0)}, ${r.length})`), 6)}
${table('TRILHA', '(f32, f32)', d.trilhas.flatMap(q => q[2]).map(q => `(${n(q[0])}, ${n(q[1])})`), 8)}`);
