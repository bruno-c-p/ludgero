// Aperta H de verdade em cada tipo de veículo e escuta o que sai para a caixa de som: notas, começo, fim, volume e ?mudo.
// node tests/blood/buzina.mjs [pasta]   com a pasta, grava ali um WAV de cada um. RAIZ=outra/game escuta outra versão do jogo.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
import { FROTA } from '../../game/js/frota/catalogo.js';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = process.env.RAIZ || path.resolve(import.meta.dirname, '../../game'), PASTA = process.argv[2];
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => s.on('listening', r));
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

// escuta a saída, e cala o motor e o ambiente para sobrar só a buzina
const ESCUTA = () => {
  localStorage.gtasl_som = JSON.stringify({ amb: 0, gente: 0 }); window.OUVIDO = []; window.CONTEXTOS = 0;
  const C = window.AudioContext; window.AudioContext = class extends C { constructor(...a) { super(...a); window.CONTEXTOS++; window.CTX = this; } };
  const W = window.AudioWorkletNode, liga = AudioNode.prototype.connect; window.AudioWorkletNode = class extends W { constructor(c, n, o) { super(c, n, o); this.calado = n !== 'ouvido'; } };
  const codigo = URL.createObjectURL(new Blob([`registerProcessor('ouvido',class extends AudioWorkletProcessor{process([e]){if(e[0])this.port.postMessage([currentTime,e[0].slice(),(e[1]||e[0]).slice()]);return true}})`], { type: 'text/javascript' }));
  AudioNode.prototype.connect = function (d, ...a) {
    if (this.calado) return d;
    if (d instanceof AudioDestinationNode) d.context.audioWorklet.addModule(codigo).then(() => { const n = new AudioWorkletNode(d.context, 'ouvido', { numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' }); n.port.onmessage = m => OUVIDO.push(m.data); liga.call(this, n); window.OUVINDO = 1; });
    return liga.call(this, d, ...a);
  };
};
const PREPARA = `(async()=>{window.PARADO=1;window.KEYS={keydown:0,keyup:0};for(const k in KEYS)addEventListener(k,()=>KEYS[k]++);window.dorme=t=>new Promise(r=>setTimeout(r,t));for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
await T.pronto();T.e.jogo_estado(T.jogo,1);T.e.jogo_rua_vazia(T.jogo);window.passa=async s=>{const fim=performance.now()+s*1000;let a=performance.now();while(a<fim){await dorme(8);const t=performance.now();T.quadro(Math.min(.05,(t-a)/1000));a=t}};window.ate=async(s,f)=>{for(let i=0;i<s*10&&!f();i++)await passa(.1)}})()`;
async function abre(q) { const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => confere(false, 'erro na página', String(e).slice(0, 300))); await p.addInitScript(ESCUTA); await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&escala=.2${q}`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 }); await p.evaluate(PREPARA); await p.mouse.click(160, 90); await p.evaluate('passa(.3)'); return p; }

// longe da cidade. Traffic does come by there and honks, so PREPARA empties the streets for good: only what the test asks for appears
const entra = (p, tipo) => p.evaluate(async tipo => {
  const V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k), meu = () => { for (let i = 0; i < T.n(T.GAME.vehicleCount); i++) if (V(i, T.VEHICLE.driver) === 1) return V(i, T.VEHICLE.model); return -1; };
  for (let vez = 0; vez < 12; vez++) {
    if (T.n(T.GAME.onFoot) === 0) { T.e.jogo_carro(T.jogo); await ate(3, () => T.n(T.GAME.onFoot) !== 0); }
    T.e.jogo_vai(T.jogo, 900 + vez * 9, 900, 0, 15); await T.pronto(); await passa(.5);
    for (let i = 0; i < 80 && !T.e.jogo_surge(T.jogo, tipo); i++) await passa(.1);
    let i = T.n(T.GAME.vehicleCount) - 1; while (i > 0 && V(i, T.VEHICLE.model) !== tipo) i--;
    for (const lado of [1, -1]) { const y = V(i, T.VEHICLE.heading), a = 2 * lado; T.e.jogo_vai(T.jogo, V(i, T.VEHICLE.x) + a * Math.cos(y), V(i, T.VEHICLE.z) - a * Math.sin(y), 0, 15); await passa(.2); T.e.jogo_carro(T.jogo); await ate(4, () => T.n(T.GAME.onFoot) === 0); if (T.n(T.GAME.onFoot) === 0) break; }
    if (T.n(T.GAME.onFoot) === 0 && meu() === tipo) { for (let i = 0; i < 60; i++) { await dorme(8); T.quadro(1 / 60); } await passa(1); return true; } // a second of game time for the door to shut, however slow the machine, and one more for its sound to end
  }
  return false;
}, tipo);
// quem dirige morre no segundo tiro e cai na buzina por 4 s
const BALEIA = async tipo => {
  const V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k), j = T.jogo; if (T.n(T.GAME.onFoot) === 0) { T.e.jogo_carro(j); await ate(3, () => T.n(T.GAME.onFoot) !== 0); }
  T.e.jogo_vai(j, 900, 960, 0, 15); await T.pronto(); await passa(.5); for (let i = 0; i < 80 && !T.e.jogo_surge(j, tipo + 256); i++) await passa(.1);
  let n = 0; for (let i = 0; i < T.n(T.GAME.vehicleCount); i++) if (V(i, T.VEHICLE.model) === tipo && V(i, T.VEHICLE.driver) === 2) n = V(i, T.VEHICLE.id); const eu = () => { for (let i = 0; i < T.n(T.GAME.vehicleCount); i++) if (V(i, T.VEHICLE.id) === n) return i; return -1; };
  T.e.jogo_tecla(j, 20, 1); T.quadro(.01); T.e.jogo_tecla(j, 20, 0);
  for (let t = 0; t < 8 && n && eu() >= 0 && V(eu(), T.VEHICLE.driverWound) !== 99; t++) { for (let k = 0; k < 20; k++) { T.e.jogo_empurra(j, eu(), 0); T.e.jogo_mira(j, eu(), 0, -1, 0); T.quadro(1 / 60); } T.e.jogo_tecla(j, 11, 1); await passa(.03); T.e.jogo_tecla(j, 11, 0); await passa(.03); }
  return n && eu() >= 0 && V(eu(), T.VEHICLE.driverWound) === 99 ? [V(eu(), T.VEHICLE.x), V(eu(), T.VEHICLE.z)] : null;
};
async function escuta(p, faz) {
  await p.evaluate('OUVIDO.length=0;passa(.3)'); const now = await p.evaluate('CTX.currentTime'), times = await faz(), [de, ate] = Array.isArray(times) ? times : [now, times];
  const { sr, t0, l, r } = await p.evaluate(() => { const O = OUVIDO.splice(0), junta = k => { const d = new Float32Array(O.length * 128); O.forEach((q, i) => d.set(q[k], i * 128)); const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; return { sr: CTX.sampleRate, t0: O[0][0], l: junta(1), r: junta(2) }; });
  const f = q => { const u = Buffer.from(q, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); }, E = f(l), D = f(r);
  return { sr, E, D, m: E.map((v, i) => (v + D[i]) / 2), aperta: de - t0, solta: ate - t0 };
}
// The game hears a key in the next frame. Frames keep running while the key travels from here to the page, and its time is taken just before the frame that hears it:
// with no frames in between, a slow machine left the horn sounding after the release, or silent after the press.
async function key(p, type, seconds) {
  const seen = await p.evaluate(t => KEYS[t], type), heard = p.evaluate(async ([type, seen, seconds]) => { let at; do { await dorme(8); at = CTX.currentTime; T.quadro(1 / 60); } while (KEYS[type] === seen); await passa(seconds); return at; }, [type, seen, seconds]);
  await p.keyboard[type === 'keydown' ? 'down' : 'up']('KeyH'); return heard;
}
const grava = p => escuta(p, async () => [await key(p, 'keydown', 1.4), await key(p, 'keyup', .9)]);
const forca = (g, a, z) => { let q = 0, n = 0; for (let i = Math.max(0, a * g.sr | 0); i < z * g.sr && i < g.m.length; i++, n++) q += g.E[i] ** 2 + g.D[i] ** 2; return 10 * Math.log10(q / 2 / Math.max(1, n) + 1e-12); };
// potência em cada Hz inteiro, num segundo de som com janela de Hann
function espectro(g, a, z) {
  const de = Math.round((g.solta - 1.05) * g.sr), P = [];
  for (let f = a; f <= z; f++) { const c = 2 * Math.cos(2 * Math.PI * f / g.sr); let x = 0, y = 0; for (let i = 0; i < g.sr; i++) { const v = g.m[de + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / g.sr)) + c * x - y; y = x; x = v; } P.push([f, 10 * Math.log10(x * x + y * y - c * x * y + 1e-12)]); }
  return P;
}
function notas(g, a, z) { const P = espectro(g, a, z).sort((p, q) => q[1] - p[1]), l = []; for (const [f, v] of P) if (v > P[0][1] - 14 && l.every(q => Math.abs(q - f) > 25)) l.push(f); return l.sort((p, q) => p - q); }
function wav(nome, g) { const n = g.E.length, d = Buffer.alloc(44 + n * 4); d.write('RIFF'); d.writeUInt32LE(36 + n * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22); d.writeUInt32LE(g.sr, 24); d.writeUInt32LE(g.sr * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { d.writeInt16LE(Math.max(-1, Math.min(1, g.E[i])) * 32767 | 0, 44 + i * 4); d.writeInt16LE(Math.max(-1, Math.min(1, g.D[i])) * 32767 | 0, 46 + i * 4); } fs.mkdirSync(PASTA, { recursive: true }); fs.writeFileSync(path.join(PASTA, nome + '.wav'), d); }

// faixa: onde só cabem as notas de base, sem os harmônicos; notas: o que se espera ouvir, com 5% de folga
const CASOS = [['passeio', 'gol', [300, 700], [420, 507]], ['fusca', 'fusca', [380, 800], [498, 595]], ['moto', 'titan', [380, 1000], [640]], ['caminhao', 'l1620', [140, 330], [185, 233]]];
const p = await abre('&som'); await p.waitForFunction('window.OUVINDO', null, { timeout: 30000 }); await p.evaluate(`import('../js/audio.js').then(a=>a.audio.pronto)`);
const niveis = {};
for (const [nome, modelo, faixa, quer] of CASOS) {
  if (!await entra(p, Object.keys(FROTA).indexOf(modelo))) { confere(false, nome, 'não consegui entrar no ' + modelo); continue; }
  const g = await grava(p); if (PASTA) wav(nome, g);
  const tem = notas(g, ...faixa), cheio = niveis[nome] = forca(g, g.aperta + .3, g.solta), antes = forca(g, 0, g.aperta), depois = forca(g, g.solta + .5, g.solta + .8);
  confere(tem.length === quer.length && quer.every((f, i) => Math.abs(tem[i] / f - 1) < .05), `${nome}: ${quer.length === 1 ? 'uma nota' : 'duas notas'}`, `ouvi ${tem.join(' e ')} Hz`);
  confere(cheio > antes + 25 && forca(g, g.aperta + .15, g.aperta + .25) > cheio - 3, `${nome}: começa com a tecla`, `${antes.toFixed(0)} dB antes, ${cheio.toFixed(1)} dB tocando`);
  confere(forca(g, g.solta - .1, g.solta) > cheio - 2 && depois < cheio - 25, `${nome}: toca até soltar e para`, `${depois.toFixed(0)} dB depois`);
}
confere(niveis.fusca < niveis.passeio && niveis.caminhao > niveis.fusca, 'o Fusca é o mais fraco dos três', JSON.stringify(niveis));
const ajusta = (k, v) => p.evaluate(([k, v]) => import('../js/audio.js').then(a => a.som.ajusta(k, v)), [k, v]);
await ajusta('veic', .5); let g = await grava(p), n = forca(g, g.aperta + .3, g.solta); confere(Math.abs(niveis.caminhao - n - 9.6) < 2, 'metade do volume de Veículos abaixa a buzina', `${n.toFixed(1)} dB`);
await ajusta('veic', 1);
const ia = await p.evaluate(BALEIA, Object.keys(FROTA).indexOf('l1620')); if (!ia) confere(false, 'caminhão do trânsito', 'o motorista não caiu na buzina');
else {
  const perto = await escuta(p, () => p.evaluate('passa(1.1).then(()=>CTX.currentTime)')), tem = notas(perto, 140, 330); await p.evaluate(([x, z]) => { T.e.jogo_vai(T.jogo, x + 45, z, 0, 15); return passa(.5); }, ia);
  const longe = await escuta(p, () => p.evaluate('passa(.5).then(()=>CTX.currentTime)')), a = forca(perto, .3, perto.solta), z = forca(longe, .3, longe.solta);
  confere(tem.length === 2 && Math.abs(tem[0] / 185 - 1) < .05 && Math.abs(tem[1] / 233 - 1) < .05, 'caminhão do trânsito toca a de caminhão', `ouvi ${tem.join(' e ')} Hz`);
  confere(z < a - 6 && z > -80, 'a buzina dos outros some com a distância', `${a.toFixed(1)} dB perto, ${z.toFixed(1)} dB a 45 m`);
}
if (!await entra(p, Object.keys(FROTA).indexOf('gol'))) confere(false, 'mudo', 'não consegui entrar no gol');
await ajusta('mudo', 1); g = await grava(p); n = forca(g, g.aperta + .3, g.solta); confere(n < -90, 'sem som em Opções, a buzina cala', `${n.toFixed(0)} dB`); await p.close();
const q = await abre('&som&mudo'); await q.keyboard.down('KeyH'); await q.evaluate('passa(.5)'); confere(await q.evaluate('CONTEXTOS') === 0, 'com ?mudo a página nem liga o som');
await b.close(); s.close(); process.exit(ruins ? 1 : 0);
