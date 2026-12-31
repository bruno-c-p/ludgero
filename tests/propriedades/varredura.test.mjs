import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, importa, le, paraTodo } from './base.mjs';

const fonte = f => le('blood/jogo/' + f).toString(), NOMES = JSON.parse(/const NOMES: \[str; \d+\] = (\[[^\]]+\])/.exec(fonte('frota.blood'))[1]);
const FICHAS = fonte('frota.blood').split('\n').filter(l => /^\s*Ficha \{/.test(l)).map(l => ({ hx: +/\bhx: ([\d.]+)/.exec(l)[1], hz: +/\bhz: ([\d.]+)/.exec(l)[1], banco: /\bbanco: \[([^\]]+)\]/.exec(l)[1].split(',').map(Number), caminhao: /\bcaminhao: true/.test(l) }));
const CAMINHOES = FICHAS.flatMap((f, i) => f.caminhao ? [i] : []);
const W = 0, D = 3, FREIO = 5, LUGARES = [[60, -85], [-42, -140], [200, -60], [41, -28]];

function abre() {
  const j = abreJogo(); j.e.jogo_estado(j.j, 1); j.passo();
  j.anda = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { j.e.jogo_perdoa(j.j); j.passo(dt); } };
  j.V = (i, k) => j.e.jogo_veiculo(j.j, i, k); j.tecla = (k, desce) => j.e.jogo_tecla(j.j, k, desce); j.entra = () => j.e.jogo_carro(j.j); j.frase = () => j.textos[2] || '';
  j.acha = num => { for (let i = 0; i < j.n(GAME.vehicleCount); i++) if (j.V(i, VEHICLE.id) === num) return i; assert.fail('o veículo sumiu: o caso não prova nada'); };
  j.poe = (tipo, [x, z], yaw = 0) => {
    for (const k of [W, D, FREIO]) j.tecla(k, 0); j.e.jogo_vai(j.j, x, z, yaw, 15); j.passo(.05); j.pronto(); j.anda(5);
    for (let i = 0; !j.e.jogo_surge(j.j, tipo); i++) { assert.ok(i < 300, `o modelo ${NOMES[tipo]} não chegou: o caso não prova nada`); j.anda(1); }
    return j.V(j.n(GAME.vehicleCount) - 1, VEHICLE.id);
  };
  j.ao_lado = (num, lado, frente) => { const i = j.acha(num), x = j.V(i, VEHICLE.x), z = j.V(i, VEHICLE.z), a = j.V(i, VEHICLE.heading), s = Math.sin(a), c = Math.cos(a); j.e.jogo_vai(j.j, x + c * lado + s * frente, z - s * lado + c * frente, a, 15); j.passo(.05); j.pronto(); };
  return j;
}
let cidade; const jogo = () => cidade ||= abre();

let entrou = 0;
test('602a79ed: num caminhão se entra pela porta da cabine, que fica longe do meio dele', () => paraTodo(12, s => ({ tipo: s.um(CAMINHOES), l: s.um(LUGARES).map(v => v + s.inteiro(-25, 25)), yaw: s.entre(-3.1, 3.1) }), ({ tipo, l, yaw }) => {
  const j = jogo(), { hx, banco } = FICHAS[tipo]; assert.ok(CAMINHOES.length >= 20, 'não achou os caminhões na frota: o caso não prova nada');
  const num = j.poe(tipo, l, yaw); j.anda(30); j.ao_lado(num, hx + 1.1, banco[2] + 1.2); j.anda(20); const i = j.acha(num), meio = Math.hypot(j.n(GAME.x) - j.V(i, VEHICLE.x), j.n(GAME.z) - j.V(i, VEHICLE.z));
  if (j.n(GAME.onFoot) !== 1 || Math.abs(j.n(GAME.x) - j.V(i, VEHICLE.x)) + Math.abs(j.n(GAME.z) - j.V(i, VEHICLE.z)) > 8 || meio < 4.1) return;
  for (let k = 0; k < j.n(GAME.vehicleCount); k++) if (k !== i && Math.hypot(j.n(GAME.x) - j.V(k, VEHICLE.x), j.n(GAME.z) - j.V(k, VEHICLE.z)) < 8) return;
  assert.match(j.frase(), /^F: /, `${NOMES[tipo]}: ao pé da cabine, a ${meio.toFixed(1)} m do meio, a tela não oferece entrar ("${j.frase()}")`);
  j.entra(); for (let k = 0; k < 240 && j.n(GAME.onFoot) !== 0; k++) j.anda(1); assert.equal(j.n(GAME.onFoot), 0, `${NOMES[tipo]}: apertou ao pé da cabine e ficou a pé`); assert.equal(j.V(j.acha(num), VEHICLE.driver), 1, 'entrou em outro veículo'); entrou++;
}).then(() => assert.ok(entrou >= 3, `só ${entrou} entradas com a cabine longe do meio: o caso não prova nada`)));

let embarques = 0;
test('d78ba08a: enquanto a pessoa entra no carro a tela não oferece entrar de novo', () => paraTodo(5, s => ({ tipo: s.um([0, 1, 2, 3, 4]), l: s.um(LUGARES), yaw: s.entre(-3.1, 3.1) }), ({ tipo, l, yaw }) => {
  const j = jogo(), num = j.poe(tipo, l, yaw); j.anda(20); j.ao_lado(num, FICHAS[tipo].hx + .9, 0); j.anda(20); if (j.n(GAME.onFoot) !== 1 || !j.frase().startsWith('F: ')) return;
  j.entra(); let a_pe = 0; for (let k = 0; k < 240 && j.n(GAME.onFoot) !== 0; k++) { j.anda(1); if (j.n(GAME.onFoot) !== 0 && ++a_pe > 2) assert.doesNotMatch(j.frase(), /^F: /, `no meio do embarque a tela diz "${j.frase()}"`); }
  if (j.n(GAME.onFoot) === 0 && a_pe > 14) embarques++;
}).then(() => assert.ok(embarques >= 2, `só ${embarques} embarques do começo ao fim: o caso não prova nada`)));

let quietos = 0;
test('9e79a001: carro parado com o freio de mão puxado não desce a rua sozinho', () => paraTodo(14, s => ({ x: s.entre(-600, 600), z: s.entre(-600, 600), yaw: s.entre(-3.1, 3.1) }), ({ x, z, yaw }) => {
  const j = jogo(); if (!j.carro || j.n(GAME.onFoot) !== 0) { const num = j.poe(2, LUGARES[0]); j.ao_lado(num, 1.9, 0); j.entra(); for (let k = 0; k < 240 && j.n(GAME.onFoot) !== 0; k++) j.anda(1); assert.equal(j.n(GAME.onFoot), 0, 'não entrou: o caso não prova nada'); j.carro = num; }
  j.e.jogo_poe(j.j, x, z, yaw); j.tecla(FREIO, 1); j.anda(2); j.pronto(); j.anda(60); const onde = () => [j.n(GAME.x), j.n(GAME.z)], [a, b] = onde(), v = j.n(GAME.speed); j.anda(90); const [c, d] = onde(); j.tecla(FREIO, 0);
  if (v > .3) return; quietos++; assert.ok(Math.hypot(c - a, d - b) < .05, `andou ${Math.hypot(c - a, d - b).toFixed(2)} m em 3 s, parado e com o freio puxado`);
}).then(() => assert.ok(quietos >= 6, `só ${quietos} pararam: o caso não prova nada`)));

let viradas = 0;
test('145df75b: a 15 km/h a moto não deita a mais de 30 graus, com a direção toda', () => paraTodo(4, s => ({ tipo: s.um(['cg160', 'xre', 'biz']), lado: s.um([2, D]), l: s.um([[60, -85], [41, -28], [200, -60]]), yaw: s.entre(-3.1, 3.1) }), ({ tipo, lado, l, yaw }) => {
  const j = jogo(), num = j.poe(NOMES.indexOf(tipo), l, yaw); j.anda(20); j.ao_lado(num, 1, 0); j.entra(); for (let k = 0; k < 240 && j.n(GAME.onFoot) !== 0; k++) j.anda(1); if (j.n(GAME.onFoot) !== 0 || j.V(j.acha(num), VEHICLE.driver) !== 1) return;
  let pico = 0, rapida = 0; for (let k = 0; k < 150 && j.n(GAME.onFoot) === 0; k++) { const v = j.n(GAME.speed); j.tecla(W, +(v < 4.2)); if (v > 3) { j.tecla(lado, 1); const i = j.acha(num); pico = Math.max(pico, Math.abs(j.V(i, VEHICLE.lean))); rapida += v < 5; } j.anda(1); }
  j.tecla(W, 0); j.tecla(lado, 0); if (rapida < 20) return; viradas++; assert.ok(pico > .03, 'não virou: o caso não prova nada'); assert.ok(pico < .52, `deitou ${(pico * 180 / Math.PI).toFixed(0)} graus a uns 15 km/h`);
}).then(() => assert.ok(viradas >= 2, `só ${viradas} viraram nessa rapidez: o caso não prova nada`)));

test('9bf140dc: os veículos parados em volta da praça não nascem um dentro do outro', () => paraTodo(3, s => s.um([[45, -20], [60, 0], [40, -50]]), l => {
  const j = jogo(); j.e.jogo_vai(j.j, l[0], l[1], 0, 15); j.passo(.05); j.pronto(); j.anda(60);
  const P = []; for (let i = 0; i < j.n(GAME.vehicleCount); i++) if (j.V(i, VEHICLE.driver) === 0 && Math.hypot(j.V(i, VEHICLE.x) - 55, j.V(i, VEHICLE.z) + 20) < 60) P.push({ x: j.V(i, VEHICLE.x), z: j.V(i, VEHICLE.z), a: j.V(i, VEHICLE.heading), f: FICHAS[j.V(i, VEHICLE.model)], nome: NOMES[j.V(i, VEHICLE.model)] });
  assert.ok(P.length >= 12, `só ${P.length} parados em volta da praça: o caso não prova nada`);
  const solto = (p, q) => [p, q].some(r => [r.a, r.a + Math.PI / 2].some(e => { const x = Math.sin(e), z = Math.cos(e), meio = v => v.f.hz * Math.abs(Math.sin(v.a) * x + Math.cos(v.a) * z) + v.f.hx * Math.abs(Math.cos(v.a) * x - Math.sin(v.a) * z); return Math.abs((p.x - q.x) * x + (p.z - q.z) * z) > meio(p) + meio(q) - .05; }));
  for (let i = 0; i < P.length; i++) for (let k = i + 1; k < P.length; k++) assert.ok(solto(P[i], P[k]), `${P[i].nome} e ${P[k].nome} estão um dentro do outro em ${P[i].x.toFixed(1)}, ${P[i].z.toFixed(1)}`);
}));

let na_sala; const amigo = () => na_sala ||= abre();
const pessoa = (j, x, z, pose, carro = 0) => [x, j.e.jogo_altura(j.j, x, z), z, 0, pose, 0, 0, 0, carro, 0], veiculo = (j, tipo, x, z, giro, dono, dano = 0) => ['a-1', tipo, 0x3b7f9e, 1, 0, x, j.e.jogo_altura(j.j, x, z), z, giro, 0, 0, 0, 0, 0, 0, 0, dano, 0, 0, 0, 0, dono];
function chega(j, p, c) { j.recado(JSON.stringify({ t: 'ola', i: 1, g: [{ i: 2, n: 'Bia', a: 3, p }], c: c ? [c] : [], vs: [], h: 15, ha: 0, ch: 0 })); }
const bia = (j, p, c) => j.recado(JSON.stringify({ t: 'e', i: 2, ms: j.ms = (j.ms || 0) + 100, p, c: c ? [c] : [] }));

let filas = 0;
test('ddc55755: numa fila de motos encostadas, a do amigo ganha da vizinha que está um pouco mais perto', () => paraTodo(5, s => ({ mais: s.entre(.2, 1.1), lado: s.um([-1, 1]), l: s.um(LUGARES), yaw: s.entre(-3.1, 3.1) }), ({ mais, lado, l, yaw }) => {
  const j = amigo(); j.e.jogo_vai(j.j, l[0], l[1], yaw, 15); j.passo(.05); j.pronto(); chega(j, pessoa(j, l[0], l[1], 'idle')); j.anda(10);
  const num = j.poe(NOMES.indexOf('cg160'), l, yaw); j.anda(30); const i = j.acha(num), x = j.V(i, VEHICLE.x), z = j.V(i, VEHICLE.z), a = j.V(i, VEHICLE.heading);
  const dx = Math.cos(a) * lado, dz = -Math.sin(a) * lado, bx = x + dx * 2, bz = z + dz * 2, meu = 1 - mais / 2;
  j.e.jogo_vai(j.j, x + dx * meu, z + dz * meu, yaw, 15); j.passo(.05); j.pronto();
  for (let k = 0; k < 30; k++) { bia(j, pessoa(j, bx, bz, 'sit', 'a-1'), veiculo(j, 'cg160', bx, bz, a, 2).slice(0, 21)); j.anda(1); }
  let dele = -1, livre = -1; for (let k = 0; k < j.n(GAME.vehicleCount); k++) if (j.V(k, VEHICLE.driver) === 5) dele = k; else if (j.V(k, VEHICLE.id) === num) livre = k; if (dele < 0 || livre < 0) return;
  const d = k => Math.hypot(j.V(k, VEHICLE.x) - j.n(GAME.x), j.V(k, VEHICLE.z) - j.n(GAME.z)); if (j.n(GAME.onFoot) !== 1 || d(livre) >= d(dele) || d(dele) - d(livre) > 1.4 || d(dele) > 3.8) return; filas++;
  assert.match(j.frase(), /pegar carona/, `a do amigo está a ${d(dele).toFixed(1)} m e a vazia a ${d(livre).toFixed(1)} m, e a tela diz "${j.frase()}"`);
}).then(() => assert.ok(filas >= 2, `só ${filas} filas montadas: o caso não prova nada`)));

let desceu = 0;
test('a3aeecfd: de carona num veículo que pifa, a pessoa desce', () => paraTodo(3, s => ({ tipo: s.um(['fusca', 'gol', 'opala']), l: s.um(LUGARES) }), ({ tipo, l }) => {
  const j = amigo(), [x, z] = l; j.e.jogo_vai(j.j, x + 2, z, 0, 15); j.passo(.05); j.pronto(); const roda = (dano, n) => { for (let k = 0; k < n; k++) { bia(j, pessoa(j, x, z, 'sit', 'a-1'), veiculo(j, tipo, x, z, 0, 2, dano).slice(0, 21)); j.anda(1); } };
  chega(j, pessoa(j, x, z, 'sit', 'a-1'), veiculo(j, tipo, x, z, 0, 2)); roda(0, 60); if (!/pegar carona/.test(j.frase())) return; j.entra(); roda(0, 150); if (j.n(GAME.onFoot) !== 0) return;
  roda(.99, 90); desceu++; assert.equal(j.n(GAME.onFoot), 1, 'o veículo pifou e a pessoa continua sentada nele');
}).then(() => assert.ok(desceu >= 1, `nenhuma carona chegou a pifar: o caso não prova nada`)));

let explosoes = 0;
test('a3aeecfd: a explosão do meu carro não fere o amigo que está a pé ao lado, que quem cuida dele é a tela dele', () => paraTodo(3, s => ({ d: s.entre(1.8, 3.5), l: s.um(LUGARES) }), ({ d, l }) => {
  const j = abre(), num = j.poe(2, l); j.ao_lado(num, 1.9, 0); j.entra(); for (let k = 0; k < 240 && j.n(GAME.onFoot) !== 0; k++) j.anda(1); if (j.n(GAME.onFoot) !== 0) return;
  const bx = j.n(GAME.x) - d, bz = j.n(GAME.z), p = pessoa(j, bx, bz, 'idle'); chega(j, p); for (let k = 0; k < 30; k++) { bia(j, p); j.anda(1); }
  j.sai.length = 0; j.e.jogo_estraga(j.j, 1); let saiu = 0; for (let k = 1; k < 600 && !(saiu && k > saiu + 20); k++) { bia(j, p); j.anda(1); if (!saiu && j.n(GAME.onFoot) !== 0) saiu = k; }
  if (!saiu) return; explosoes++; assert.ok(j.sai.some(m => m.includes('"t":"b"') || m.includes('"t":"e"')), 'nada saiu para a sala: o caso não prova nada');
  const ferida = j.sai.find(m => /"t":"h"/.test(m)); assert.ok(!ferida, `o amigo, a ${d.toFixed(1)} m, levou o estrago daqui: ${ferida?.slice(0, 160)}`);
}).then(() => assert.ok(explosoes >= 1, 'nenhum carro explodiu com o amigo ao lado: o caso não prova nada')));

function programas(celular, hora) {
  const Era = WebAssembly.Instance, l = [];
  WebAssembly.Instance = function (m, imp) {
    let e; const env = { ...imp.env }, texto = (p, n) => Buffer.from(new Uint8Array(e.memory.buffer, p >>> 0, n >>> 0)).toString();
    for (const k of ['gl_programa', 'gl_pede_programa']) env[k] = (a, b, c, d) => { l.push([texto(a, b), texto(c, d)]); return imp.env[k](a, b, c, d); };
    const era = new Era(m, { env }); e = era.exports; return era;
  };
  try { const j = abreJogo({ celular }); j.e.jogo_estado(j.j, 1); j.e.jogo_vai(j.j, 41, -28, 0, hora); for (let i = 0; i < 240; i++) j.passo(.05); return l; } finally { WebAssembly.Instance = Era; }
}
function resolve(f) {
  const tem = new Set(), pilha = [], sai = [];
  for (const l of f.split('\n')) {
    const m = /^\s*#\s*(ifdef|ifndef|else|endif|define|undef|if|elif)\b\s*(\w*)/.exec(l), vale = pilha.every(Boolean);
    if (!m) { if (vale) sai.push(l); continue; }
    if (m[1] === 'ifdef' || m[1] === 'ifndef') pilha.push(tem.has(m[2]) === (m[1] === 'ifdef')); else if (m[1] === 'if') pilha.push(true); else if (m[1] === 'else') pilha.push(!pilha.pop()); else if (m[1] === 'endif') pilha.pop(); else if (vale && m[1] === 'define') tem.add(m[2]); else if (vale && m[1] === 'undef') tem.delete(m[2]);
  }
  return sai.join('\n').replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
}
function uniformes(f, vertice) {
  const g = resolve(f), padrao = { float: vertice ? 'highp' : '', int: vertice ? 'highp' : 'mediump', sampler2D: 'lowp', samplerCube: 'lowp' }, o = new Map();
  for (const [, p, t] of g.matchAll(/\bprecision\s+(lowp|mediump|highp)\s+(\w+)\s*;/g)) padrao[t] = p;
  for (const [, p, tipo, nomes] of g.matchAll(/\buniform\s+(?:(lowp|mediump|highp)\s+)?(\w+)\s+([^;{]+);/g)) for (const nome of nomes.split(',')) o.set(nome.trim().replace(/\[.*/, ''), p || padrao[/^[iu]?vec|^mat|^vec/.test(tipo) ? (/^[iu]/.test(tipo) ? 'int' : 'float') : tipo === 'uint' ? 'int' : tipo] || '');
  return o;
}
test('990f87d3: uniforme lido nos vértices e nos pontos é declarado com a mesma precisão, senão há placa que recusa o programa', () => paraTodo(2, s => ({ celular: +s.sim(), hora: s.um([13, 23]) }), ({ celular, hora }) => {
  const P = programas(celular, hora); let dois = 0; assert.ok(P.length > 20, `só ${P.length} programas: o caso não prova nada`);
  for (const [vs, fs] of P) { const v = uniformes(vs, true), f = uniformes(fs, false); for (const [nome, p] of v) if (f.has(nome)) { dois++; assert.equal(f.get(nome), p, `${nome}: ${p || 'sem dizer'} nos vértices e ${f.get(nome) || 'sem dizer'} nos pontos, em: ${resolve(fs).slice(0, 120)}`); } }
  assert.ok(dois > 20, 'nenhum uniforme é lido dos dois lados: o caso não prova nada');
}));

test('3a79c189: página de antes de mudarem os números dos veículos e das ruas não entra na sala de hoje', () => paraTodo(20, s => s.inteiro(1, 6), async v => {
  const { entra } = await abreSala(), hoje = +/const PROTO = (\d+)/.exec(le('game/js/proto.js') ?? le('game/blood/sala.js'))[1], a = entra('A', { v: hoje }), b = entra('B', { v });
  assert.equal(a.msgs[0].t, 'ola', 'a página de hoje não entra: o caso não prova nada'); assert.deepEqual(b.msgs, [{ t: 'nao', por: 'versao' }], `a página do protocolo ${v} entrou, e ela lê os números de outro jeito`);
}));

const elemento = () => { const marcas = new Set(); return { marcas, style: { setProperty() { } }, dataset: {}, children: [], textContent: '', classList: { toggle: (n, on = !marcas.has(n)) => { on ? marcas.add(n) : marcas.delete(n); }, add: n => marcas.add(n), remove: n => marcas.delete(n), contains: n => marcas.has(n) }, append() { }, querySelector: () => elemento(), addEventListener() { }, setAttribute() { }, getContext: () => null }; };
const poe = (nome, v) => Object.defineProperty(globalThis, nome, { value: v, configurable: true, writable: true });

test('642acac5: a dica do grau fala no botão a quem joga no dedo, e em Shift a quem joga no teclado', async () => {
  const por = {}, $ = i => por[i] ??= elemento(), raiz = elemento(); poe('location', new URL('http://localhost/blood/')); poe('matchMedia', () => ({ matches: false })); poe('document', { getElementById: $, createElement: () => elemento(), documentElement: raiz, body: elemento(), addEventListener() { } }); poe('window', globalThis);
  const era = { s: globalThis.setInterval, f: globalThis.fetch }; poe('setInterval', () => 0); poe('fetch', () => new Promise(() => { }));
  let ligaPainel; try { ({ ligaPainel } = await importa('game/blood/painel.js')); } finally { poe('setInterval', era.s); poe('fetch', era.f); }
  await paraTodo(20, s => ({ dedo: s.sim(), moto: s.um(['CG 160', 'XRE 300', 'Biz 125']) }), ({ dedo, moto }) => {
    raiz.classList.toggle('toque', dedo); const era = globalThis.setTimeout; globalThis.setTimeout = () => 0;
    try { ligaPainel({ nomes: () => 'a', avisa() { }, balcao: {}, guardaForma() { } }).diz(7, `${moto}|1`); } finally { globalThis.setTimeout = era; }
    const t = $('toast').textContent; assert.match(t, /grau/, 'não saiu a dica: o caso não prova nada');
    if (dedo) assert.doesNotMatch(t, /Shift/, `no celular, que não tem teclado, a dica diz "${t}"`); else assert.match(t, /Shift/);
  });
});

test('2f1a8037: se a página fechou no meio do benchmark, o gráfico escolhido fica como estava', async () => {
  const guarda = {}; poe('localStorage', guarda); poe('location', new URL('http://localhost/blood/'));
  const { checkPreviousRun } = await importa('game/blood/diario.js');
  await paraTodo(100, s => ({ q: s.inteiro(1, 2), esc: s.um([.5, .75, 1]), vezes: 1, meio: s.sim(), medidas: s.inteiro(1, 9) }), async ({ q, esc, vezes, meio, medidas }) => {
    guarda.ludgero_blood_diario = JSON.stringify({ saiu: 0, vezes, etapa: 'jogando', seg: 40 }); guarda.gtasl_opt = JSON.stringify({ q, esc }); guarda.gtasl_blood_partes = JSON.stringify({ T: Array(medidas).fill([1]), fim: !meio });
    await checkPreviousRun('v'); const o = JSON.parse(guarda.gtasl_opt);
    if (meio) assert.deepEqual(o, { q, esc }, `quem pesou foi o teste, e o gráfico ficou ${JSON.stringify(o)}`); else assert.equal(o.q, 0, 'queda fora do benchmark não baixou o gráfico: o caso não prova nada');
  });
});

function celular(a) {
  const ouve = {}, espera = [], estilo = {}, raiz = { classList: elemento().classList, style: { setProperty: (k, v) => { estilo[k] = v; } } }, w = {};
  const escuta = (n, f) => { (ouve[n] ||= []).push(f); };
  new Function('window', 'document', 'matchMedia', 'location', 'navigator', 'screen', 'addEventListener', 'visualViewport', 'setTimeout', 'clearTimeout', 'innerWidth', 'innerHeight', 'TELA', `with (new Proxy({}, { has: (_, k) => k === 'innerWidth' || k === 'innerHeight' || k === 'TELA', get: (_, k) => k === 'TELA' ? window.TELA : k === 'innerWidth' ? document.a.w : k === 'innerHeight' ? document.a.h : undefined })) {\n${le('game/blood/tela.js')}\n}`)(
    w, { documentElement: raiz, a, addEventListener: escuta, fullscreenElement: null }, () => ({ matches: true }), new URL('http://localhost/blood/'), { userAgent: 'iPhone', standalone: a.app }, { get width() { return a.tela[0]; }, get height() { return a.tela[1]; } }, escuta, null, f => (espera.push(f), espera.length), () => { });
  return { TELA: w.TELA, avisa: n => { for (const f of ouve[n] || []) f({}); }, passa: () => { for (const f of espera.splice(0)) f(); } };
}
const APARELHOS = [[375, 667], [390, 844], [393, 852], [430, 932]];
test('6c65ec79: aberto pela Tela de Início, o jogo ocupa o aparelho inteiro, sem a faixa da barra de cima', () => paraTodo(100, s => ({ t: s.um(APARELHOS), barra: s.inteiro(20, 62), pe: s.sim() }), ({ t, barra, pe }) => {
  const [a, b] = t, c = celular({ app: true, tela: t, w: pe ? a : b, h: (pe ? b : a) - barra });
  assert.deepEqual([c.TELA.w, c.TELA.h], [b, a], `num aparelho de ${a}×${b} o jogo tem ${c.TELA.w}×${c.TELA.h}`);
}));
test('6c65ec79: o giro avisado antes de o aparelho ter as medidas novas acaba com as medidas certas', () => paraTodo(100, s => ({ t: s.um(APARELHOS), barra: s.inteiro(20, 90), recorte: s.inteiro(0, 90), aviso: s.um(['resize', 'orientationchange']) }), ({ t: [a, b], barra, recorte, aviso }) => {
  const eu = { app: false, tela: [a, b], w: a, h: b - barra }, c = celular(eu); c.avisa(aviso); eu.w = b - recorte; eu.h = a - barra; c.passa();
  assert.deepEqual([c.TELA.w, c.TELA.h], [b - recorte, a - barra], `girou e o jogo ficou com ${c.TELA.w}×${c.TELA.h} numa janela de ${eu.w}×${eu.h}`);
}));

test('14cc8295: na moto, o direcional todo para a frente acelera sem puxar o grau', () => {
  const linha = /^let fundo = false; const anda = .*$/m.exec(le('game/blood/ponte.js'))?.[0]; assert.ok(linha, 'o direcional mudou de lugar na ponte: o caso não prova nada');
  return paraTodo(100, s => s.lista(1, 12, s => ({ x: s.sim(.6) ? s.entre(-.3, .3) : s.entre(-1, 1), z: s.sim(.6) ? s.entre(.92, 1) : s.entre(-1, 1) })), passos => {
    const manda = [], correr = new Set(), moto = { body: { dataset: { m45: 'moto' } } };
    const anda = new Function('document', 'tecla', 'fila', 'e', 'jogo', linha + '\nreturn anda;')(moto, (k, v) => v ? correr.add(k) : correr.delete(k), { push: f => f() }, { jogo_anda: (_, x, z) => manda.push([x, z]) }, 1);
    for (const { x, z } of passos) { const l = Math.max(1, Math.hypot(x, z)); anda(x / l, z / l); const [mx, mz] = manda.at(-1);
      assert.ok(Math.hypot(mx, mz) <= .901, `o dedo manda ${Math.hypot(mx, mz).toFixed(2)} para o jogo, que na borda conta como correr e empina`); assert.ok(!correr.has('ShiftLeft') && !correr.has('ShiftRight'), 'o direcional apertou o Shift'); if (z / l > .9) assert.ok(correr.has('Dedo'), 'todo para a frente, a moto não acelera'); }
  });
});

test('de carona, o para-brisa que cai numa batida menor não joga ninguém, e a batida que joga quem dirige joga também a carona', () => {
  const j = amigo(), [x, z] = LUGARES[0], PARABRISA = 1 << 29 | 7 << 3; j.e.jogo_vai(j.j, x + 2, z, 0, 15); j.passo(.05); j.pronto();
  const roda = (lata, dirige, n) => { for (let k = 0; k < n; k++) { const v = veiculo(j, 'fusca', x, z, 0, 2).slice(0, 21); v[3] = dirige; v.push(0, 0, 0, lata); bia(j, pessoa(j, x, z, dirige ? 'sit' : 'idle', dirige ? 'a-1' : 0), v); j.anda(1); } };
  const senta = () => { chega(j, pessoa(j, x, z, 'sit', 'a-1'), veiculo(j, 'fusca', x, z, 0, 2)); roda(0, 1, 60); assert.match(j.frase(), /pegar carona/, 'não ofereceu carona: o caso não prova nada'); j.entra(); roda(0, 1, 150); assert.equal(j.n(GAME.onFoot), 0, 'não sentou de carona: o caso não prova nada'); };
  senta(); roda(PARABRISA, 1, 30); assert.equal(j.n(GAME.onFoot), 0, 'a carona voou com quem dirige ainda sentado');
  roda(0, 1, 10); roda(PARABRISA, 0, 3); assert.equal(j.n(GAME.onFoot), 1, 'quem dirigia voou e a carona ficou'); assert.ok(j.n(GAME.fallen) > 0 && j.n(GAME.health) < 100, 'a carona desceu em pé e ilesa, em vez de voar');
});
