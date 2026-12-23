// Teste no celular: abre com ?teste. Carrega o jogo, passa sozinho por cinco lugares e mostra um quadro para fotografar. Não faz parte do jogo; só é baixado quando pedido.
// O navegador do celular fecha a página sem avisar quando a memória acaba. Por isso cada etapa fica anotada no aparelho: se a página voltar sem ter terminado, o quadro diz onde ela parou.
const K = 'gtasl_teste', $ = document, agora = () => Math.round(performance.now()), le = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
let D = null, caixa = null; const grava = () => { D.ms = agora(); try { localStorage.setItem(K, JSON.stringify(D)); } catch { } };
function mostra(titulo, linhas, botao) {
  if (!caixa) { caixa = $.createElement('div'); caixa.style.cssText = 'position:fixed;inset:0;z-index:999;background:#0b0f14;color:#fff;font:15px/1.45 system-ui,sans-serif;padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 14px max(18px,env(safe-area-inset-left));overflow:auto;-webkit-user-select:text;user-select:text'; $.body.append(caixa); }
  const h = $.createElement('div'); h.style.cssText = 'font-size:20px;font-weight:700;margin-bottom:6px'; h.textContent = titulo; const p = $.createElement('pre'); p.style.cssText = 'font:inherit;white-space:pre-wrap;margin:0 0 12px'; p.textContent = linhas.join('\n'); caixa.replaceChildren(h, p);
  if (botao) { const b = $.createElement('button'); b.textContent = botao[0]; b.style.cssText = 'font:inherit;padding:10px 18px;border:0;border-radius:8px;background:#fff;color:#000'; b.addEventListener('click', botao[1]); caixa.append(b); }
}
const aparelho = () => `${(/OS (\d+[_.]\d+)/.exec(navigator.userAgent) || /Android [\d.]+/.exec(navigator.userAgent) || [''])[0].replace('_', '.')} · tela ${innerWidth}×${innerHeight} · ${devicePixelRatio}x`;
// antes de carregar. Se a tentativa passada morreu no meio, mostra o que ela anotou e espera um toque para tentar de novo
export async function comeca(q) {
  const v = le(); if (v && !v.fim) { D = v; await new Promise(r => mostra('A página fechou sozinha', [`Parou em: ${v.etapa} (etapa ${v.n}), aos ${(v.ms / 1000).toFixed(0)} s`, ...v.cenas, ...v.avisos, v.aparelho, `qualidade ${v.q}`, '', 'Manda um print deste quadro.'], ['Testar de novo', () => { caixa.remove(); caixa = null; r(); }])); }
  D = { n: 0, etapa: 'começo', q, aparelho: aparelho(), cenas: [], avisos: [], fim: 0 }; grava(); addEventListener('error', e => { D.avisos.push('erro: ' + String(e.message).slice(0, 90)); grava(); });
}
export const marca = t => { D.n++; D.etapa = t; grava(); };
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
export async function roda(T, soma) {
  const abriu = agora(), { P, I, sky, R, G, keys, ritmo } = T, JS = [], q0 = ritmo.quadro; ritmo.quadro = function (dt, js, piso) { JS.push(js * 1000); return q0.call(this, dt, js, piso); }; /* JS: quanto de cada quadro foi do processador */
  R.domElement.addEventListener('webglcontextlost', () => { D.avisos.push('a placa de vídeo reiniciou em: ' + D.etapa); grava(); });
  T.resume(); T.ui.toggleMap(false); const chega = vigia();
  for (const [nome, x, z, yaw, hora, anda] of LUGARES) {
    marca(nome); sky.hour = hora; if (P.car) P.exit(1); P.x = x; P.z = z; P.y = T.WW.ground(x, z, T.WW.H(x, z) + 2); P.vx = P.vy = P.vz = 0; I.yaw = yaw; I.pitch = -.12; await espera(5); keys.KeyW = keys.ShiftLeft = anda ? 1 : 0; JS.length = 0; const l = await quadros(6), m = [...JS].sort((a, b) => a - b)[JS.length >> 1] || 0; keys.KeyW = keys.ShiftLeft = 0;
    if (!l.length) { D.cenas.push(nome + ': nenhum quadro'); continue; } const o = [...l].sort((a, b) => a - b); D.cenas.push(`${nome}: ${(1000 * l.length / l.reduce((a, b) => a + b)).toFixed(1).replace('.', ',')} fps · 95% dos quadros até ${Math.round(o[o.length * .95 | 0])} ms · processador ${m.toFixed(1).replace('.', ',')} ms · ${G.rw}×${G.rh} · ${T.Quadras.conta().malhas} malhas de casas`); grava();
  }
  chega(); ritmo.quadro = q0; D.fim = 1; D.etapa = 'fim'; grava(); T.pause?.();
  mostra('Teste completo', [`Abriu em ${(abriu / 1000).toFixed(0)} s, sem fechar`, ...D.cenas, soma.n ? `texturas comprimidas: ${soma.n}, de ${Math.round(soma.antes / 1048576)} para ${Math.round(soma.depois / 1048576)} MB, em ${(soma.ms / 1000).toFixed(1)} s` : 'texturas sem compressão', ...D.avisos, D.aparelho, `qualidade ${D.q}`, '', 'Manda um print deste quadro.'], ['Jogar', () => { location.search = ''; }]);
}
