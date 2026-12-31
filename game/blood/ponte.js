import { GAME, VEHICLE, PERSON } from '../js/readouts.js';
import { liga as ligaSom } from './som.js?v=';
import { ligaMapa } from './mapa.js?v=';
import { ligaPainel } from './painel.js?v=';
import { startCharacter } from './character.js?v=';
import { currentBody } from './body.js?v=';
import { ligaComando, guarda } from './comando.js?v=';
import { openEconomy, STARTING_CASH } from './economy.js?v=';
import { openGarage } from './garage.js?v=';
import { coleta, ligaColeta, maySend } from './coleta.js?v=';
import { leOpcoes, gravaOpcoes, ladoDaSombra, bordasAceitas, ritmoDaTela, ligaAjustes } from './ajustes.js?v=';
import { ligaSala } from './sala.js?v=';
import { abre as abreApertado } from '../js/aperto.js';
import { pergunta } from '../js/dialogo.js';
import { recoveredCrash as queda, startJournal, gpuLost, checkPreviousRun, trackGpuMemory } from './diario.js?v=';
import { createPace } from './pace.js?v=';
import { createGpuTimer } from './gpu_time.js?v=';
import { TOUCH, LIGHT, SMALL, ULTRA } from './drawing.js?v=';
import { adaptResolution, COMPUTER_STEPS, PHONE_STEPS, WEAK_STEPS, rateOf60, firstStep, profileKey } from './resolution.js?v=';
import { nomeDaPlaca, formatoDaCena, placaFraca, pinta } from './aparelho.js?v=';
import { extractTables, uploadTables } from './tabelas.js?v=';
import { programQueue, LATER, SCENE } from './programs.js?v=';
import { cacheGlState as poupa } from './poupa.js?v=';
import { finish, stage } from './loading.js?v=';
import { abriu, busca, chegaram, existe, programa, received, VERSAO } from './rede.js?v=';
import { openRecovery } from './recovery.js?v=';
import { waitNotice } from './waiting.js?v=';
import { compressorDe, semCompressao, warmCompressor } from './aperta.js?v=';
window.VIVA = 1; const nasceu = performance.now(), visit = window.VISIT; visit?.mark('pagina'); try { delete sessionStorage.ludgero_volta; } catch { }
let tela = document.getElementById('tela'); const /** @type {{ has(name: string): boolean, get(name: string): any }} */ qs = new URLSearchParams(location.search), ditos = [];
let morreu = 0, parou = false;
const $ = i => document.getElementById(i), falha_ = t => { finish(); $('menu').className = ''; $('loading').style.display = ''; $('load').textContent = t; $('bar').style.display = 'none'; };
let lojas = []; const waits = waitNotice($('wait')), megabytes = () => `${(received() / 1e6).toFixed(1).replace('.', ',')} MB`;
const diga = (i, s) => {
  if (ditos[i] === s || (parou || morreu) && i === 0) return; ditos[i] = s; if (i === 0) marca(); if (i === 4) return void ($('fps').textContent = s); if (i === 13) return void (lojas = s.split('\n').filter(Boolean).map(l => { const [x, z, ramo, nome] = l.split('\t'); return { x: +x, z: +z, ramo: +ramo, nome }; })); if (i !== 0) return painel?.diz(i, s);
  if (window.READY) return waits(s);
  const m = /(\d+)%/.exec(s); if (m) stage('city', +m[1] / 100, megabytes()); else if (s === 'Montando as ruas') stage('streets'); else if (/^Chegando/.test(s)) stage('game', null, 'chegando a versão nova'); else if (s) falha_(s);
};
const SAIU = document.querySelector('script[src^="ponte.js"]')?.src.split('v=')[1] || '', DEDO = TOUCH;
const cedo = [], tel = Object.fromEntries(['erro', 'parou', 'perdeu'].map(n => [n, (...a) => { if (cedo.length < 20 && coleta()) cedo.push([n, a]); }]));
for (const n of ['error', 'unhandledrejection']) addEventListener(n, v => tel.erro(v));
const situacao = () => ({ etapa: window.READY ? { play: 'jogando', pause: 'pausa' }[comando.estado()] || 'menu' : e ? 'montando' : 'baixando', fase, aparelho: ANDROID ? 'android' : DEDO ? 'toque' : 'computador', q: Q, fps: rendeu.quadros / rendeu.seg, baixo: rendeu.baixo, wasm: e?.memory.buffer.byteLength / 1048576, placa: placar ? placar.totals.meshes + placar.totals.textures + placar.totals.targets : undefined, pico: placar?.totals.peak });
 if (DEDO) await checkPreviousRun(SAIU);
const GL_ATTRIBUTES = { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' };
const remote = qs.get('render') === 'worker' ? await (await import('./glremote.js?v=')).openRemote(tela, GL_ATTRIBUTES) : null; if (remote) tela = remote.tela;
const gl = remote?.gl || tela.getContext('webgl2', GL_ATTRIBUTES);
let coletor = null; ligaColeta(() => coletor ||= Promise.all([import('./telemetria.js?v='), import('./ambiente.js?v=')]).then(([m, a]) => { const renderer = gl ? nomeDaPlaca(gl) : '', around = a.detectEnvironment(renderer); Object.assign(tel, m.startTelemetry({ version: SAIU, readState: situacao, pode: coleta, maySend, environment: around })); visit?.gpu(around.gpu, a.gpuModel(renderer)); for (const [n, a] of cedo) tel[n](...a); }).catch(() => {}));
if (!gl) { falha_(DEDO ? 'Este navegador não liberou a placa de vídeo (WebGL 2). Atualiza o Chrome na loja de aplicativos e abre o jogo por ele, fora do WhatsApp ou do Instagram.' : 'Teu navegador não liberou WebGL 2. Tenta no Chrome ou no Edge com aceleração de hardware ligada.'); throw new Error('sem WebGL2'); }
gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear'); const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), anisoMax = aniso ? gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1;
const PLACA = nomeDaPlaca(gl), ANDROID = /Android/i.test(navigator.userAgent) || /Mali|Adreno|PowerVR|Xclipse/i.test(PLACA), recusados = gl.refused || [];
// Placa desligada pelo sistema: o Android faz isso quando falta memória ou quando a página fica atrás de outro aplicativo. Tudo o que estava nela se foi, então a página abre de novo:
// com a tela apagada, só quando voltar; na frente de quem joga, no gráfico leve (diario.js), e na segunda vez seguida mostra onde estava e espera um toque
let perdida = false;
const recovery = openRecovery(() => sessionStorage, /** @type {PerformanceNavigationTiming | undefined} */ (performance.getEntriesByType('navigation')[0])?.type === 'reload'); let lastPlace = null, nextSample = 0, roomToRejoin = recovery.room;
const perdeuPlaca = () => {
  if (perdida) return; perdida = true; morreu = 1; const atras = document.hidden; gpuLost(atras); tel.perdeu(atras); visit?.lost(atras);
  const reloads = recovery.fail(window.READY ? { place: lastPlace, room: sala ? sala.suspend() : roomToRejoin } : undefined);
  falha_(reloads ? 'A placa de vídeo do aparelho parou. Abrindo de novo…' : 'A placa de vídeo parou de novo. Fecha outras abas e programas pesados antes de tentar.');
  if (!reloads) { document.exitPointerLock?.(); const b = Object.assign(document.createElement('button'), { id: 'retry', className: 'botao', textContent: 'Tentar de novo', onclick: () => location.reload() }); b.style.marginTop = '1.4em'; $('load').after(b); b.focus(); return; }
  const volta = () => { if (document.hidden) return; removeEventListener('visibilitychange', volta, true); setTimeout(() => location.reload(), 1500); }; addEventListener('visibilitychange', volta, true); volta();
};
tela.addEventListener('webglcontextlost', v => { v.preventDefault(); perdeuPlaca(); });
const CENA = ANDROID ? formatoDaCena(gl) : { cor: gl.R11F_G11F_B10F, amostras: 2 }, corDe = f => f === gl.R11F_G11F_B10F ? CENA?.cor : f;
if (!CENA && !gl.isContextLost()) { falha_('A placa de vídeo deste aparelho não pinta as cores do jogo. Manda um print desta tela: ' + PLACA); throw new Error('sem cor'); }
const opt = leOpcoes(), /** @type {(number | undefined)[]} */ ACEITA = CENA ? bordasAceitas(gl, CENA.cor) : []; if (!ACEITA.includes(opt.bordas) || CENA && opt.bordas && !(gl.paints ? gl.paints[opt.bordas] : pinta(gl, CENA.cor, opt.bordas))) opt.bordas = undefined;
const PRESA = parseInt(qs.get('bordas')) >= 0, BORDAS = PRESA ? parseInt(qs.get('bordas')) : opt.bordas ?? CENA?.amostras;
const FRACO = qs.has('fraco') ? qs.get('fraco') !== '0' : LIGHT || ULTRA || ANDROID && placaFraca(PLACA);
const WEAK_PHONE = DEDO && FRACO, release = a => { if (WEAK_PHONE) (a.buffer || a).transfer?.(0); };
window.PLACA = () => `${PLACA}${ULTRA ? ' · ultra leve' : FRACO ? ' · luz curta' : ''} · cor ${CENA?.cor === gl.R11F_G11F_B10F ? 'R11F' : 'RGBA16F'} ${BORDAS}x · compressão ${comprime()} · ${recusados.length ? recusados.length + ' desenhos recusados: ' + recusados[0] : 'nenhum desenho recusado'}${remote ? remote.gl ? ' · desenho em um worker' : ' · worker recusado: ' + remote.reason : ''}`;
// Valor "flat" sai do primeiro vértice do triângulo. O padrão do WebGL é o último, e aí o Safari copia os índices a cada pedaço desenhado: foi o que fechava a página no jogo normal. ?pv=0 deixa no padrão, para comparar
{ const pv = qs.get('pv') !== '0' && gl.getExtension('WEBGL_provoking_vertex'); if (pv) pv.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL); }
const atributo = poupa(gl, !(qs.get('sem') || '').split(',').includes('poupa'));
const counter = DEDO ? trackGpuMemory(gl) : null, placar = counter && { totals: counter.totals, para: () => { if (custo_) counter.stop(); } }; let quadros = 0, fase = -1;
const marca = placar ? startJournal(SAIU, () => ({ etapa: window.READY ? comando?.estado() === 'play' ? 'jogando' : 'no menu, cidade pronta' : ditos[0] || (e ? 'cidade montada, preparando os desenhos' : 'baixando o programa'), fase, faltam, quadros, malhas: Math.round(placar.totals.meshes), fotos: Math.round(placar.totals.textures), alvos: Math.round(placar.totals.targets), pico: Math.round(placar.totals.peak), wasm: e ? Math.round(e.memory.buffer.byteLength / 1048576) : 0, tela: `${TELA.w}×${TELA.h}, desenha ${tela.width}×${tela.height}`, comprime: comprime(), placa: PLACA })) : () => {};
// The GPU went away during the color test: perdeuPlaca() reopens the page, so startup waits here for the page to go away
if (!CENA) throw await new Promise(() => { });
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
// Firefox has no KHR_parallel_shader_compile, and asking about a program stops the page until the GPU has built every one in the queue: on Windows that was 30 seconds still at 92%. There, a fence placed after each program answers without stopping anything.
const paralelo = gl.getExtension('KHR_parallel_shader_compile'), fences = new WeakMap(), fence = p => { if (paralelo) return; fences.set(p, gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); };
const built = p => { if (paralelo) return gl.getProgramParameter(p, paralelo.COMPLETION_STATUS_KHR); const s = fences.get(p); if (s && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) return false; if (s) { fences.delete(p); gl.deleteSync(s); } return true; };
// A GPU that never reports a program ready must not hold the opening forever: after GIVE_UP ms on a single program the page stops waiting for all of them, and the game asks for each one as it needs it
const GIVE_UP = 20000; let gaveUp = false;
const ready = async p => { for (const end = performance.now() + GIVE_UP; !gaveUp && !built(p) && !gl.isContextLost(); await new Promise(ok => setTimeout(ok, 4))) if (performance.now() > end) { gaveUp = true; console.warn('the GPU did not report a program ready in time'); } return !gaveUp; };
if (!qs.has('solta') && !gl.compressor) await warmCompressor(gl, p => { fence(p); return ready(p); });
const compressor = qs.has('solta') ? null : compressorDe(gl, gl.compressor), comprime = () => compressor ? compressor.tipo + (compressor.motivo && ` (${compressor.motivo})`) : 'não' + (semCompressao && ` (${semCompressao})`);
/** @type {EngineExports} */
let e;
/** The game inside the engine: the first argument of its calls. @type {bigint} */
let jogo;
let som = null, sala = null, mapa = null, painel = null, comando = null, audio = null, marcas_ = []; const /** @type {any[]} */ O = [null], livre = [], texto = new TextDecoder();
const poe = o => { const i = livre.pop() ?? O.length; O[i] = o; return i; }, tira = i => { const o = O[i]; if (i) { O[i] = null; livre.push(i); } return o; };
const u8 = (p, n) => new Uint8Array(e.memory.buffer, p >>> 0, n >>> 0), u32 = (p, n) => new Uint32Array(e.memory.buffer, p >>> 0, n >>> 0), f32 = (p, n) => new Float32Array(e.memory.buffer, p >>> 0, n >>> 0), str = (p, n) => texto.decode(u8(p, n));
const fila = []; let tarefas = 0;
/** @type {{ quando: Record<string, number>, soma: Record<string, number>, fotos?: number, pontos?: number, rede?: () => number } | null} */
const T = new URLSearchParams(location.search).has('tempos') ? { quando: { pagina: nasceu }, soma: {} } : null; if (T) performance.setResourceTimingBufferSize?.(3000);
const nota = n => { visit?.mark(n); if (T) T.quando[n] ??= performance.now(); }, gasta = (n, f) => { if (!T || window.READY) return f(); const t = performance.now(); try { return f(); } finally { T.soma[n] = (T.soma[n] || 0) + performance.now() - t; } };
const esperam = [], PEDACO = 1 << 18, naAbertura = id => id < 21; let vindo = 0, baixados = 0;
let chamado = false; const campainha = new MessageChannel(), acorda = () => { if (chamado || window.READY) return; chamado = true; campainha.port2.postMessage(0); };
campainha.port1.onmessage = () => { chamado = false; if (!jogo || !painel || window.READY || window.PARADO || morreu || e.jogo_numero(jogo, GAME.loaded) === 1) return; if (cheia()) { if (T) T.soma.placa = (T.soma.placa || 0) + 4; return void setTimeout(acorda, 4); } const t = performance.now(); quadro(.0005); cerca(); if (performance.now() - t > 8) acorda(); };
// quanto de malha cada passo da abertura manda para a placa, e quanto dela a placa ainda não terminou de receber: com vários passos cheios na fila, o Safari guardava uns 140 MB a mais por um instante
const LEVA = (+qs.get('leva') || 8) * 1e6; let subindo = 0; const conta_ = d => { subindo += d.byteLength; return d; }, pesa = () => cercas.reduce((a, s) => a + (s?.pesa || 0), 0);
const cerca = () => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (s) s.pesa = subindo; subindo = 0; cercas.push(s); gl.flush(); };
const poeNaFila = f => { fila.push(f); acorda(); };
const entrega = (id, b) => { if (naAbertura(id) && ++baixados === 19) nota('mundo'); esperam.push([id, b]); acorda(); };
const acolhe = () => { e.jogo_baixou(jogo, baixados); for (let i = 0; i < esperam.length && vindo < 4;) { const [id, b] = esperam[i]; if (!e.jogo_aceita(jogo, id)) { i++; continue; } esperam.splice(i, 1); vindo++; Promise.resolve(typeof b === 'function' ? b() : b).then(b => b instanceof Blob ? b.arrayBuffer() : b).then(a => poeNaFila(() => { vindo--; const d = new Uint8Array(a), n = d.length, p = e.blood_alloc(PEDACO, 16) >>> 0; for (let k = 0; !k || k < n; k += PEDACO) { const m = Math.min(PEDACO, n - k); u8(p, m).set(d.subarray(k, k + m)); e.jogo_chegou(jogo, id, n, p, m); } e.blood_free(p, PEDACO); release(a); })).catch(x => { vindo--; falha(id)(x); }); } };
const desaperta = async b => { const u = URL.createObjectURL(b); try { return await abreApertado(u); } finally { URL.revokeObjectURL(u); } };
// Vários gzip seguidos também vão como estão: o tamanho no fim do arquivo não bate com o que abriu
const infla = async b => { try { const c = new Uint8Array(await b.slice(0, 2).arrayBuffer()); if (c[0] !== 31 || c[1] !== 139) return b; const r = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob(); return new DataView(await b.slice(-4).arrayBuffer()).getUint32(0, true) === r.size ? r : b; } catch { return b; } };
const solta = async (b, aqui) => await fora('dado', b) || aqui(b);
const recorte = u => existe(u) ? busca(u).catch(() => null) : null;
const comRecorte = (b, c) => new Blob([Uint32Array.of(0x53415544, b.size ?? b.byteLength), b, c]);
// Phones get a single helper, for data only: three that also decoded photos raised Safari's memory peak by 75 MB, and memory is what closes the page there.
/** @type {ImageBitmapOptions} */
const OPCAO = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }, pedidas = new Map(); const ajuda = qs.get('ajudantes') || (DEDO || qs.has('leve') ? '1d' : '3'), soDados = ajuda.endsWith('d'); let ajudantes = [], pedida = 0, vagas = Math.min(8, parseInt(ajuda) || 0);
function dispensa(ficam = Math.min(1, vagas)) { vagas = ficam; for (const w of ajudantes.splice(ficam)) { w.terminate(); for (const [k, x] of pedidas) if (x.w === w) { clearTimeout(x.silence); pedidas.delete(k); x.ok(null); } } }
if (window.Worker && !(qs.get('sem') || '').split(',').includes('ajudantes')) try {
  for (let k = vagas; k--;) { const w = /** @type {Worker & { n: number, capable?: boolean }} */ (new Worker(new URL('./ajudantes.js?v=', import.meta.url))); w.n = 0; w.onmessage = ({ data: [k, r] }) => { if (!k) { if (ajudantes.length < vagas) { ajudantes.push(w); lend(w); } else w.terminate(); return; } w.n--; const x = pedidas.get(k); if (!x) return; clearTimeout(x.silence); pedidas.delete(k); x.ok(r); }; w.onerror = () => dispensa(0); }
} catch { ajudantes = []; }
const SILENCE = 20000; // a helper that stops answering is let go, and what it held is unpacked here
const fora = (o, b) => { if (soDados && o === 'foto') return null; const w = ajudantes.reduce((a, x) => !a || x.n < a.n ? x : a, null); return w ? new Promise(ok => { const k = ++pedida; w.n++; pedidas.set(k, { w, ok, silence: o !== 'foto' ? setTimeout(dispensa, SILENCE, 0) : 0 }); w.postMessage([k, o, b], o === 'caps' ? [b.buffer] : []); }) : null; };
// Each helper gets the compiled program, to open its own copy. The page finds the caps itself when no helper can, or when 8 MB of jobs already wait.
/** @type {WebAssembly.Module | null} */
let program = null; let capBytes = 0, capsFound = null; const lend = w => { if (WEAK_PHONE) w.postMessage([0, 'lean']); if (program) try { w.postMessage([0, 'program', program]); w.capable = true; } catch { } };
const findCapsHere = d => { const p = e.blood_alloc(d.byteLength, 16) >>> 0; f32(p, d.length).set(d); e.jogo_find_caps(p, d.length); e.blood_free(p, d.byteLength); return capsFound; };
const giveCaps = (id, d) => { const n = d.length, p = e.blood_alloc(Math.max(4, n * 4), 16) >>> 0; f32(p, n).set(d); e.jogo_capped(jogo, id, p, n); e.blood_free(p, Math.max(4, n * 4)); };
async function findCaps(id, d) { let r = null; if (capBytes < 8e6 && ajudantes.some(w => w.capable)) { capBytes += d.byteLength; r = await fora('caps', d.slice()); capBytes -= d.byteLength; } poeNaFila(() => giveCaps(id, r ? new Float32Array(r) : findCapsHere(d))); }
const abre = async b => { const t = performance.now(), i = await fora('foto', b) || await createImageBitmap(b, OPCAO); if (T && !window.READY) { T.soma.abrir = (T.soma.abrir || 0) + performance.now() - t; T.fotos = (T.fotos || 0) + 1; T.pontos = (T.pontos || 0) + i.width * i.height; } return i; };
const CABEM = 2048 * 4096 * (+qs.get('cabe') || 1), espera = []; let abertos_ = 0, abertas = 0;
const vez = () => { while (espera.length && abertas < 8 && (!abertas || abertos_ + espera[0].n <= CABEM)) { const c = espera.shift(); abertas++; abertos_ += c.n; c.f(); } };
const pontos = async b => { const d = new DataView(await b.slice(0, 32).arrayBuffer()), q = d.byteLength < 30 || d.getUint32(8) !== 0x57454250 ? 0 : d.getUint32(12), u = k => d.getUint16(k, true); if (q === 0x56503820) return (u(26) & 16383) * (u(28) & 16383); if (q === 0x5650384C) { const v = d.getUint32(21, true); return ((v & 16383) + 1) * ((v >> 14 & 16383) + 1); } if (q === 0x56503858) return (u(24) + d.getUint8(26) * 65536 + 1) * (u(27) + d.getUint8(29) * 65536 + 1); return 2048 * 2048; };
const naVez = async (b, f) => { const n = await pontos(b); await new Promise(ok => { espera.push({ n, f: ok }); vez(); }); let foi = false; const solta = () => { if (foi) return; foi = true; abertas--; abertos_ -= n; vez(); }; try { const i = await f(b); i.solta = solta; return i; } catch (x) { solta(); throw x; } };
async function foto(u, smaller = 1) { for (let k = 0; ; k++) { const b = await busca(u, k); try { return await naVez(b, smaller > 1 ? x => abre(x).then(encolhe(smaller)) : abre); } catch (x) { if (k > 3) throw x; console.warn('de novo', u, String(x)); await new Promise(ok => setTimeout(ok, 700 * 1.6 ** k)); } } }
let faltam = 0; const subiu = id => { if (!--faltam && T && !window.READY) T.quando.placa = performance.now(); e.jogo_foto(jogo, id, 1); };
// Troca o céu recém-pintado, que está no alvo aberto, por um com metade do tamanho: três cores de 9 bits e um expoente. A placa não sabe pintar nesse formato:
// um programa monta os números, quatro pontos em cada, e eles vão de textura a textura por um buffer, sem passar pelo processador
const CEU = `#version 300 es
precision highp float;precision highp int;uniform highp sampler2D uF;out uvec4 o;
uint um(ivec2 q){vec3 c=texelFetch(uF,q,0).rgb;float m=max(max(c.r,c.g),max(c.b,1e-5));int x=int(floatBitsToUint(m)>>23)-111;float e=exp2(float(24-x));if(floor(m*e+.5)>511.){x++;e*=.5;}uvec3 v=uvec3(floor(c*e+.5));return uint(x)<<27|v.b<<18|v.g<<9|v.r;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy)*ivec2(4,1);o=uvec4(um(q),um(q+ivec2(1,0)),um(q+ivec2(2,0)),um(q+ivec2(3,0)));}`;
let ceu = null;
function apertaCeu(t, w, h) {
  if (semPilha) return; const era = { p: gl.getParameter(gl.CURRENT_PROGRAM), j: gl.getParameter(gl.VIEWPORT), a: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) }, n = gl.createTexture(), m = gl.createTexture(), a = gl.createFramebuffer(), b = gl.createBuffer();
  if (!ceu) { ceu = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, CEU]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(ceu, x); } gl.linkProgram(ceu); }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, w / 4, h); gl.bindFramebuffer(gl.FRAMEBUFFER, a); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m, 0);
  gl.bindTexture(gl.TEXTURE_2D, O[t]); gl.useProgram(ceu); gl.viewport(0, 0, w / 4, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.STREAM_COPY); gl.readPixels(0, 0, w / 4, h, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, n); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB9_E5, w, h);
  for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q);
  gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, b); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGB, gl.UNSIGNED_INT_5_9_9_9_REV, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, era.a); gl.deleteFramebuffer(a); gl.deleteBuffer(b); gl.deleteTexture(m); gl.useProgram(era.p); gl.viewport(...era.j); gl.deleteTexture(O[t]); O[t] = n;
}
let Q = Math.min(2, Math.max(0, +((queda ? 0 : qs.get('q')) ?? opt.q) | 0));
const daRoupa = u => (celular || Q < 2) && u.replace(/gente\/(?=n?\d\d\.webp$)/, 'gente/m/'), qualFoto = u => { const m = daRoupa(u); return m && existe(m) ? m : u; };
const semPilha = (qs.get('sem') || '').split(',').includes('pilha');
const relevo = new Set();
const acaba = b => { const { solta } = b, s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), ate = performance.now() + 1000; b.close(); gl.flush(); const ve = () => { if (s && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() < ate) return void setTimeout(ve, 4); gl.deleteSync(s); solta(); }; setTimeout(ve); };
const sobe = (id, t, fmt, dona = O[t]) => b => poeNaFila(() => {
  if (O[t] !== dona) { acaba(b); subiu(id); return; }
  const fica = id >= 200 && id < 400 || id === 139 || id === 140 || id === 141 || id === 142 || id === 145 || !semPilha && (id === 143 || id === 149 || id === 166 || id === 181 || id >= 545 && id < 548 || isYard(id));
  if (fica && compressor?.(O[t], b, fmt === gl.SRGB8_ALPHA8, id === 145 || id === 181 || id === 541 || id >= 200 && relevo.has(id))) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); acaba(b); subiu(id); return; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, O[t]); const n = Math.floor(Math.log2(Math.max(b.width, b.height))) + 1; gl.texStorage2D(gl.TEXTURE_2D, n, fmt, b.width, b.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, fmt === gl.RG8 ? gl.RG : gl.RGBA, gl.UNSIGNED_BYTE, b); acaba(b); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); subiu(id);
});
// Swaps an uncompressed photo that already has its smaller sizes for a compressed one. Where the GPU cannot compress, the photo stays as it was.
function compressPhoto(t, w, h, color, pair) {
  if (!compressor || semPilha) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, O[t]);
  const P = [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER, ...aniso ? [aniso.TEXTURE_MAX_ANISOTROPY_EXT] : []].map(k => [k, gl.getTexParameter(gl.TEXTURE_2D, k)]), n = gl.createTexture();
  if (!compressor(n, { width: w, height: h, feita: O[t] }, color, pair)) return gl.deleteTexture(n); for (const [k, v] of P) gl.texParameteri(gl.TEXTURE_2D, k, v); O[t] = n;
}
// The yard map holds two unrelated measures. A format with two separate channels keeps both; the color ones would mix them.
const isYard = id => id === 541 && !!compressor?.pairs;
const quartos = (us, id, t, fmt, dona = O[t]) => { let n = 0; return Promise.all(us.map((u, k) => foto(u).then(b => poeNaFila(() => {
  const { width: L } = b, foi = O[t] !== dona;
  if (!foi) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, O[t]); if (!n) gl.texStorage2D(gl.TEXTURE_2D, Math.log2(L) + 2, fmt, L * 2, L * 2); gl.texSubImage2D(gl.TEXTURE_2D, 0, (k & 1) * L, (k >> 1) * L, fmt === gl.RG8 ? gl.RG : gl.RGBA, gl.UNSIGNED_BYTE, b); }
  acaba(b); if (++n < 4) return;
  if (!foi) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); if (isYard(id)) compressPhoto(t, L * 2, L * 2, false, true); } subiu(id);
})))); };
const celular = SMALL, encolhe = k => async b => { if (k < 2) return b; const c = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none', resizeWidth: b.width / k, resizeHeight: b.height / k, resizeQuality: 'medium' }); b.close(); return c; };
const falha = id => x => { console.error(x); if (!window.READY) { diga(0, 'Não consegui baixar uma parte da cidade. Recarrega a página.'); parou = true; } else painel?.toast('Uma imagem não chegou. Recarrega a página.', 8); };
const pula = new Set((qs.get('pula') || '').split(',').filter(Boolean).map(Number)); let pulando = false;
let tinta = false; const semTinta = (qs.get('sem') || '').split(',').includes('tinta');
const corta = (qs.get('sem') || '').split(',').filter(x => /^(postes|farois|brilho|pocas|mescla)$/.test(x)).map(x => `#define SEM_${x.toUpperCase()}\n`).join('');
const juntos = gl.getExtension('WEBGL_multi_draw'), recorta = gl.getExtension('EXT_clip_control'); let contrario = 0;
const prova = qs.has('prova') ? (await import('./provas.js')).shaderTrials(qs.get('prova').split(',').filter(Boolean)) : null;
const medido = guarda.get('blood_partes', null), interrompido = !!medido?.T && !medido.fim;
const custo_ = qs.has('custo') && !interrompido ? await import('./custo.js?v=') : null;
const comTabelas = new WeakMap();
const pedePrograma = (v, f, n = poe(gl.createProgram())) => { if (prova) f = prova.replace(f); if (custo_) f = custo_.instrument(f); if (corta) f = f.replace('\n', '\n' + corta); [v, f] = [v, f].map(s => s.replace('\n', `\n#define CONTRARIO ${recorta ? 1 : 0}\n${celular ? '#define CELULAR\n' : ''}${FRACO ? '#define FRACO\n' : ''}${ULTRA ? '#define ULTRA\n' : ''}${celular && !BORDAS && CENA.amostras ? '#define SEM_AMOSTRAS\n' : ''}`)); let tabelas = []; if (ANDROID || qs.has('tabelas')) [f, tabelas] = extractTables(f); const p = O[n]; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (tabelas.length) comTabelas.set(p, tabelas); custo_?.registerProgram(p, v, f); fence(p); if (qs.has('fps')) console.log('programa', n, f.length); return n; };
// Depois de montado, o programa não precisa mais do texto nem das duas partes compiladas, que o navegador guardaria até o fim.
const soltaTexto = p => { if (!qs.has('partes')) for (const h of gl.getAttachedShaders(p)) { gl.detachShader(p, h); gl.deleteShader(h); } };
const confere = n => {
  const p = O[n]; if (gl.getProgramParameter(p, gl.LINK_STATUS)) { const l = comTabelas.get(p); if (l) uploadTables(gl, p, l); return soltaTexto(p); } if (gl.isContextLost()) return; const [v, g] = gl.getAttachedShaders(p), linhas = gl.getShaderSource(g).split('\n'), log = gl.getShaderInfoLog(g) || '';
  console.error('programa', qs.has('teste') && log.match(/0:(\d+)/g)?.slice(0, 3).map(x => linhas[x.slice(2) - 1].slice(0, 700)).join('\n'), gl.getShaderInfoLog(v), log, gl.getProgramInfoLog(p));
  recusados.push((gl.getShaderInfoLog(v) || log || gl.getProgramInfoLog(p) || 'sem motivo').trim().slice(0, 160));
};
// The GPU only finishes a program when it first draws. The first image had 36 of those at once, and the page stood still for 4 s. While the menu covers the game, one program of the scene makes its debut per image and the others draw nothing.
// Sky and shadows keep what they draw, so their programs never wait.
const debuts = new Set(); let debuted = false, owed = false; const newImage = () => { debuted = owed = false; };
const waitsDebut = p => { if (window.READY || !debuts.has(p)) return false; if (debuted) return owed = true; debuted = true; debuts.delete(p); return false; };
let using = 0, imageTime = 1; // seconds between two images, on average
// The first image's programs are built before the city is loaded, with the menu already there. Doing both at once made some Windows computers lose the GPU in Firefox, and stopped the page for 20 s in Chrome
let mostLeft = 0; const buildingFirst = () => { const left = programs.left(SCENE); if (window.READY || !left) return false; mostLeft = Math.max(mostLeft, left); stage('programs', 1 - left / mostLeft, `programa ${mostLeft - left + 1} de ${mostLeft}`); return true; };
const programs = programQueue({ link: (n, v, f) => pedePrograma(v, f, n), built: n => gl.isContextLost() || built(O[n]), wide: paralelo && (LIGHT || !celular) && !ANDROID ? 3 : 1, patience: GIVE_UP,
  // The image stops while a program is built in Firefox, which lacks the extension, and on any slow computer. There, what nobody asked to draw waits for the menu or the pause, with some rest in between
  rested: paralelo ? 0 : 2, calm: () => TESTE || comando.estado() !== 'play' || !!paralelo && imageTime < 1 / 30, settle(n, { uniforms, ints }) {
  const p = O[n], known = {}; confere(n); gl.useProgram(p); for (const [name, slot] of uniforms) { O[slot] = gl.getUniformLocation(p, name); known[name] = O[slot] ? slot : -1; }
  lugares.set(p, known); for (const [slot, x] of ints) gl.uniform1i(O[slot], x);
} });
// Escreve num pedaço de um buffer grande que a placa pode estar desenhando. Escrever direto nele pode obrigar o navegador a duplicar o
// buffer inteiro; por isso o dado sobe num buffer de passagem e a própria placa o copia para o lugar. ?sem=passagem escreve direto, para medir.
const passagem = {}, semPassagem = (qs.get('sem') || '').split(',').includes('passagem');
const poeEm = (a, off, d) => {
  if (semPassagem) return gl.bufferSubData(a, off, d);
  // o WebGL só copia índices entre buffers de índices, e o tipo vem do primeiro lugar em que o buffer é ligado; a malha ligada não pode mudar
  const alvo = gl.getParameter(a === gl.ELEMENT_ARRAY_BUFFER ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING);
  if (!passagem[a]) { passagem[a] = gl.createBuffer(); gl.bindBuffer(a, passagem[a]); gl.bindBuffer(a, alvo); }
  gl.bindBuffer(gl.COPY_READ_BUFFER, passagem[a]); gl.bufferData(gl.COPY_READ_BUFFER, d, gl.STREAM_DRAW);
  gl.bindBuffer(gl.COPY_WRITE_BUFFER, alvo); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, off, d.byteLength);
  gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
};
let vistaF = new Float32Array(0), vistaI = new Int32Array(0), onde = new Int32Array(256), quantos = new Int32Array(256);
const vista = () => { const b = e.memory.buffer; if (vistaF.buffer !== b) { vistaF = new Float32Array(b); vistaI = new Int32Array(b); } };
const varios = (p, n, tipo) => {
  if (pulando) return; vista(); const m = n >> 1, o = p >>> 2;
  if (onde.length < m) { onde = new Int32Array(m * 2); quantos = new Int32Array(m * 2); }
  for (let i = 0; i < m; i++) { onde[i] = vistaI[o + i * 2]; quantos[i] = vistaI[o + i * 2 + 1]; }
  if (juntos) juntos.multiDrawElementsWEBGL(gl.TRIANGLES, quantos, 0, tipo, onde, 0, m); else for (let i = 0; i < m; i++) gl.drawElements(gl.TRIANGLES, quantos[i], tipo, onde[i]);
};
const lugares = new WeakMap(), /** @type {EngineImports} */ env = {
  gl_programa: (a, b, c, d, turn) => { const n = poe(gl.createProgram()); programs.add(n, str(a, b), str(c, d), turn); if (turn === SCENE) debuts.add(n); return n; },
  gl_pede_programa: (a, b, c, d) => { const n = poe(gl.createProgram()); programs.add(n, str(a, b), str(c, d), LATER, true); return n; }, gl_programa_pronto: n => +programs.ready(n), gl_programa_usable: n => { if (programs.ready(n)) return 1; programs.want(n); return 0; },
  // A program that is not ready draws nothing. The game only lets that happen to effects that can wait a few frames
  gl_usa: p => { using = p; const x = programs.pending(p); if (x) { if (x.known) programs.want(p); x.known = pulando = true; return; } gl.useProgram(O[p]); pulando = pula.has(p) || debuts.size > 0 && waitsDebut(p); },
  // perguntar à placa faz o jogo esperar por ela: cada nome só é perguntado uma vez
  gl_uniforme: (p, a, n) => { const nome = str(a, n); let l = lugares.get(O[p]); if (!l) lugares.set(O[p], l = {}); if (!(nome in l)) { const u = gl.getUniformLocation(O[p], nome); l[nome] = u ? poe(u) : -1; } return l[nome]; },
  gl_u1i: (l, x) => O[l] ? gl.uniform1i(O[l], x) : programs.pending(using)?.ints.set(l, x), gl_u1f: (l, x) => O[l] && gl.uniform1f(O[l], x), gl_u4f: (l, x, y, z, w) => O[l] && gl.uniform4f(O[l], x, y, z, w),
  gl_um4: (l, p, n) => { if (O[l]) { vista(); gl.uniformMatrix4fv(O[l], false, vistaF, p >>> 2, n); } }, gl_uv4: (l, p, n) => { if (O[l]) { vista(); gl.uniform4fv(O[l], vistaF, p >>> 2, n); } },
  gl_copia_dados: (de, para, a, b, n) => { gl.bindBuffer(gl.COPY_READ_BUFFER, O[de]); gl.bindBuffer(gl.COPY_WRITE_BUFFER, O[para]); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, a, b, n); gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.bindBuffer(gl.COPY_WRITE_BUFFER, null); },
  gl_buffer: () => poe(gl.createBuffer()), gl_liga_buffer: (a, b) => gl.bindBuffer(a, O[b]), gl_dados: (a, p, n, u) => gl.bufferData(a, conta_(u32(p, n)), u), gl_dados_f: (a, p, n, u) => gl.bufferData(a, conta_(f32(p, n)), u), gl_reserva: (a, n, u) => gl.bufferData(a, n, u), gl_dados_em: (a, off, p, n) => poeEm(a, off, conta_(u32(p, n))), gl_apaga_buffer: b => gl.deleteBuffer(tira(b)),
  gl_vao: () => poe(gl.createVertexArray()), gl_liga_vao: v => gl.bindVertexArray(O[v]), gl_apaga_vao: v => gl.deleteVertexArray(tira(v)),
  gl_atributo: (i, n, t, norma, passo, off, copia) => atributo(i, n, t, !!norma, passo, off, copia),
  gl_textura: () => poe(gl.createTexture()), gl_liga_tex: (u, a, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(a, O[t]); },
  gl_guarda_2d: (a, n, f, w, h) => gl.texStorage2D(a, n, corDe(f), w, h), gl_aperta_ceu: apertaCeu, gl_reserva_apertada: (w, h, d, cor, dois) => !semPilha && compressor?.reserva(w, h, d, !!cor, !!dois) ? 1 : 0, gl_aperta_camada: (t, c, s, w, h, cor, dois) => compressor?.(O[t], { width: w, height: h, feita: tira(s) }, !!cor, !!dois, c), gl_aperta_foto: (t, w, h, cor, dois) => { compressPhoto(t, w, h, !!cor, !!dois); }, gl_guarda_3d: (a, n, f, w, h, d) => gl.texStorage3D(a, n, f, w, h, d),
  gl_sobe_tex: (a, x, y, w, h, f, p, n) => gl.texSubImage2D(a, 0, x, y, w, h, f, gl.UNSIGNED_BYTE, u8(p, n)), gl_sobe_tex_pares: (a, x, y, w, h, f, p, n) => gl.texSubImage2D(a, 0, x, y, w, h, f, gl.UNSIGNED_BYTE, u8(p, n * 2)), gl_sobe_tex_u: (a, x, y, w, h, f, p, n) => gl.texSubImage2D(a, 0, x, y, w, h, f, gl.UNSIGNED_SHORT, new Uint16Array(e.memory.buffer, p >>> 0, n >>> 0)), gl_sobe_tex_f: (a, x, y, w, h, f, p, n) => gl.texSubImage2D(a, 0, x, y, w, h, f, gl.FLOAT, f32(p, n)),
  gl_sobe_nivel: (a, l, x, y, c, w, h, f, p, n) => a === gl.TEXTURE_2D_ARRAY ? gl.texSubImage3D(a, l, x, y, c, w, h, 1, f, gl.UNSIGNED_BYTE, u8(p, n)) : gl.texSubImage2D(a, l, x, y, w, h, f, gl.UNSIGNED_BYTE, u8(p, n)),
  gl_sobe_camada: (x, y, c, w, h, f, p, n) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, c, w, h, 1, f, gl.UNSIGNED_BYTE, u8(p, n)),
  gl_tex_param: (a, p, v) => p === 0x84FE ? aniso && gl.texParameteri(a, p, Math.min(v, anisoMax)) : gl.texParameteri(a, p, v), gl_mips: a => gl.generateMipmap(a), gl_apaga_tex: t => gl.deleteTexture(tira(t)),
  gl_alvo: () => poe(gl.createFramebuffer()), gl_liga_alvo: (a, f) => gl.bindFramebuffer(a, O[f]), gl_alvo_tex: (a, t, n) => gl.framebufferTexture2D(gl.FRAMEBUFFER, a, gl.TEXTURE_2D, O[t], n), gl_alvo_camada: (a, t, c) => gl.framebufferTextureLayer(gl.FRAMEBUFFER, a, O[t], 0, c),
  gl_alvo_amostras: (a, n, f, w, h) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n > 1 ? BORDAS : n, corDe(f), w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); return poe(r); },
  gl_apaga_alvo: f => gl.deleteFramebuffer(tira(f)), gl_apaga_amostras: r => gl.deleteRenderbuffer(tira(r)), gl_copia_alvo: (w, h, z) => gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, z ? gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT, gl.NEAREST), gl_esquece_alvo: () => gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]), gl_duas_cores: () => gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]), gl_sem_cor: () => { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); },
  gl_liga: x => gl.enable(x), gl_desliga: x => { tinta = false; gl.disable(x); }, gl_face: x => gl.cullFace(x), gl_sentido: x => { contrario = x && recorta ? 1 : 0; recorta?.clipControlEXT(recorta.LOWER_LEFT_EXT, contrario ? recorta.ZERO_TO_ONE_EXT : recorta.NEGATIVE_ONE_TO_ONE_EXT); gl.clearDepth(contrario ? 0 : 1); gl.depthFunc(contrario ? gl.GEQUAL : gl.LEQUAL); return contrario; }, gl_escreve_z: x => { gl.depthMask(!!x || tinta); tinta = false; }, gl_mistura: (a, b) => gl.blendFuncSeparate(a, b, gl.ONE, b === 1 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA), gl_empurra_z: (a, b) => (tinta = semTinta && (a === -2 || a === -3), contrario) ? gl.polygonOffset(-a, -b) : gl.polygonOffset(a, b), gl_janela: (x, y, w, h) => gl.viewport(x, y, w, h), gl_limpa: b => gl.clear(b),
  gl_varios: (p, n) => varios(p, n, gl.UNSIGNED_INT), gl_varios_curtos: (p, n) => varios(p, n, gl.UNSIGNED_SHORT),
  gl_elementos: (n, off, c) => pulando || gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_INT, off, c), gl_elementos_curtos: (n, off, c) => pulando || gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, off, c), gl_ponto_do_alvo: () => { const u = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, u); return u[3]; }, gl_pontos: (m, n) => pulando || gl.drawArrays(m, 0, n),
  pagina_pede: (id, p, n) => { const [u, porta] = str(p, n).split('+'), r = porta && recorte(porta); busca(u).then(b => /^(piso|detalhe|north\/pavement)\//.test(u) ? b : () => solta(b, u.endsWith('.perto.bin') ? desaperta : infla)).then(async b => { const c = await r; entrega(id, c ? async () => { const d = await b(), porta = await solta(c, desaperta).catch(() => null); return porta ? comRecorte(d, porta) : d; } : b); }).catch(falha(id)); },
  pagina_fotos: () => faltam,
  pagina_pede_foto: (id, p, n, t, f) => { faltam++; const [u, smaller] = str(p, n).split('#'), q = [0, 1, 2, 3].map(k => u.replace('.webp', `.${k}.webp`)); if (q[0] !== u && q.every(existe)) return void quartos(q, id, t, f).catch(falha(id)); foto(qualFoto(u), +smaller || 1).then(sobe(id, t, f)).catch(falha(id)); },
  pagina_abre_foto: (id, p, n, t, f, k, r) => { faltam++; if (r) relevo.add(id); const b = new Blob([u8(p, n).slice()]); naVez(b, b => abre(b).then(encolhe(k))).then(sobe(id, t, f)).catch(falha(id)); },
  pagina_find_caps: (id, p, n) => { findCaps(id, f32(p, n).slice()); }, pagina_caps_found: (p, n) => { capsFound = f32(p, n).slice(); },
  pagina_abre: (id, p, n) => { const b = new Blob([u8(p, n)]); entrega(id, () => solta(b, infla)); },
  pagina_pede_pontos: (id, p, n) => { busca(str(p, n)).then(abre).then(b => { const c = new OffscreenCanvas(b.width, b.height), g = /** @type {OffscreenCanvasRenderingContext2D} */ (c.getContext('2d', { willReadFrequently: true })); g.drawImage(b, 0, 0); entrega(id, new Uint8Array(g.getImageData(0, 0, b.width, b.height).data.buffer)); }).catch(falha(id)); },
  pagina_texto: (id, p, n) => diga(id, str(p, n)), pagina_celular: () => +celular, pagina_joins_draws: () => +!!juntos, pagina_agora: () => performance.now(), pagina_cabe: () => +(window.READY || subindo < LEVA), pagina_data: () => Date.now() / 1000,
  pagina_relato: (k, p, n) => k === 5 ? painel?.marcas(marcas_ = Array.from(f32(p, n))) : k === 4 ? painel?.recebe(f32(p, n)) : k === 3 ? mapa?.rota(f32(p, n)) : k === 2 ? sala?.placas(f32(p, n)) : som?.recebe(k, f32(p, n)), pagina_envia: (p, n) => sala?.envia(str(p, n)),
};
// While a program is built, its uniforms are only written down: asking where they are would stop the page
const askUniform = env.gl_uniforme; env.gl_uniforme = (p, a, n) => { const x = programs.pending(p); if (!x) return askUniform(p, a, n); const name = str(a, n); if (!x.uniforms.has(name)) x.uniforms.set(name, poe(null)); return x.uniforms.get(name); };
const downloading = setInterval(() => stage('game', null, megabytes()), 250); program = await programa(s => diga(0, s)).finally(() => clearInterval(downloading)); ajudantes.forEach(lend); 
e = /** @type {any} */ (await WebAssembly.instantiate(program, { env: /** @type {any} */ (env) })).exports; e.__wasm_call_ctors?.(); nota('compilado'); jogo = e.jogo_novo(); await programs.until(0);
if (gl.isContextLost()) await new Promise(() => { }); // from here to the cover nothing waits, so a later failure already finds the cover open
programs.until(SCENE).then(() => acorda()); nota('nascido'); e.jogo_forma(jogo, +guarda.get('forma', 0) || 0); const WEIGHT = +qs.get('peso') || (FRACO ? 4 : DEDO || qs.has('leve') ? 2 : 1); e.jogo_peso(jogo, WEIGHT); e.jogo_first_body(jogo, currentBody(guarda)); if (WEAK_PHONE) e.jogo_weak_phone(jogo, 1); if (ULTRA) e.jogo_simple_shadows(jogo, 1);
  if ((qs.get('sem') || '').split(',').includes('longe')) e.jogo_sem_longe(jogo); if ((qs.get('sem') || '').split(',').includes('perto')) e.jogo_sem_perto(jogo); if ((qs.get('sem') || '').split(',').includes('guarda')) e.jogo_sem_guarda(jogo); if ((qs.get('sem') || '').split(',').includes('oculto')) e.jogo_sem_oculto(jogo, 1);
// The test hooks (window.T) reach the whole engine, so ?teste only works on the machine that serves the page, never on the published site.
const TESTE = qs.has('teste') && ['localhost', '127.0.0.1'].includes(location.hostname), MEDE = qs.has('medir'), dedo = DEDO;
const poeQ = () => e.jogo_qualidade(jogo, Math.min(Q, step.quality, dedo && !window.READY ? 1 : 2));
const ESCALA_CEL = .675, MAXIMO_CEL = 1.5, BASE = () => Math.min(devicePixelRatio, 2), porCento = x => Math.min(100, Math.round(x * BASE() / devicePixelRatio * 100));
const INICIO = porCento(dedo ? ESCALA_CEL : Math.min(.75, 1.0125 / BASE())), MAXIMO = dedo ? porCento(MAXIMO_CEL) : 100, MINIMO = 30; let nitidez = Math.min(MAXIMO, Math.max(MINIMO, opt.esc || INICIO));
// Never while measuring. Starts over when the player changes the resolution options, and only ever takes away from what the player chose.
const CAN_ADAPT = qs.get('auto') !== '0' && !['teste', 'custo', 'partes', 'medir', 'escala'].some(k => qs.has(k)), LADDER = FRACO ? WEAK_STEPS : dedo ? PHONE_STEPS : COMPUTER_STEPS; let step = LADDER[0], adapt = null, lastSetup = '';
const takeStep = s => { step = s; fila.push(() => { e.jogo_peso(jogo, Math.max(WEIGHT, s.weight)); e.jogo_sem_efeitos(jogo, opt.sem | s.off); poeQ(); }); };
// Opens where this device settled last time. The key has everything that changes what a step costs, so a new screen, GPU or option starts over.
const autoKey = () => profileKey([PLACA, ULTRA ? 'ultra' : FRACO ? 'light' : 'full', Q, nitidez, opt.limite, opt.sombra, opt.longe, opt.sem, Math.round(TELA.w * devicePixelRatio / 100), Math.round(TELA.h * devicePixelRatio / 100)]);
let autoFor = '';
const restartResolution = () => {
  adapt = null; autoFor = autoKey(); if (!CAN_ADAPT || !opt.auto) { if (step !== LADDER[0]) takeStep(LADDER[0]); return; }
  const key = autoFor, first = firstStep(guarda.get('auto', null), key, LADDER, Date.now()); if (step !== LADDER[first.step]) takeStep(LADDER[first.step]);
  adapt = adaptResolution(takeStep, LADDER, { start: first.step, raiseAfter: first.known ? 15 : 6, stable: k => { if (autoKey() === key) guarda.set('auto', { key, step: k, at: Date.now() }); } });
}; restartResolution();
const economy = openEconomy(() => localStorage), garage = openGarage({ e, jogo, economy });
painel = ligaPainel({ nomes: i => sala?.nome(i) || 'amigo', avisa: t => sala?.aviso(t), balcao: { escolhe: c => fila.push(() => e.jogo_escolhe(jogo, c)), fecha: () => fila.push(() => e.jogo_fecha_balcao(jogo)), guarda: v => economy.report(v) }, guardaForma: v => guarda.set('forma', v) });
e.jogo_grana(jogo, economy.handOver());
const withCash = change => { economy.report(e.jogo_numero(jogo, GAME.money)); const r = change?.(); e.jogo_grana(jogo, economy.handOver()); return r; };
addEventListener('storage', v => { if (v.key === economy.KEY) fila.push(() => { withCash(null); if (!economy.inRoom()) garage.restore(); }); });
addEventListener('pagehide', () => { try { garage.track(); } catch { } });
comando = ligaComando({ e, jogo, fraco: FRACO, tela, painel, faz: f => fila.push(f), mapa: () => mapa, som: () => audio, opt, grava: () => gravaOpcoes(opt), pronto: () => window.READY, oficina: () => oficina, qualidade: q => { Q = Math.max(0, q); fila.push(poeQ); refreshOptions(); }, nitidez: { inicio: INICIO, maximo: MAXIMO, muda: v => { nitidez = v; restartResolution(); }, automatic: CAN_ADAPT && restartResolution } });
const ajusta = () => { e.jogo_sombra(jogo, ladoDaSombra(opt, celular), opt.longe); e.jogo_sem_efeitos(jogo, opt.sem | step.off); };
if (opt.sombra !== 1 || opt.longe !== 2 || opt.sem) ajusta();
let feito = `${opt.sombra} ${opt.longe} ${opt.sem}`;
const refreshOptions = ligaAjustes({ opt, reopens: () => !['light', 'ultra', 'q'].some(k => qs.has(k)) && (ULTRA !== opt.q < 0 || !DEDO && LIGHT !== opt.q <= 0), bordas: ACEITA, amostras: CENA.amostras, presa: PRESA, celular, muda: () => { mostraFps(); const agora = `${opt.sombra} ${opt.longe} ${opt.sem}`; if (agora !== feito) { feito = agora; fila.push(ajusta); } } });
if (TESTE || MEDE) comando.poe('play'); else { comando.abre(); e.jogo_estado(jogo, 0); }
let posta = null, trazendo = false;
const oficina = { aberta: () => !!posta?.aberta(), fecha: () => posta?.fecha(), async abre() {
  if (posta) return posta.abre(); if (trazendo) return; trazendo = true;
  try {
    const estilo = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'oficina.css?v=' }), chegou = new Promise((s, n) => { estilo.onload = s; estilo.onerror = n; }); document.head.append(estilo);
    const [m] = await Promise.all([import('./oficina.js?v='), chegou.catch(x => { estilo.remove(); throw x; })]); posta = m.ligaOficina({ e, jogo, guarda, economy, garage, withCash, tela, faz: f => fila.push(f), comando: () => comando, toast: painel.toast }); posta.abre();
  } catch { painel.toast('A oficina não carregou. Tenta de novo.'); } finally { trazendo = false; }
} };
$('ofab').onclick = () => oficina.abre();
const character = startCharacter({ e, jogo, enqueue: f => fila.push(f), onLeave: () => sala?.wear?.() });
const usaDedo = () => { document.body.classList.add('dedo'); document.documentElement.classList.add('toque'); }; if (DEDO || qs.has('leve')) usaDedo();
const tecla = comando.tecla;
const D = {};
const st = $('st'), mostraSt = (d, x = 0, y = 0) => { st.classList.toggle('on', !!d); if (d) { st.style.left = d.x + 'px'; st.style.top = d.y + 'px'; } else st.style.left = st.style.top = ''; st.firstChild.style.transform = `translate(${x}px,${y}px)`; };
tela.addEventListener('touchstart', v => { v.preventDefault(); usaDedo(); for (const t of v.changedTouches) D[t.identifier] = { x: TELA.x(t), y: TELA.y(t), a: TELA.x(t) < TELA.w / 2 && !Object.values(D).some(d => d.a) }, D[t.identifier].a && mostraSt(D[t.identifier]); }, { passive: false });
let fundo = false; const anda = (x, z) => { const moto = document.body.dataset.m45 === 'moto', cheio = moto && z > .9, l = moto ? Math.max(1, Math.hypot(x, cheio ? 0 : z) / .9) : 1; if (cheio !== fundo) tecla('Dedo', (fundo = cheio) ? 1 : 0); fila.push(() => e.jogo_anda(jogo, x / l, cheio ? 0 : z / l)); };
tela.addEventListener('touchmove', v => { v.preventDefault(); for (const t of v.changedTouches) { const d = D[t.identifier]; if (!d) continue; const x = TELA.x(t) - d.x, y = TELA.y(t) - d.y; if (d.a) { const l = Math.max(1, Math.hypot(x, y) / 60); anda(x / 60 / l, -y / 60 / l); mostraSt(d, x / l, y / l); } else { d.x = TELA.x(t); d.y = TELA.y(t); comando.dedo(x, y); } } }, { passive: false });
for (const n of ['touchend', 'touchcancel']) tela.addEventListener(n, v => { for (const t of v.changedTouches) { if (D[t.identifier]?.a) { anda(0, 0); mostraSt(); } delete D[t.identifier]; } });
let mirando = null; const semMira = () => { if (!mirando) return; mirando.classList.remove('ligado'); mirando = null; tecla('Mira', 0); };
for (const b of document.querySelectorAll('button[data-k]')) {
  const k = b.dataset.k; let dedo = null;
  b.addEventListener('pointerdown', v => { v.preventDefault(); usaDedo(); try { b.setPointerCapture(v.pointerId); } catch { } b.classList.add('on'); dedo = { id: v.pointerId, x: TELA.x(v), y: TELA.y(v) };
    if (k === 'KeyP') { if (v.timeStamp - comando.voltou() > 400) comando.pausa(); /* o segundo toque em Voltar cai aqui; vale a hora do toque, que a página travada atende tarde */ } else if (k === 'Oficina') oficina.abre(); else if (k === 'Mira') { if (mirando) semMira(); else { mirando = b; b.classList.add('ligado'); tecla('Mira', 1); } } else tecla(k, 1); });
  b.addEventListener('pointermove', v => { if (k !== 'Fogo' || dedo?.id !== v.pointerId) return; const x = TELA.x(v) - dedo.x, y = TELA.y(v) - dedo.y; dedo.x += x; dedo.y += y; if (x || y) comando.olha(x * 2.4, y * 2.4); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, v => { if (dedo?.id !== v.pointerId) return; dedo = null; b.classList.remove('on'); if (k !== 'Mira' && k !== 'KeyP' && k !== 'Oficina') tecla(k, 0); });
}
new MutationObserver(() => { if (document.body.dataset.m45 !== 'arma' || !document.body.classList.contains('jogando')) semMira(); }).observe(document.body, { attributes: true, attributeFilter: ['data-m45', 'class'] });
mapa = ligaMapa({ nomes: i => sala?.nome(i) || 'amigo', vai: comando.vai, marca: (x, z) => fila.push(() => e.jogo_destino(jogo, x ?? 0, z ?? 0, x === undefined ? 0 : 1)), onde: () => { const n = k => e.jogo_numero(jogo, k), marcas = []; for (let i = 4; i < marcas_.length; i += 3) marcas.push(marcas_.slice(i, i + 3)); return { x: n(GAME.x), z: n(GAME.z), yaw: n(GAME.heading), marcas, lojas }; } });
$('menu').addEventListener('aba', v => mapa.abre(v.detail === 'mpa')); $('mm').addEventListener('click', () => comando.pausa('mpa'));
const letras = new TextEncoder(), recado = s => fila.push(() => { const b = letras.encode(s), p = e.blood_alloc(b.length, 16) >>> 0; u8(p, b.length).set(b); e.jogo_recado(jogo, p, b.length); e.blood_free(p, b.length); });
// An exception in the middle of a frame leaves the engine unreadable, so the place is sampled once a second, after a good frame, instead of being read when the graphics fail
const readPlace = () => { const n = k => e.jogo_numero(jogo, k); return { x: n(GAME.x), y: n(GAME.y), z: n(GAME.z), yaw: n(GAME.heading), hour: n(GAME.hour), rain: n(GAME.rainTarget), standing: n(GAME.onFoot) === 1 && n(GAME.fallen) === 0 }; };
const goTo = p => e.jogo_vai(jogo, p.x, p.z, p.yaw, p.hour), tellOnCover = t => { document.querySelector('.so-pronta').textContent = t; };
let sentBack = false;
function settled() {
  const p = recovery.place; if (!p) return true;
  // The cover camera overwrites the direction, and leaving the cover turns the player to the church. So the engine leaves it before the trip and waits in pause
  if (!sentBack) { sentBack = true; if (comando.estado() !== 'play') e.jogo_estado(jogo, 1); goTo(p); e.jogo_tempo(jogo, p.rain, -1); return false; }
  // jogo_vai lands on the highest floor: whoever was in a vehicle, falling or under a roof goes to the nearest free ground
  if (!p.standing || Math.abs(e.jogo_numero(jogo, GAME.y) - p.y) > 1) e.jogo_desbuga(jogo);
  if (comando.estado() !== 'play') e.jogo_estado(jogo, 2);
  tellOnCover('De volta onde tu parou'); return true;
}
// The engine puts whoever joins a room beside a friend. After a failure the player keeps the place they had
const holdPlace = join => { let p; fila.push(() => { p = readPlace(); }); join(); fila.push(() => { const q = readPlace(); if (Math.hypot(q.x - p.x, q.z - p.z) > 1) goTo({ ...p, hour: q.hour }); }); };
let naSala = false, chegou; const cidade = new Promise(r => chegou = r), abreSala = () => ligaSala({ guarda, recebe: recado, entra: av => { naSala = true; fila.push(() => e.jogo_sala(jogo, 1, av, crypto.getRandomValues(new Uint32Array(1))[0])); }, joined: code => fila.push(() => { garage.track(); if (withCash(() => economy.enterRoom(code))) sala?.aviso(`Na sala todo mundo começa com R$ ${STARTING_CASH}. O teu dinheiro volta quando tu sair.`); }), sai: () => { naSala = false; fila.push(() => { garage.track(); withCash(economy.leaveRoom); e.jogo_sala(jogo, 0, 0, 0); garage.restore(); }); }, linha: ms => fila.push(() => e.jogo_linha(jogo, ms)), catchUp: seconds => fila.push(() => e.jogo_catch_up(jogo, seconds)), lugar: () => ({ x: e.jogo_numero(jogo, GAME.x), z: e.jogo_numero(jogo, GAME.z), hora: e.jogo_numero(jogo, GAME.hour), chuva: e.jogo_numero(jogo, GAME.rainTarget), wet: e.jogo_numero(jogo, GAME.wetness) }), joga: comando.joga, estado: comando.estado, pronta: cidade, toast: painel.toast, rejoin: roomToRejoin, holdPlace, tellOnCover }).then(s => sala = s, x => console.warn('sem sala', x)).finally(() => { roomToRejoin = ''; });
const comSom = !qs.has('mudo') && (!TESTE || qs.has('som')), mede = qs.has('fps') || TESTE, livre_ = MEDE || qs.has('custo') || qs.has('partes'), vez_ = ritmoDaTela(); let medida = null, travada = +qs.get('escala') || 0, antes = performance.now(), soma = 0, conta = 0, custo = 0;
// On a computer the automatic quality stops at half the resolution: below that the picture gets ugly and the time saved is small.
const LEAST = dedo ? 0 : 50, sharpness = () => Math.max(Math.min(nitidez, LEAST), nitidez * step.scale), FINO = 1.35, escala = () => travada || sharpness() / 100 * devicePixelRatio / BASE(); let cena = 0, placa_ = '';
function lado() {
  const quer = BASE() * escala(), r = dedo ? quer : qs.has('escala') ? BASE() : Math.min(devicePixelRatio, Math.max(FINO, quer)), W = Math.max(1, Math.round(TELA.w * r)), H = Math.max(1, Math.round(TELA.h * r));
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; placa_ = ''; }
  const c = Math.min(1, quer / r); if (c !== cena) e.jogo_escala(jogo, cena = c);
  const on = $('hud').className === 'on' && comando.estado() === 'play' && !document.body.classList.contains('oficina'), b = `${on}${tela.width}`; if (b !== placa_) { placa_ = b; const m = on ? TELA.caixa($('mm')) : null, k = W / TELA.w; if (m) e.jogo_mapinha(jogo, m.left * k, (TELA.h - m.bottom) * k, m.width * k, m.height * k); else e.jogo_mapinha(jogo, 0, 0, 0, 0); }
  return [W, H];
}
const cercas = []; let esperou = 0, esperas = 0, semFila = false;
function cheia() { while (cercas.length && gl.getSyncParameter(cercas[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(cercas.shift()); if (semFila || cercas.length < 3 && (window.READY || pesa() < LEVA) || ++esperou > 120) { if (esperou > 120) { for (const c of cercas.splice(0)) gl.deleteSync(c); } esperou = 0; return false; } esperas++; return true; }
const esvazia = () => { for (const f of fila.splice(0)) f(); acolhe(); };
// A placa só termina de montar um programa quando ele é usado pela primeira vez, e os da noite nem pedidos foram ainda: no iPhone isso parava o jogo uns 3 segundos logo depois de abrir, e no Windows travava de meio a um segundo e meio quando anoitecia.
// No Android a volta da noite fica para quando anoitecer: preparar os dois turnos de uma vez, com tudo recém-chegado na memória, era onde a página fechava num Galaxy com placa Mali.
// The version of each program that is built first draws any hour, so only the views from the starting point are warmed up.
const quente = { passo: 0, desde: 0, fim: false }, LADO = 5, VOLTA = LADO * 4; let most = 0;
function aquece(W, H) {
  const q = quente; q.desde ||= performance.now(); most = Math.max(most, debuts.size); stage('lights', (most - debuts.size + q.passo) / (most + VOLTA)); if (performance.now() - q.desde > 15000) return true; if (owed) return false;
  for (const t = performance.now(); q.passo < VOLTA && performance.now() - t < 12; q.passo++) { if (q.passo % LADO === 0) e.jogo_olha(jogo, Math.PI / 2, 0); newImage(); e.jogo_passo(jogo, .001, W >> 1, H >> 1); if (owed) return false; }
  if (q.passo < VOLTA) return false;
  while (cercas.length && gl.getSyncParameter(cercas[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(cercas.shift());
  if (!q.fim) { q.fim = true; cercas.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); return false; } return !!window.PARADO || cercas.length < 2;
}
let ensaio = 0;
function ensaiaDobra() { if (++ensaio > 45 && ensaio % 2 && (comando.estado() === 'play' || e.jogo_dobra_pronta(jogo))) ensaio = -1; }
function quadro(dt) {
  if (buildingFirst()) return; newImage();
  subindo = 0;
  const [W, H] = lado(); if (!window.READY || ++quadros < 5) marca();
  if (window.READY && ensaio >= 0 && qs.get('dobra') !== '0' && !TESTE) ensaiaDobra();
  const t = performance.now(); try { gasta('subir', esvazia); const s = performance.now(); gasta('programa', () => e.jogo_passo(jogo, dt, W, H)); engineTime += performance.now() - s; posta?.quadro(); character.frame(dt); if (!window.READY) { if (e.jogo_numero(jogo, GAME.phase) === 3) nota('fotos'); if (e.jogo_numero(jogo, GAME.placeReady) === 1) nota('cidade'); } fase = e.jogo_numero(jogo, GAME.phase); if (som) try { som.toca(dt); } catch (x) { console.warn('som desligado', x); som = null; } } catch (x) { if (gl.isContextLost()) return perdeuPlaca(); morreu = 1; falha_('O jogo parou por um defeito. Recarrega a página.'); let trap; try { const p = (e.__blood_last_trap_ptr?.() ?? 0) >>> 0; if (p) { const v = new DataView(e.memory.buffer), q = v.getUint32(p + 8, true), n = v.getInt32(p + 12, true); trap = [v.getInt32(p, true), v.getInt32(p + 4, true)]; console.error('parou em', n > 0 && n < 500 ? str(q, n) : q, 'tipo', v.getInt32(p, true), 'expr', v.getInt32(p + 4, true)); } } finally { tel.parou(x, trap); } throw x; } custo += performance.now() - t; if (!window.READY && e.jogo_numero(jogo, GAME.placeReady) === 1 && (TESTE && !DEDO || gasta('aquecer', () => aquece(W, H))) && settled()) { window.READY = true; recovery.arrived(); dispensa(); nota('aberto'); if (T) T.rede = chegaram; if (T) import('./tempos.js?v=').then(m => m.mostra(T)); abriu(); e.jogo_abriu(jogo); if (!TESTE || qs.get('late') !== '0') programs.opened(); /* ?late=0 photographs the game as it is before they arrive */ character.ready(); poeQ(); chegou(); if (queda) painel.toast('O jogo fechou da última vez. Abri no gráfico leve.', 6); else if (recusados.length && DEDO) painel.toast('Este aparelho recusou parte dos desenhos. Na capa, toca na versão, no canto de baixo, e manda um print.', 10); setTimeout(() => placar?.para(), 20000); if (TESTE || MEDE) { $('loading').style.display = 'none'; document.documentElement.classList.add('cidade'); painel.mostra(); } else comando.chegou(); }
  if (window.READY && !livre_ && t >= nextSample) { nextSample = t + 1000; lastPlace = readPlace(); garage.track(); document.body.classList.toggle('owner', economy.cars().length > 0); }
}
function followFrameRate(fps) {
  if (!adapt) return; if (autoKey() !== autoFor) restartResolution(); const setup = `${document.body.dataset.dobra} ${autoFor}`, unusable = setup !== lastSetup || document.hidden || comando.estado() !== 'play' || soma > 2; lastSetup = setup;
  adapt(unusable ? null : rateOf60(fps, opt.limite, !dedo), soma);
}
const mostraFps = n => { if (!mede) diga(4, !opt.fps ? '' : n ? `${Math.round(n)} fps` : ditos[4] || ''); };
/** @type {{ seg: number, quadros: number, faixas: Record<string, number>, baixo?: number, partes?: number }} */
const rendeu = { seg: 0, quadros: 0, faixas: {} };
function anotaFps(seg, quadros) {
  if (TESTE || livre_ || opt.limite || !window.READY || document.hidden || comando.estado() !== 'play' || seg > 2) return;
  const r = rendeu, fps = Math.round(quadros / seg); r.seg += seg; r.quadros += quadros; r.faixas[fps] = (r.faixas[fps] || 0) + 1; r.partes = (r.partes || 0) + 1;
  if (r.seg < 10 || r.partes % 10) return; let falta = r.partes / 10, baixo = 0; for (const k of Object.keys(r.faixas).map(Number).sort((a, b) => a - b)) { baixo = k; if ((falta -= r.faixas[k]) <= 0) break; }
  r.baixo = baixo;
  guarda.set('rendeu', { fps: Math.round(r.quadros / r.seg), baixo, min: Math.max(1, Math.round(r.seg / 60)), dobra: !!document.body.dataset.dobra, q: Q, tela: `${tela.width}×${tela.height}`, versao: VERSAO });
}
const pace = createPace(), gpuTimer = remote || livre_ ? null : createGpuTimer(gl); let engineTime = 0, frameTime = 0; visit?.follow(pace.longest);
/** Unlike anotaFps it keeps the frame limit, because the settings go along with the rate. */
function recordPace(seconds, frames) {
  const gpu = gpuTimer?.read() ?? null;
  if (TESTE || livre_ || !window.READY || document.hidden || comando.estado() !== 'play' || seconds > 2) return;
  pace.add({ q: Q, scale: Math.round(nitidez), auto: Math.round(step.scale * 100), limit: opt.limite, eased: +(step.quality < Q), fold: +!!document.body.dataset.dobra }, frames / seconds, seconds, { engine: engineTime / frames, js: (frameTime - engineTime) / frames, draws: e.jogo_numero(jogo, GAME.drawCalls), gpu });
}
window.RENDEU = () => { const r = guarda.get('rendeu', null); return r ? `jogando: ${r.fps} fps em média, ${r.baixo} nos piores momentos, em ${r.min} min · quadro dobrado: ${r.dobra ? 'ligado' : 'desligado'} · gráfico ${['Leve', 'Médio', 'Bonito'][r.q]} · ${r.tela}${r.versao === VERSAO ? '' : ' · versão ' + r.versao}` : 'fps: joga um pouco e volta aqui'; };
const ASSENTA = 120; let iguais = 0, vista_ = '';
function descansa(dt) {
  const v = `${TELA.w} ${TELA.h} ${devicePixelRatio} ${escala()}`; if (comando.estado() !== 'pause' || naSala || character.isOpen() || dt > .5 || v !== vista_ || fila.length || esperam.length || faltam) { iguais = 0; vista_ = v; return false; }
  return ++iguais > ASSENTA;
}
let padRead = 0;
function gira(t) {
  requestAnimationFrame(gira); if (window.PARADO || morreu) return;
  // Before the wait for the GPU: the browser queues keys, but a gamepad button pressed and released while nobody looks is lost.
  comando.readGamepad(Math.min(.05, (t - padRead) / 1000)); padRead = t;
  if (cheia() || window.READY && !livre_ && !vez_(t, opt.limite)) return; const dt = (t - antes) / 1000; antes = t; imageTime += (dt - imageTime) * .05; const c0 = custo, began = performance.now(); comando.passo(); if (descansa(dt)) return void som?.segue(dt); gpuTimer?.begin(t); quadro(Math.max(0, dt)); gpuTimer?.end(); const js = custo - c0; medida?.(dt * 1000, js); cerca(); frameTime += performance.now() - began; soma += dt; conta++;
  if (soma > .5) { followFrameRate(conta / soma); anotaFps(soma, conta); recordPace(soma, conta); if (!mede) mostraFps(conta / soma); else diga(4, `${Math.round(conta / soma)} fps · ${Math.round(tela.width * cena)}×${Math.round(tela.height * cena)} · processador ${(custo / conta).toFixed(1)} ms · ${e.jogo_numero(jogo, GAME.drawCalls)} desenhos · ${(e.jogo_numero(jogo, GAME.triangles) / 1e6).toFixed(2)} M triângulos · wasm ${Math.round(e.memory.buffer.byteLength / 1048576)} MB`); soma = conta = custo = engineTime = frameTime = 0; }
}
const comPartes = f => import('./partes.js?v=').then(f).catch(x => { console.warn('sem benchmark', x); painel.toast('O benchmark não carregou. Tenta de novo.'); });
$('bmk').onclick = async () => { if (await pergunta({ titulo: 'Rodar o benchmark?', texto: 'O jogo recarrega, e a imagem fica errada enquanto mede. Leva uns 2 minutos.', sim: 'Rodar agora' })) comPartes(m => m.reloadPage(true)); }; $('bmu').onclick = () => comPartes(m => m.showLastResults(VERSAO)); $('bmu').hidden = !medido?.T?.length;
const entraParaMedir = () => { comando.poe('play'); e.jogo_estado(jogo, 1); };
const medeCusto = fora => custo_?.measureGpuCost({ canvas: tela, gl, version: VERSAO, renderFrame: quadro, goTo: (/** @type {[x: number, z: number, yaw: number, hour: number]} */ ...l) => e.jogo_vai(jogo, ...l), enterPlay: entraParaMedir, setScale: v => travada = v, baseScale: escala(), release: () => { if (placar) { placar.para(); placar.para = () => {}; } }, screen: fora });
if (qs.has('partes')) comPartes(m => m.measureParts({ enterPlay: entraParaMedir, e, jogo, canvas: tela, gl, version: VERSAO, onFrame: f => medida = f, enqueue: f => fila.push(f), setScale: v => travada = v, baseScale: escala(), stallCount: () => esperas, setUnlimitedQueue: v => semFila = v })); else if (interrompido) comPartes(m => m.showLastResults(VERSAO)); else if (['benchmark', 'triangulos'].includes(qs.get('custo'))) comPartes(m => medeCusto(m.createCostScreen(VERSAO, () => cena < 1 ? `cena ${Math.round(tela.width * cena)}×${Math.round(tela.height * cena)} · ` : ''))); else if (custo_) medeCusto();
if (qs.has('medir')) (qs.get('medir') === 'trancos' ? import('./bottleneck.js?v=') : import('./medir.js?v=')).then(m => m.mede({ e, jogo, tela, gl, versao: VERSAO, celular, compressor: !!compressor, cena: () => cena, ouve: f => medida = f, faz: f => fila.push(f), escala: v => travada = v, quadro, ajusta }));
if (TESTE) window.PARADO = 1, window.T = { e, gl, quadro, get jogo() { return jogo; }, get marcas() { return marcas_; }, get missing() { return programs.size; }, get photos() { return faltam; }, release: () => programs.opened(), get lojas() { return lojas; }, GAME, VEHICLE, PERSON, n: k => e.jogo_numero(jogo, k),
  // Once the game is open, the wait for the later programs draws nothing: with a GPU made of software each image takes over a second, and there are dozens of programs. The last image is there because drawing can ask for more of them.
  async pronto(prazo = 120000, antes = () => { }, late = true) {
    const open = () => window.READY && e.jogo_numero(jogo, GAME.placeReady) === 1 && e.jogo_numero(jogo, GAME.phase) === 3 && e.jogo_numero(jogo, GAME.trafficReady) === 1;
    for (let fim = Date.now() + prazo, complete = !programs.size; !open() || late && !complete;) {
      if (Date.now() > fim) throw Error(`o jogo não abriu em ${prazo / 1000} s: READY ${!!window.READY}, lugar ${e.jogo_numero(jogo, GAME.placeReady)}, fase ${e.jogo_numero(jogo, GAME.phase)}, faltam ${programs.size} programas`);
      antes(); if (!open() || !programs.size) { quadro(.05); complete = !programs.size; } await new Promise(r => setTimeout(r, 10));
    }
  } };
if (comSom) import('../js/audio.js').then(a => { audio = a; a.audio.lean = WEAK_PHONE; return ligaSom(a, e, jogo, comando.estado); }).then(s => som = s, x => console.warn('sem som', x));
abreSala(); requestAnimationFrame(gira);
