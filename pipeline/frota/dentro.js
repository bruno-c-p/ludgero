// O que se vê de dentro do carro: peças que todo interior usa e a lista do que se mexe. Exemplo completo em fusca_dentro.js.
// carro(0) devolve, além de corpo e roda:
//   interior    { material: malha }  tudo o que fica parado na cabine: painel, bancos, portas, forro, pedais, alavancas. Aguenta ser visto a 30 cm
//   volante     { material: malha }  no lugar, em metros do carro; gira em volta de vivo.volante
//   limpadores  [{ material: malha }, ...]  um por palheta, deitados no descanso, no lugar
//   vivo        o que o jogo precisa saber, gravado no cabeçalho do .bin e lido por pipeline/gerador/js/cabine.js:
//     olho         [x, y, z] do olho de quem dirige; os caronas saem daqui e de `lugares`
//     volante      { c: centro, n: eixo apontando para quem dirige }
//     limpadores   [{ p: eixo no vidro, n: normal do vidro para fora, e: direção da palheta no descanso, r: [começo, fim da borracha], ang: quanto varre }]; ang negativo varre para o outro lado
//     mostradores  [{ t, c, n, r, ... }] face virada para n. t: vel (max, passo), giro (max em mil), gas, temp; a = [ângulo do zero, do fim] em radianos a partir de cima, sentido do relógio; estilo: ver ESTILO em cabine.js
//                  t: 'bordo', w, h (meia largura e meia altura): computador de bordo; cor: 'ambar' (padrão) ou 'vermelho'
//                  t: 'luz', q: pisca | farol | oleo | bateria | freio;  t: 'lcd', w, h: visor laranja com a velocidade em números, a gasolina e a temperatura
//     espelhos     [{ c, n, w, h, o (1 = oval), olha: [para o lado, para cima, abertura em graus] }] o de dentro primeiro; olha é medido a partir de trás do carro
//     pendura      [x, y, z] de onde balança o terço, se tiver
import * as g from './geo.js'; import * as Pc from './pecas.js'; const { add, mul, norm, mix, clamp } = g;
export const bl = (a, b, c, r, p, q = [0, 0, 0], n = 4) => g.poe(g.bloco(a, b, c, r, n), g.M4(p, q));
// almofada com volume, borda redonda e pregas costuradas. Deitada: largura em x, fundura em z, face em +y. l: [x, z] de meia faixa pregueada; p: distância entre costuras; d: 0 costura ao longo, 1 atravessada
export function almofada(w, f, { r = .045, alto = .022, faixa = [.36, .40], p = .045, d = 0, funda = .0075, base = .07 } = {}) {
  const N = (n, h) => { const a = [], k = 9; for (let i = 0; i <= k; i++) a.push(r * (1 - Math.cos(i / k * Math.PI / 2)) / (2 * h)); const o = [...a]; for (let i = 1; i < n; i++) o.push(mix(a.at(-1), 1 - a.at(-1), i / n)); return [...o, ...a.map(x => 1 - x).reverse()]; };
  const S = (u, v) => { const x = (u * 2 - 1) * w, z = (v * 2 - 1) * f, e = Math.min(w - Math.abs(x), f - Math.abs(z)), q = e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0, X = x / w, Z = z / f, t = d ? z : x, dentro = g.suave(.012, -.004, Math.max(Math.abs(x) - faixa[0] * 2 * w, Math.abs(z) - faixa[1] * 2 * f)), c = Math.pow(Math.abs(Math.cos(Math.PI * t / p)), 14), borda = Math.exp(-((Math.max(Math.abs(x) - faixa[0] * 2 * w, Math.abs(z) - faixa[1] * 2 * f) / .0045) ** 2));
    return [x, alto * (1 - X ** 4) * (1 - Z ** 4) - q - funda * Math.max(c * dentro, borda * .9), z]; };
  const n = Math.round(w * 2 / p * 10), m = Math.round(f * 2 / (d ? p / 10 : .03)), t = g.grade(S, N(d ? 26 : n, w), N(m, f), -1);
  // vivo em volta e o corpo embaixo
  const c = []; const R = r * .9; for (const [a, b, h] of [[w - R, f - R, 0], [-w + R, f - R, 90], [-w + R, -f + R, 180], [w - R, -f + R, 270]]) for (let i = 0; i <= 12; i++) { const q = (h + 90 * i / 12) * Math.PI / 180; c.push({ p: [a + Math.cos(q) * R, -r, b + Math.sin(q) * R], n: [0, 1, 0] }); } c.fechado = 1;
  return { topo: t, vivo: g.varre(c, g.elipse(.0052, .0052, 8)), corpo: g.poe(g.bloco(w - .002, base / 2 + .01, f - .002, Math.min(.03, base / 2), 4), g.M4([0, -r - base / 2 + .008, 0])) };
}
export const mexe = (o, M) => Object.fromEntries(Object.entries(o).map(([k, m]) => [k, g.poe(m, M)]));
// banco inteiro numa Obra. mat: [assento, vivo, corpo]
export function banco(O, { x, z, y, w = .24, f = .245, alt = .29, deita = .24, sobe = .10, mats = ['courino', 'courinoV', 'courinoC'], assento = {}, encosto = {}, trilho = 1 }) {
  const poe = q => { O.poe(mats[0], q.topo).poe(mats[1], q.vivo).poe(mats[2], q.corpo); }; poe(mexe(almofada(w, f, { base: .085, ...assento }), g.M4([x, y, z], [-sobe, 0, 0])));
  const E = g.M4([x, y + alt * .92, z - f - .005], [Math.PI / 2 - deita, 0, 0]); poe(mexe(almofada(w - .008, alt, { base: .055, r: .05, ...encosto }), E));
  if (trilho) { O.poe('fundo', bl(w * .82, .012, f * .9, .006, [x, y - .15, z], [0, 0, 0], 2)); for (const s of [1, -1]) O.poe('cromoE', bl(.010, .008, f * 1.15, .003, [x + s * w * .74, y - .178, z], [0, 0, 0], 2)).poe('fundo', bl(.014, .05, .02, .004, [x + s * w * .74, y - .14, z + f * .7], [0, 0, 0], 2), bl(.014, .05, .02, .004, [x + s * w * .74, y - .14, z - f * .7], [0, 0, 0], 2)); }
  return E;
}
export const encostoCabeca = (O, E, alt, { w = .12, h = .065, f = .042, mat = 'courino', haste = 1 } = {}) => { const P = (m, p) => g.poe(m, E.clone().multiply(g.M4(p))); O.poe(mat, P(g.bloco(w, f, h, .038, 6), [0, -.035, -alt - h - .035])); if (haste) for (const s of [1, -1]) O.poe('cromoE', P(Pc.tubo([[s * .05, -.035, -alt + .03], [s * .05, -.035, -alt - .06]], .0055, { n: 2, m: 8, up: [0, 1, 0] }), [0, 0, 0])); };
// peça de revolução apontando para d: botão, aro, puxador
export const gira = (pf, c, d, n = 28, o) => Pc.aponta(g.torno(pf, n, o), c, d);
export const aro = (r, c, d, n = 48) => gira([[r + .009, -.012], [r + .0095, .002], [r + .0065, .0085], [r + .001, .0085], [r - .001, .004], [r - .001, -.010]], c, d, n, { quebra: 70 });
export const fundoDe = (r, c, d) => gira([[r, -.0085], [0, -.0085]], c, d, 40);
export function botao(O, c, d, { r = .011, h = .020, mat = 'plasticoB', marca = 1 } = {}) { O.poe(mat, gira([[0, h], [r * .72, h], [r * .92, h - .0012], [r, h - .004], [r * .93, .004], [r * 1.12, .001], [r * 1.12, -.004]], c, d, 24)); if (marca) O.poe('pinturaB', Pc.aponta(g.bloco(.0004, .0042, .0009, .0003, 1), add(c, d, h + .0002), d)); }
// friso em volta de um retângulo de canto redondo; em([x, y]) dá o ponto na superfície
export const moldura = (O, em, w, h, r, mat, pf = g.elipse(.0024, .0022, 8)) => { const q = []; for (const [a, b, k] of [[w - r, h - r, 0], [-w + r, h - r, 90], [-w + r, -h + r, 180], [w - r, -h + r, 270]]) for (let i = 0; i <= 6; i++) { const t = (k + i * 15) * Math.PI / 180; q.push({ p: em([a + Math.cos(t) * r, b + Math.sin(t) * r]), n: [0, .155, -.988] }); } q.fechado = 1; O.poe(mat, g.varre(q, pf)); };
// manopla de câmbio com sanfona
export function cambio(O, base, topo, { bola = .021, sanf = .055, mat = 'plasticoB' } = {}) {
  const d = norm(g.sub(topo, base)), pf = []; for (let i = 0; i <= 6; i++) { const t = i / 6, r = mix(sanf, .012, Math.pow(t, .8)); pf.push([r, t * .085], [r * .86, t * .085 + .006]); } O.poe('borrachaM', gira(pf.reverse(), base, norm(add([0, 1, 0], d, .6)), 28, { quebra: 20 })); O.poe('cromoE', Pc.tubo([base, add(mix3(base, topo), d, 0), topo], .0058, { n: 6, m: 12 }));
  O.poe(mat, gira([[0, bola * .92], [bola * .5, bola * .82], [bola * .86, bola * .45], [bola, 0], [bola * .88, -bola * .5], [bola * .6, -bola * .95], [bola * .42, -bola * 1.5]], topo, d, 28));
}
const mix3 = (a, b) => g.mix3(a, b, .5);
export function freioDeMao(O, base, ponta) { const d = norm(g.sub(ponta, base)); O.poe('fundo', bl(.022, .03, .06, .01, base, [0, 0, 0], 3)).poe('cromoE', Pc.tubo([base, mix3(base, ponta), add(ponta, d, -.09)], .009, { n: 5, m: 12 })).poe('plasticoB', Pc.tubo([add(ponta, d, -.105), add(ponta, d, -.05), ponta], .0135, { n: 8, m: 14 })).poe('cromoE', gira([[0, .012], [.0055, .011], [.006, -.004]], ponta, d, 16)); }
export function pedal(O, c, w, h, incl, haste) { O.poe('borrachaM', bl(w, h, .006, .004, c, [incl, 0, 0], 3)); for (let i = -2; i <= 2; i++) O.poe('borrachaM', g.poe(g.bloco(w * .86, .0022, .003, .001, 1), g.M4(c, [incl, 0, 0]).multiply(g.M4([0, i * h * .36, -.0065])))); if (haste) O.poe('fundo', Pc.tubo([add(c, [0, 0, .008]), ...haste], .008, { n: 6, m: 8, up: [1, 0, 0] })); }
export const fita = (pts, larg, esp = .0014, n = 24, up) => { const c = g.curva(pts), l = []; for (let i = 0; i <= n; i++) l.push({ p: c(i / n), n: up || [0, 0, -1] }); return g.varre(l, g.retR(larg, esp, .0008, 1)); };
// lista de { p, n } na parede de dentro: pontos lançados na pele e recuados e metros
export const naPele = (acha, pts, e, n = 24) => { const c = g.curva(pts), l = []; for (let i = 0; i <= n; i++) { const h = acha(c(i / n)); l.push({ p: add(h.p, h.n, -e), n: mul(h.n, -1) }); } return l; };
