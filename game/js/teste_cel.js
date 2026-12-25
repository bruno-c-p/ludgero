// Teste no celular: abre com ?teste. Carrega o jogo, passa sozinho por cinco lugares e mostra um quadro para fotografar. Não faz parte do jogo; só é baixado quando pedido.
// O navegador do celular fecha a página sem avisar quando a memória acaba. Por isso cada etapa fica anotada no aparelho: se a página voltar sem ter terminado, o quadro diz onde ela parou.
import { VERSAO } from './versao.js'; import { toque } from './efeitos.js';
const K = 'gtasl_teste', $ = document, agora = () => Math.round(performance.now()), le = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
// ?teste&dois: no fim passa sozinho para a versão em Blood, que mede os mesmos lugares com os mesmos pontos e mostra as duas numa tabela (blood/medir.js)
const DOIS = new URLSearchParams(location.search).has('dois'), PARTES = !DOIS || new URLSearchParams(location.search).has('partes'),
  // solta a placa e troca de página sem guardar esta: com o "voltar" pronto, o Safari ficaria com os dois jogos na memória
  segue = async gl => { indo = 1; gl?.getExtension('WEBGL_lose_context')?.loseContext(); await new Promise(r => setTimeout(r, gl ? 1500 : 0)); location.replace('./blood/?medir&dois&mudo&q=1&escala=' + 1.35 * .5 / Math.min(2, devicePixelRatio)); };
let D = null, caixa = null, indo = 0; const grava = () => { if (indo) return; D.ms = agora(); try { localStorage.setItem(K, JSON.stringify(D)); } catch { } };
function mostra(titulo, linhas, botao, junto) { // junto: letra menor e duas colunas com o celular deitado, para caber num print só
  if (!caixa) { caixa = $.createElement('div'); caixa.style.cssText = 'position:fixed;inset:0;z-index:999;background:#0b0f14;color:#fff;font:15px/1.45 system-ui,sans-serif;padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 14px max(18px,env(safe-area-inset-left));overflow:auto;-webkit-user-select:text;user-select:text'; $.body.append(caixa); }
  const h = $.createElement('div'); h.style.cssText = 'font-size:20px;font-weight:700;margin-bottom:6px'; h.textContent = titulo; const p = $.createElement('pre'); p.style.cssText = 'white-space:pre-wrap;margin:0 0 12px;' + (junto ? `font:12px/1.4 system-ui,sans-serif;columns:${innerWidth > innerHeight ? 2 : 1};column-gap:18px` : 'font:inherit'); p.textContent = linhas.join('\n'); caixa.replaceChildren(h, p);
  if (botao) { const b = $.createElement('button'); b.textContent = botao[0]; b.style.cssText = 'font:inherit;padding:10px 18px;border:0;border-radius:8px;background:#fff;color:#000'; b.addEventListener('click', botao[1]); caixa.append(b); }
}
const aparelho = () => `${(/OS (\d+[_.]\d+)/.exec(navigator.userAgent) || /Android [\d.]+/.exec(navigator.userAgent) || [''])[0].replace('_', '.')} · tela ${innerWidth}×${innerHeight} · ${devicePixelRatio}x`;
// antes de carregar. Se a tentativa passada morreu no meio, mostra o que ela anotou e espera um toque para tentar de novo
export async function comeca(q) {
  performance.setResourceTimingBufferSize?.(5000);
  const v = le(); if (v && !v.fim) { D = v; await new Promise(r => mostra('A página fechou sozinha', [`Parou em: ${v.etapa} (etapa ${v.n}), aos ${(v.ms / 1000).toFixed(0)} s`, ...v.cenas, ...v.avisos, v.aparelho, `qualidade ${v.q}`, '', 'Manda um print deste quadro.'], DOIS ? ['Seguir para a versão em Blood', () => { D.fim = 1; D.caiu = `fechou sozinho em: ${v.etapa}, aos ${(v.ms / 1000).toFixed(0)} s`; grava(); segue(); }] : ['Testar de novo', () => { caixa.remove(); caixa = null; r(); }])); }
  D = { n: 0, etapa: 'começo', q, aparelho: aparelho(), cenas: [], avisos: [], tab: [], pesa: [], fim: 0 }; grava(); addEventListener('error', e => { D.avisos.push('erro: ' + String(e.message).slice(0, 90)); grava(); });
}
const TEMPO = [[0, '']]; export const marca = t => { TEMPO.push([agora(), t]); D.n++; D.etapa = t; grava(); };
const LUGARES = [['praça de dia', 41, 48, -.84, 15], ['praça à noite', 41, 48, -.84, 22], ['avenida à noite', 60, -85, 2, 22], ['bairro à noite', -123.1, -429.7, .88, 22], ['andando à noite', 41, 48, -.84, 22, 1]];
const espera = s => new Promise(r => setTimeout(r, s * 1000));
// o tempo em que o navegador ficou sem desenhar não conta
const quadros = s => new Promise(r => { const l = []; let a = performance.now(), d = 0; requestAnimationFrame(function f(t) { if (t > a && t - a < 5000) { l.push(t - a); d += t - a; } a = t; if (d < s * 1000) requestAnimationFrame(f); else r(l.slice(2)); }); });
// com a janela coberta, a aba escondida ou a tela apagada o navegador para de desenhar, e o teste espera calado. Aqui ele diz por que parou e anota quanto tempo ficou assim
function vigia() {
  let t = performance.now(), parou = 0, anda = 1; requestAnimationFrame(function f() { t = performance.now(); if (parou) { D.avisos.push(`ficou ${Math.round((t - parou) / 1000)} s sem desenhar em: ${D.etapa}`); parou = 0; caixa?.remove(); caixa = null; grava(); } if (anda) requestAnimationFrame(f); });
  const i = setInterval(() => { if (parou || performance.now() - t < 5000) return; parou = t; mostra('O teste está parado', ['O navegador parou de desenhar a página há mais de 5 segundos.', 'Deixa esta janela na frente, com a tela acesa, que o teste continua sozinho.', '', `Parou em: ${D.etapa}`]); }, 1000);
  return () => { anda = 0; clearInterval(i); };
}
// O que pesa: no mesmo lugar, com a resolução travada, desliga uma coisa de cada vez e mede o quadro. A primeira medida se repete no fim: se ela mudou, foi o aparelho que esquentou.
// Cada item liga a mudança e devolve como desfazer
function partes(T) {
  const { R, post, ritmo, size, G, TAPA, PREVIA } = T, sc = G.sc, M = R.shadowMap, S = post.sol.shadow, troca = (o, k, v) => { const tem = Object.hasOwn(o, k), a = o[k]; o[k] = v; return () => { if (tem) o[k] = a; else delete o[k]; }; };
  const some = re => { const l = []; sc.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material) || !o.layers.mask) return; if (re.test(o.material.customProgramCacheKey())) { l.push([o, o.layers.mask]); o.layers.mask = 0; } }); return () => { for (const [o, m] of l) o.layers.mask = m; }; };
  const escala = v => { const a = ritmo.escala; ritmo.escala = v; size(); return () => { ritmo.escala = a; size(); }; }, amostras = v => { const t = post.rt, a = t.samples; t.samples = v; t.dispose(); return () => { t.samples = a; t.dispose(); }; };
  return [['tudo ligado', () => () => { }], ['sombra refeita todo quadro', () => troca(S, 'guarda', false)], ['sombra num passe só', () => troca(S, 'passe', true)], [(TAPA.liga ? 'com' : 'sem') + ' o que está tapado', () => troca(TAPA, 'liga', !TAPA.liga)], [`folha em ${PREVIA.liga ? 'uma passada' : 'duas passadas'}`, () => { const a = PREVIA.liga; PREVIA.troca(!a); return () => PREVIA.troca(a); }], ['sombra parada', () => troca(M, 'autoUpdate', false)], ['sem brilho e oclusão', () => { const p = post.pass, fora = new Set([post.mao, post.mbl, post.mdn, post.mup]); return troca(post, 'pass', function (m, ...x) { if (!fora.has(m)) p.call(this, m, ...x); }); }],
    ['sem suavizar bordas', () => amostras(0)], ['imagem cheia, 4 vezes os pontos', () => escala(1)], ['um quarto dos pontos', () => escala(ritmo.escala * .5)], ['sem mato e árvore', () => some(/^k(arv|imp|capim|folha|caidas|tapete|pcfol|pqtufo)/)], ['sem casas', () => some(/^k(bld|fachada)/)], ['sem chão e ruas', () => some(/^k(terr|p_|aterro)/)],
    ['cena sem desenhar', () => troca(R, 'renderBufferDirect', (c, s, g, m, o) => { if (o.isLote) o.nf = 0; })], ['só o jogo, sem imagem', () => troca(post, 'render', () => { })], ['tudo ligado de novo', () => () => { }]];
}
export async function roda(T, soma) {
  const abriu = agora(), rede = performance.getEntriesByType('resource'), etapas = [...TEMPO.slice(1), [abriu, 'primeiro desenho']].map(([t, n], i) => (n.startsWith('carreg') ? '' : n + ' ') + ((t - TEMPO[i][0]) / 1000).toFixed(1).replace('.0', '')).join(', '), { P, I, sky, R, G, keys, ritmo } = T, JS = [], q0 = ritmo.quadro; ritmo.quadro = function (dt, js, piso) { JS.push(js * 1000); return q0.call(this, dt, js, piso); }; /* JS: quanto de cada quadro foi do processador */
  R.domElement.addEventListener('webglcontextlost', () => { D.avisos.push('a placa de vídeo reiniciou em: ' + D.etapa); grava(); });
  if (toque && !new URLSearchParams(location.search).has('previa')) T.PREVIA.troca(false); // no celular o jogo começa sem ela
  T.resume(); T.ui.toggleMap(false); const chega = vigia();
  for (const [nome, x, z, yaw, hora, anda] of LUGARES) {
    marca(nome); sky.hour = hora; if (P.car) P.exit(1); P.x = x; P.z = z; P.y = T.WW.ground(x, z, T.WW.H(x, z) + 2); P.vx = P.vy = P.vz = 0; I.yaw = yaw; I.pitch = -.12; await espera(DOIS ? 3 : 5); keys.KeyW = keys.ShiftLeft = anda ? 1 : 0; JS.length = 0; const l = await quadros(DOIS ? 4 : 6), m = [...JS].sort((a, b) => a - b)[JS.length >> 1] || 0; keys.KeyW = keys.ShiftLeft = 0;
    if (!l.length) { D.cenas.push(nome + ': nenhum quadro'); continue; } const o = [...l].sort((a, b) => a - b); D.tab.push([nome, 1000 * l.length / l.reduce((a, b) => a + b), o[o.length * .95 | 0], m]); D.cenas.push(`${nome}: ${(1000 * l.length / l.reduce((a, b) => a + b)).toFixed(1).replace('.', ',')} fps · 95% até ${Math.round(o[o.length * .95 | 0])} ms · processador ${m.toFixed(1).replace('.', ',')} · ${T.post.stats?.[0]} des.`); grava();
  }
  const P0 = [], [, x, z, yaw, hora] = LUGARES[3]; Object.assign(P, { x, z, y: T.WW.ground(x, z, T.WW.H(x, z) + 2), vx: 0, vy: 0, vz: 0 }); I.yaw = yaw; sky.hour = hora; await espera(4); const fixa = ritmo.fixa; ritmo.fixa = 1;
  for (const [nome, liga] of PARTES ? partes(T) : []) { marca('medindo: ' + nome); const volta = liga(); await espera(1); JS.length = 0; const l = await quadros(DOIS ? 2 : 3); volta(); const m = JS.reduce((a, b) => a + b, 0) / (JS.length || 1); /* média, porque o Safari arredonda cada quadro para 1 ms */ D.pesa.push([nome, l.reduce((a, b) => a + b, 0) / (l.length || 1), m]); P0.push(`${nome}: ${(l.reduce((a, b) => a + b, 0) / (l.length || 1)).toFixed(1).replace('.', ',')} ms · processador ${m.toFixed(1).replace('.', ',')}`); }
  ritmo.fixa = fixa; D.cenas.push('', 'O que pesa, no bairro à noite:', ...P0); grava();
  chega(); ritmo.quadro = q0; D.fim = 1; D.etapa = 'fim'; grava(); T.pause?.();
  D.abriu = abriu; D.abre = etapas; D.versao = `${location.host.split('.')[0]} ${VERSAO} · ${G.rw}×${G.rh}`; grava(); if (DOIS) { await segue(T.R.getContext()); return; }
  mostra('Teste completo', [`Abriu em ${(abriu / 1000).toFixed(0)} s, sem fechar`, ...D.cenas, `abertura por etapa, em segundos: ${etapas} · último arquivo aos ${(Math.max(0, ...rede.map(e => e.responseEnd)) / 1000).toFixed(0)} s, ${rede.length} arquivos`, soma.n ? `texturas comprimidas: ${soma.n}, de ${Math.round(soma.antes / 1048576)} para ${Math.round(soma.depois / 1048576)} MB, em ${(soma.ms / 1000).toFixed(1)} s` : 'texturas sem compressão', ...D.avisos, `${location.host.split('.')[0]} · versão ${VERSAO} · ${D.aparelho} · ${G.rw}×${G.rh} · qualidade ${D.q}`, 'Manda um print deste quadro.'], ['Jogar', () => { location.search = ''; }], 1);
}
