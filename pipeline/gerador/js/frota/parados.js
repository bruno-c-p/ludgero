// Carro parado visto da rua: em vez de três desenhos por carro (chapa, vidro e sombra), cada modelo sai inteiro em um desenho por peça, com a cor e a placa de cada carro ao lado da matriz.
// Vale da distância NIVEL.parado em diante, com o verniz da pintura até NIVEL.longe, para carro sem ninguém dentro, inteiro e quieto. De perto, andando ou batido ele volta a ser o objeto de sempre: aqui só se esconde e mostra o grupo dele.
import { THREE } from '../core.js'; import { QUADRO, naVista } from '../lote.js'; import { G } from '../veh.js'; import { NIVEL, uniformes, matParado, malha, mudo, pecas, tem } from './index.js';
const LIGADO = !new URLSearchParams(location.search).get('sem')?.split(',').includes('parados'), GRUPOS = new Map();
const serve = v => v.sleep && !v.drv && !v.ai && !v.rider && !v.remoto && !v.dmg && v.m.dentro && !v.m.siren && v.m.g.children.length === 1 && v.m.u.uHL.value < .01 && tem(v.m.dentro.nome);
class Lista { // uma peça repetida: quais carros saem neste quadro
  constructor(g, m, o) { this.g = g; this.m = m; this.o = o; this.cap = 0; this.ult = []; }
  cabe(n) {
    if (n <= this.cap) return; const v = this.im, c = this.cap = Math.max(16, n * 2); if (v) { v.removeFromParent(); v.dispose(); }
    const im = this.im = new THREE.InstancedMesh(this.g, this.m, c); im.frustumCulled = im.matrixAutoUpdate = false; im.receiveShadow = !this.o.vidro && !this.o.sombra; im.renderOrder = this.o.vidro ? 6 : this.o.sombra ? -1 : 0; im.movel = 1; im.name = 'parados'; this.ult.length = 0; // movel: a sombra guardada não serve, porque carro estacionado vai embora
    if (this.o.sombra) { im.castShadow = true; im.ate = []; im.onBeforeRender = () => { im.count = 0; }; im.onBeforeShadow = (_, __, ___, sc) => { const i = this.S ? this.S._cameras.indexOf(sc) : -1; im.count = i < 0 ? this.ult.length : im.ate[i]; }; im.onAfterShadow = () => { im.count = 0; }; }
    else this.at = [['iA', 4], ['iB', 4], ['iC', 3]].map(([k, n]) => [k, n, new THREE.InstancedBufferAttribute(new Float32Array(c * n), n)]);
    G.sc.add(im);
  }
  poe(l) {
    const n = l.length; if (!n) { if (this.im) { this.im.visible = false; this.im.count = 0; } return; } this.cabe(n); const { im, ult: u, at = [] } = this; im.visible = true; im.count = this.o.sombra ? 0 : n;
    for (const [k, , a] of at) if (this.g.attributes[k] !== a) this.g.setAttribute(k, a);
    let igual = u.length === n; for (let i = 0; i < n && igual; i++) igual = u[i] === l[i].e; if (igual) return; u.length = n; const M = im.instanceMatrix, z = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; };
    for (let i = 0; i < n; i++) { M.array.set(u[i] = l[i].e, i * 16); for (const [k, m, a] of at) a.array.set(l[i][k], i * m); } z(M, 16); for (const [, m, a] of at) z(a, m);
  }
  fora() { this.im?.removeFromParent(); this.im?.dispose(); }
}
const nova = nome => { const P = pecas(nome), u = uniformes({ ...G.cars.find(v => v.m.dentro?.nome === nome).m.S }, 0, 0), mp = matParado(u, 'P'), ml = matParado(u, 'L'), mv = matParado(u, 'V'), c = (k, m, o = {}) => new Lista(P[k], m, o); return { P, n: [[c('inteiro1', mp), c('vidro1', mv, { vidro: 1 })], [c('inteiro2', ml), c('vidro2', mv, { vidro: 1 })]], s: c('inteiro2', mudo(), { sombra: 1 }), l: [[], []], ls: [] }; };
// o que cada carro leva: matriz, cor com a semente, ; placa, idade e metalizado; segunda cor
function ficha(v) { const g = v.m.g, u = v.m.u, M = g.matrixWorld.elements; g.updateMatrixWorld(); const f = v.pq; if (f && f.e[12] === M[12] && f.e[13] === M[13] && f.e[14] === M[14] && f.e[8] === M[8] && f.e[1] === M[1]) return f; const c = u.uC.value, p = u.uPlaca.value, q = u.uC2.value; return v.pq = { e: Float32Array.from(M), iA: [c.r, c.g, c.b, u.uSi.value], iB: [p.x, p.y, u.uIda.value, u.uMet.value], iC: [q.r, q.g, q.b] }; }
const perto = (a, b) => a.d - b.d;
// Pátio cheio tem uma dúzia de carros a poucos metros, e cada um inteiro, com o interior, passa de 200 mil triângulos. Então só os mais próximos ganham as malhas caras:
// cheio = quantos mostram o detalhe, e com mais de "junto" carros em volta só a menos de "rente" metros; solto = quantos ficam fora da fila (os outros entram nela já a "cola" metros); verniz = quantos da fila levam a malha do meio depois de "corta" metros
export const TETO = { cheio: 1, junto: 5, rente: 4, solto: 2, cola: 4.5, verniz: 5, corta: 16 }; const ORDEM = [];
// até quantos metros o carro mostra o detalhe; 0 = nunca
const detalha = (v, m) => { if (v.ateDet === m) return; v.ateDet = m; v.semDet = !m; for (const l of v.m.lods || []) l.levels[1].distance = m; };
QUADRO.push((cam, P, S) => {
  if (!LIGADO || G.semFila) { if (GRUPOS.size) { for (const g of GRUPOS.values()) for (const x of [...g.n[0], ...g.n[1], g.s]) x.poe([]); for (const v of G.cars) if (v.fila_) { v.fila_ = 0; v.m.g.visible = true; } } return; } const c = cam.position, n = S.cortes.length; for (const g of GRUPOS.values()) g.l[0].length = g.l[1].length = g.ls.length = 0;
  ORDEM.length = 0; for (const v of G.cars) { v.lugar = -1; const d = Math.hypot(v.x - c.x, v.y - c.y, v.z - c.z); if (d > NIVEL.longe || !serve(v)) { if (v.ateDet !== undefined && v.ateDet !== NIVEL.detalhe) detalha(v, NIVEL.detalhe); continue; } v.nota = d - (v.fila_ === 1 || v.semDet ? 0 : .8) + (naVista(P, v.x, v.y + .8, v.z, v.hz + .6) ? 0 : 6); ORDEM.push(v); } // a folga de .8 m evita troca-troca; quem está fora da vista cede a vez
  ORDEM.sort((a, b) => a.nota - b.nota); const denso = ORDEM.filter(v => v.nota < NIVEL.parado).length > TETO.junto; ORDEM.forEach((v, i) => { v.lugar = i; detalha(v, i < TETO.cheio ? denso ? TETO.rente : NIVEL.detalhe : 0); });
  for (const v of G.cars) {
    const d = Math.hypot(v.x - c.x, v.y - c.y, v.z - c.z), era = v.fila_ | 0, i = v.lugar, k = d > (i >= TETO.verniz ? TETO.corta : NIVEL.longe) * (era === 2 ? .94 : 1) ? 2 : d > (i >= TETO.solto ? TETO.cola : NIVEL.parado) * (era ? .94 : 1) ? 1 : 0, sim = !!k && serve(v); if (sim !== !!era) v.m.g.visible = !sim; v.fila_ = sim ? k : 0; if (!sim) continue;
    const nome = v.m.dentro.nome; let g = GRUPOS.get(nome); if (g && g.P !== pecas(nome)) { for (const x of [...g.n[0], ...g.n[1], g.s]) x.fora(); g = null; } if (!g) GRUPOS.set(nome, g = nova(nome));
    const f = ficha(v), r = v.hz + .6, y = v.y + .8; f.d = d; if (naVista(P, v.x, y, v.z, r) || G.dentro && d < 90) g.l[k - 1].push(f); /* na cabine o retrovisor mostra o que ficou atrás */
    f.m = 0; for (let i = 0; i < n; i++) if (S.toca(i, v.x, y, v.z, r)) f.m |= 1 << i; if (f.m) g.ls.push(f);
  }
  for (const g of GRUPOS.values()) { for (const i of [0, 1]) { g.l[i].sort(perto); for (const x of g.n[i]) x.poe(g.l[i]); } g.ls.sort(perto); g.s.S = S; g.s.poe(g.ls); const im = g.s.im; if (im) for (let i = 0; i < n; i++) { let u = g.ls.length; while (u && !(g.ls[u - 1].m >> i & 1)) u--; im.ate[i] = u; } } // cada cascata desenha do começo da fila até o último que ela vê
});
