// O som da versão em Blood. O navegador só toca por JavaScript, então os sons e a mistura são os do jogo (js/audio.js), e aqui
// só se traduz o que o WebAssembly relata a cada quadro (blood/jogo/relato.blood) para o que o audio.js espera.
import { FROTA } from '../js/frota/catalogo.js';
import { POLICIA, PAPO, fala, vozDe, outraVoz } from '../js/falas.js';
// depois dos veículos do catálogo vêm as bicicletas comuns, na ordem de blood/jogo/frota.blood
const BICI = { ficha: { v: 9.5, m: 95, r: .335 } }, NOMES = [...Object.keys(FROTA), 'bici', 'barra', 'caixote'], MOTOS = new Set(NOMES.filter(k => FROTA[k]?.moto)), acaso = l => l[Math.random() * l.length | 0];
const TORRE = [13.6, 60, -3.1]; // a Matriz

// a: o audio.js do jogo; estado(): 'load', 'menu', 'play' ou 'pause'
export function liga(a, e, jogo, estado) {
  const carros = new Map(), gente = new Map(), fila = [], drone = {}; let q = null, arv = [], conta = 0;
  const P = { x: 0, y: 0, z: 0, vx: 0, vz: 0 }, cam = { matrixWorld: { elements: new Float32Array(16) } }, o = { cam, P, estado: 'play', carros: [], peds: [], interior: false };
  const piso = (x, z) => e.jogo_piso(jogo, x, z);
  a.ligaSom({
    surf: piso, H: (x, z) => e.jogo_altura(jogo, x, z), ray: (...p) => e.jogo_parede(jogo, ...p), torre: TORRE,
    arvores: (x, z, r) => { const l = []; for (let i = 0; i < arv.length; i += 3) if (Math.hypot(arv[i] - x, arv[i + 2] - z) < r) l.push([arv[i], arv[i + 1], arv[i + 2]]); return l; },
  });
  // o Safari do iPhone só libera o som quando o dedo sai da tela, não quando encosta
  for (const n of ['touchend', 'pointerup']) addEventListener(n, () => a.initAudio(), { capture: true, passive: true });
  // cada um fala do jeito da sua terra
  const diz = (q, i, x, y, z) => { const p = gente.get(i); if (p) a.sfx.fala(p.voz ||= vozDe(p.look, p.fg), acaso(q === 'POLICIA' ? POLICIA : fala(p.fg, q)), x, y, z, p); };
  const fala_ = (p, t) => a.sfx.fala(p.voz ||= vozDe(p.look, p.fg), t, p.x, p.y + 1.6, p.z, p);
  // conversa entre dois, com as regras de papo() em js/life.js: um puxa assunto e o outro responde
  let agora = 0, resta = null, espera = 0, ultimo, qual = Math.random() * 99 | 0; const falando = new Set();
  function papo() {
    for (const p of o.peds) if (p.bk && p.fg && p.D < 8 && !p.oi && !resta) { p.oi = 1; if (Math.random() < .6) fala_(p, acaso(fala(p.fg, 'OI'))); break; }
    if (resta && agora > resta.t) { const b = resta.b; if (!b.gone && !b.down && b.st !== 'run') fala_(b, resta.r); resta = null; espera = agora + 5 + Math.random() * 7; return; }
    if (resta || agora < espera) return;
    const L = []; for (const p of o.peds) if (p.fg && !p.down && p.st !== 'run' && p.D < (p.bk ? 30 : 16)) { const b = p.par > 0 ? gente.get(p.par) : o.peds.find(q => q !== p && (q.par === p.id || p.par < 0 && q.par === p.par)); if (b && !b.gone && Math.hypot(b.x - p.x, b.z - p.z) < 3.5) L.push([p, b]); }
    if (!L.length) return; const bi = L.filter(l => l[0].bk), [p, b] = acaso(bi.length && ultimo !== 've' ? bi : L); ultimo = p.fg; const T = PAPO[p.fg], i = ++qual % T.length;
    p.voz ||= vozDe(p.look, p.fg); b.voz ||= vozDe(b.look, b.fg); if (p.voz === b.voz) b.voz = outraVoz(b.voz, b.fg); fala_(p, T[i][0]); resta = { b, r: T[i][1], t: agora + 2.9 };
  }
  // a boca segue o volume da gravação
  function bocas(dt) {
    for (const p of o.peds) if (p.h.boca) falando.add(p);
    for (const p of falando) { const v = p.gone || !p.h.boca ? -1 : p.h.boca(); if (v < 0) p.h.boca = null; p.bo = (p.bo || 0) + (Math.max(0, v) - (p.bo || 0)) * (1 - Math.exp(-dt * 24)); const fim = v < 0 && p.bo < .01; if (!p.gone) e.jogo_boca(jogo, p.id, fim ? -1 : p.bo); if (fim || p.gone) { p.bo = 0; falando.delete(p); } }
  }
  // na ordem das constantes de relato.blood
  const ECOS = [
    (x, y, z) => a.sfx.step(piso(x, z)), (x, y, z) => a.sfx.door(x, y, z), (x, y, z, v) => a.sfx.crash(v, x, y, z), (x, y, z, v) => a.sfx.baque(x, y, z, v),
    () => a.sfx.thunder(), () => a.sfx.bell(), (x, y, z, v) => a.sfx.baque(x, y, z, v),
    (x, y, z, i) => { diz('FALA', i, x, y, z); if (Math.random() < .5) a.sfx.scream(x, y, z); }, (x, y, z, i) => diz('OI', i, x, y, z), (x, y, z, i) => diz('MEDO', i, x, y, z), (x, y, z) => a.sfx.splash(x, y, z),
    (x, y, z, v) => v ? a.sfx.shot() : a.sfx.shot(x, y, z), (x, y, z) => a.sfx.punch(x, y, z), () => a.sfx.blip(), (x, y, z, v) => a.sfx.hit(x, y, z, v), () => a.sfx.fail(), (x, y, z, i) => diz('POLICIA', i, x, y, z), (x, y, z) => a.sfx.moo(x, y, z), (x, y, z, i) => diz('FALA', i, x, y, z),
    (x, y, z) => a.sfx.gole(x, y, z), (x, y, z) => a.sfx.soluco(x, y, z), (x, y, z, v) => a.sfx.vidro(x, y, z, v),
  ];
  // a memória do WebAssembly muda embaixo da lista: copia o que chega
  function recebe(k, d) { if (k === 1) arv = d.slice(); else q = d.slice(); }
  function le() {
    const d = q, m = cam.matrixWorld.elements, meu = d[14]; conta++;
    m[4] = d[6]; m[5] = d[7]; m[6] = d[8]; m[8] = -d[3]; m[9] = -d[4]; m[10] = -d[5]; m[12] = d[0]; m[13] = d[1]; m[14] = d[2];
    P.x = d[9]; P.y = d[10]; P.z = d[11]; P.vx = d[12]; P.vz = d[13]; o.hora = d[15]; o.noite = d[16]; o.chuva = d[17]; o.vento = d[18]; o.rio = d[19]; o.interior = d[29] > 0;
    let at = 32; o.carros.length = 0; o.v = null; o.honk = 0; o.honkV = null;
    for (let i = 0; i < d[20]; i++, at += 20) {
      let c = carros.get(d[at]); if (!c) { const kind = NOMES[d[at + 1]], f = FROTA[kind] || BICI; carros.set(d[at], c = { kind: f === BICI ? 'bici' : kind, bici: f === BICI ? 1 : 0, S: f.ficha || f, moto: MOTOS.has(kind), dmg: 0 }); }
      c.x = d[at + 2]; c.y = d[at + 3]; c.z = d[at + 4]; c.yaw = d[at + 5]; c.speed = d[at + 6]; c.th = d[at + 7]; c.rpm = d[at + 8]; c.skid = d[at + 9]; c.ai = d[at + 10] === 2 ? 1 : 0; c.drv = d[at + 10] === 1 ? 1 : 0;
      c.air = d[at + 11]; c.pegou = d[at + 12] > 0; c.raspa = d[at + 13]; c.sleep = d[at + 15] > 0; c.som = d[at + 10] > 0 ? d[at + 17] : 0; c.cop = c.siren = d[at + 16] > 0; c.em = conta; o.carros.push(c); if (i === meu) o.v = c; if (d[at + 14] > 0 && !o.honk) { o.honk = 1; o.honkV = c; }
    }
    if (d[24] > 0 || drone.voz) { a.zumbido(drone, d[25], d[26], d[27], d[24], d[28]); } P.car = o.v; o.buzina = !!(o.v && d[23]); o.peds.length = 0;
    for (let i = 0; i < d[21]; i++, at += 10) {
      let p = gente.get(d[at]); if (!p) gente.set(d[at], p = { id: d[at], h: {}, look: { av: d[at + 5], s: d[at + 6], shirt: d[at + 7] } });
      p.x = d[at + 1]; p.y = d[at + 2]; p.z = d[at + 3]; const f = d[at + 4]; p.fg = d[at + 8] === 1 ? 'ne' : d[at + 8] === 2 ? 've' : undefined; p.par = d[at + 9]; p.bk = f === 5 ? 1 : 0; p.D = Math.hypot(p.x - P.x, p.z - P.z); p.st = f === 5 ? 'pedala' : f === 1 ? 'walk' : f === 2 ? 'run' : f === 4 ? 'chat' : ''; p.down = f === 3 ? 1 : 0; p.em = conta; o.peds.push(p);
    }
    for (const l of [carros, gente]) for (const [k, c] of l) if (c.em !== conta) { c.gone = true; l.delete(k); }
    for (let i = 0; i < d[22]; i++, at += 5) fila.push(d.slice(at, at + 5)); if (fila.length > 60) fila.splice(0, fila.length - 60);
  }
  // som dos carros mexidos: só os dois mais perto, e a música só é feita quando aparece o primeiro que toca
  const musicas = new Map(), caixas = [{}, {}];
  function musica(n) {
    let m = musicas.get(n); if (!m) { musicas.set(n, m = { b: null }); const w = new Worker(new URL('batida.js?v=e79909a85e50', import.meta.url)); w.onmessage = r => { m.b = r.data; w.terminate(); }; w.onerror = () => w.terminate(); w.postMessage(n); }
    m.visto = agora; return m.b;
  }
  function pancadao() {
    const l = []; if (o.estado === 'play') for (const c of o.carros) if (c.som > 0 && c.som < 5) { const D = Math.hypot(c.x - P.x, c.z - P.z); if (D < 110) l.push([D, c]); }
    if (!l.length && !musicas.size) return;
    const perto = l.sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1]);
    for (const q of caixas) if (q.c && !perto.includes(q.c)) { a.caixa?.(q, null); q.c = null; }
    for (const c of perto) { const q = caixas.find(q => q.c === c) || caixas.find(q => !q.c); q.c = c; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); a.caixa?.(q, musica(c.som), c.x - s * 1.4, c.y + .7, c.z - k * 1.4, c === o.v ? .55 : .8, c === o.v); }
    // sem ninguém tocando por 15 s, a música sai da memória
    for (const [n, m] of musicas) if (m.b && agora - m.visto > 15) musicas.delete(n);
  }
  return {
    recebe,
    /// Com o jogo pausado e sem quadro novo: o mundo está parado, então vale o último que chegou.
    segue(dt) { if (!conta || !a.audio.on) return; o.dt = dt; o.estado = estado(); a.tick(o); agora += dt; },
    toca(dt) { if (!q) return; if (!a.audio.on) { q = null; return; } le(); q = null; o.dt = dt; o.estado = estado() === 'load' ? 'menu' : estado(); a.tick(o); pancadao(); for (const [k, x, y, z, v] of fila.splice(0)) ECOS[k]?.(x, y, z, v); agora += dt; if (o.estado === 'play') papo(); bocas(dt); },
  };
}
