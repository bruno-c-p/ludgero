// Medição no celular: abre com ?medir. Passa sozinho por sete cenas e mostra um quadro que cabe num print. Só é baixado quando pedido.
// O navegador do celular fecha a página calado quando a memória acaba: cada etapa fica anotada no aparelho, e se a página voltar sem ter terminado o quadro diz onde parou.
const K = 'gtasl_blood_medir', agora = () => performance.now(), espera = s => new Promise(r => setTimeout(r, s * 1000)), v1 = x => x.toFixed(1).replace('.', ',');
const guarda = d => { try { localStorage.setItem(K, JSON.stringify(d)); } catch { } }, le = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
let caixa = null; const fecha = () => { caixa?.remove(); caixa = null; };
function mostra(titulo, linhas, botao) {
  fecha(); caixa = document.createElement('div'); caixa.style.cssText = 'position:fixed;inset:0;z-index:9;background:#0b0f14;overflow:auto;font:13px/1.45 system-ui,sans-serif;padding:max(12px,env(safe-area-inset-top)) calc(16px + var(--r)) 12px calc(16px + var(--l))';
  const h = document.createElement('div'), t = document.createElement('table'); h.textContent = titulo; h.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:6px'; t.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums'; caixa.append(h, t);
  for (const l of linhas) { const r = t.insertRow(); if (typeof l === 'string') { const c = r.insertCell(); c.colSpan = 9; c.textContent = l; c.style.paddingTop = '4px'; } else l.forEach((s, i) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = 'padding:1px 16px 1px 0;' + (i ? 'text-align:right' : ''); }); }
  if (botao) { const b = document.createElement('button'); b.type = 'button'; b.textContent = botao[0]; b.style.cssText = 'width:auto;height:40px;border-radius:4px;padding:0 18px;margin-top:10px;font-size:15px'; b.onclick = botao[1]; caixa.append(b); } document.body.append(caixa);
}
// nome, x, z, para onde olha, hora e o que fazer. A primeira se repete no fim: se piorou, foi o aparelho que esquentou
const CENAS = [['praça de dia', 41, -28, 1.4, 15], ['praça à noite', 41, -28, 1.4, 22], ['avenida à noite', 60, -85, 2, 22], ['bairro à noite', -123.1, -429.7, .88, 22], ['correndo na praça', 41, 48, 2.3, 15, 'corre'], ['dirigindo o Fusca', 60, -37, 1.4, 15, 'dirige'], ['praça na chuva', 41, -28, 1.4, 15, 'chuva'], ['praça de dia, no fim', 41, -28, 1.4, 15]];
const CAB = ['cena', 'fps', 'quadro médio', '95% até', 'pior', 'processador', 'resolução'];

// ?dois: vem do ?teste&dois do jogo atual (js/teste_cel.js), que deixou os números dele guardados. Mede os mesmos lugares com os mesmos pontos na tela e mostra os dois juntos
const DOIS = new URLSearchParams(location.search).has('dois'), IGUAIS = [['praça de dia', 41, 48, -.84, 15], ['praça à noite', 41, 48, -.84, 22], ['avenida à noite', 60, -85, 2, 22], ['bairro à noite', -123.1, -429.7, .88, 22], ['andando à noite', 41, 48, -.84, 22, 'corre']];
function juntos(d, caiu) {
  let A = null; try { A = JSON.parse(localStorage.getItem('gtasl_teste')); } catch { } A ||= { tab: [], pesa: [], avisos: [] }; const t = A.tab || [], pesa = A.pesa || [], cheia = pesa.find(p => p[0].startsWith('imagem cheia')), n0 = x => String(Math.round(x));
  fecha(); caixa = document.createElement('div'); caixa.style.cssText = `font-size:${TELA.w < 480 ? 9.5 : 11.5}px;` + 'position:fixed;inset:0;z-index:99;background:#0b0f14;color:#fff;overflow:auto;line-height:1.35;font-family:system-ui,sans-serif;padding:8px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left));display:flex;flex-wrap:wrap;gap:4px 22px;align-content:flex-start';
  const quadro = (cab, linhas) => { const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums;align-self:flex-start'; for (const [i, l] of [cab, ...linhas].entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 .8em 0 0;white-space:nowrap;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); } return q; };
  const a = i => { const l = i < 5 ? t[i] : cheia && [0, 1000 / cheia[1], 0, cheia[2]]; return l ? [v1(l[1]), l[2] ? n0(l[2]) : '', v1(l[3])] : ['', '', '']; }, b = i => d.tab[i] ? [v1(d.tab[i][1]), n0(d.tab[i][2]), v1(d.tab[i][3])] : ['', '', ''];
  const texto = l => { const p = document.createElement('div'); p.style.cssText = 'white-space:pre-wrap;margin-top:5px;max-width:400px'; p.textContent = l.filter(Boolean).join('\n'); return p; }, esq = document.createElement('div');
  esq.append(quadro(['fps · 95% até (ms) · processador (ms)', 'atual', '', '', 'Blood', '', ''], IGUAIS.map((c, i) => [c[0], ...a(i), ...b(i)])), texto([A.caiu && 'O jogo atual ' + A.caiu, caiu && 'A versão em Blood ' + caiu, `Abriu em ${A.abriu ? v1(A.abriu / 1000) : '?'} s o atual e ${d.abriu ? v1(d.abriu / 1000) : '?'} s a Blood`, A.abre && 'Etapas do atual: ' + A.abre, ...A.avisos || [], ...d.avisos, `Atual: ${A.versao || '?'}`, `${d.aparelho} · ${d.pontos || ''}`, 'Manda um print deste quadro.']));
  const jogar = document.createElement('button'); jogar.type = 'button'; jogar.textContent = 'Jogar'; jogar.style.cssText = 'position:static;width:auto;height:34px;border-radius:4px;padding:0 16px;margin-top:6px;font-size:14px;background:#fff;color:#000;border:0'; jogar.onclick = () => { location.href = '../'; }; esq.append(jogar);
  caixa.append(esq); if (pesa.length) caixa.append(quadro(['o que pesa no atual, bairro à noite', 'quadro', 'proc.'], pesa.map(p => [p[0], v1(p[1]), v1(p[2])]))); document.body.append(caixa);
}

export async function mede({ e, jogo, tela, gl, versao, celular, compressor, ouve, faz, cena, escala }) {
  const n = k => e.jogo_numero(jogo, k), na = f => new Promise(r => faz(() => { f(); r(); })), tecla = (k, s) => na(() => e.jogo_tecla(jogo, k, s)), ua = navigator.userAgent;
  const aparelho = `${((/OS (\d+[_.]\d+)/.exec(ua) || /Android [\d.]+/.exec(ua) || [navigator.platform])[0]).replace('_', '.')} · tela ${TELA.w}×${TELA.h} · ${devicePixelRatio}x · Blood ${versao}${celular ? ' · versão leve' : ''}`;
  const velho = le(); if (velho && !velho.fim && DOIS) { guarda({ ...velho, fim: 1 }); juntos(velho, `fechou sozinha em: ${velho.etapa}, aos ${Math.round(velho.ms / 1000)} s`); return; }
  if (velho && !velho.fim) { guarda({ ...velho, fim: 1 }); await new Promise(r => mostra('A página fechou sozinha', [`Parou em: ${velho.etapa}, aos ${Math.round(velho.ms / 1000)} s`, CAB, ...velho.cenas, ...velho.avisos, velho.aparelho, 'Manda um print deste quadro.'], ['Medir de novo', () => { fecha(); r(); }])); }
  const d = { fim: 0, etapa: 'abrindo a cidade', ms: 0, cenas: [], tab: [], avisos: [], aparelho }, anota = t => { if (t) d.etapa = t; d.ms = agora(); guarda(d); }; anota(); const bate = setInterval(anota, 2000);
  addEventListener('error', x => { d.avisos.push('erro: ' + String(x.message).slice(0, 90)); anota(); }); tela.addEventListener('webglcontextlost', () => { d.avisos.push('a placa de vídeo reiniciou em: ' + d.etapa); anota(); }); document.addEventListener('visibilitychange', () => document.hidden && d.avisos.push('a página ficou escondida em: ' + d.etapa));
  try { await navigator.wakeLock?.request('screen'); } catch { /* sem isso a tela pode apagar */ }
  while (!window.READY) await espera(.1); const abriu = d.abriu = agora(), rede = performance.getEntriesByType('resource');
  const quadros = s => new Promise(r => { const l = [], c = []; let t = 0; ouve((dt, js) => { t += dt; if (dt < 5000) { l.push(dt); c.push(js); } if (t > s * 1000) { ouve(null); r([l, c]); } }); });
  for (const [nome, x, z, yaw, hora, jeito] of DOIS ? IGUAIS : CENAS) {
    anota(nome); if (jeito === 'dirige') { await na(() => e.jogo_vai(jogo, n(11) + 1.5, n(12), 0, hora)); await tecla(6, 1); await tecla(6, 0); await na(() => { e.jogo_poe(jogo, x, z, yaw); }); } else await na(() => e.jogo_vai(jogo, x, z, yaw, hora));
    if (jeito === 'chuva') { await tecla(10, 1); await tecla(10, 0); }
    for (let i = 0; i < 100 && (await espera(.1), n(0) !== 1); i++); await espera(jeito === 'chuva' ? 5 : DOIS ? 2 : 3);
    if (jeito === 'cheia') { escala(1.35 / Math.min(2, devicePixelRatio)); await espera(1); }
    if (jeito) { if (jeito !== 'chuva' && jeito !== 'cheia') await tecla(0, 1); if (jeito === 'corre') await tecla(4, 1); } const [l, c] = await quadros(DOIS ? 4 : 6); if (jeito) { await tecla(0, 0); await tecla(4, 0); } if (jeito === 'chuva') { await tecla(10, 1); await tecla(10, 0); }
    if (jeito === 'dirige' && n(7)) d.avisos.push('o Fusca não saiu do lugar'); if (jeito === 'dirige') { await tecla(6, 1); await tecla(6, 0); }
    const o = [...l].sort((a, b) => a - b), m = l.reduce((a, b) => a + b, 0) / l.length; d.tab.push([nome, 1000 / m, o[o.length * .95 | 0], c.reduce((a, b) => a + b, 0) / c.length]); d.pontos ||= `${tela.width}×${tela.height}`; d.cenas.push([nome, v1(1000 / m), v1(m) + ' ms', Math.round(o[o.length * .95 | 0]) + ' ms', Math.round(o.at(-1)) + ' ms', v1(c.reduce((a, b) => a + b, 0) / c.length) + ' ms', `${Math.round(tela.width * cena())}×${Math.round(tela.height * cena())}`]); anota();
  }
  clearInterval(bate); d.fim = 1; anota('fim');
  if (DOIS) { juntos(d); return; }
  mostra('Medição completa', [CAB, ...d.cenas, `Abriu em ${v1(abriu / 1000)} s, ${rede.length} arquivos · ficou aberto ${Math.round(agora() / 1000)} s sem fechar · memória do jogo ${Math.round(e.memory.buffer.byteLength / 1048576)} MB · fotos ${compressor ? 'comprimidas' : 'sem compressão'}`, ...d.avisos, aparelho, 'Manda um print deste quadro.'], ['Jogar', () => { location.search = ''; }]);
}
