const VISTA = 'ludgero_tel_v_', EVENTO = 'ludgero_tel_e_', SESSAO = 'ludgero_tel_s_', DESTINO = '/telemetria/eventos';
const HORA = 3600e3, VALE = 14 * 24 * HORA, BATIDA = 5000, CALADA = 60e3, GUARDADOS = 20, POR_PAGINA = 6, POR_LOTE = 10, ENVIOS = 10, MB = 1048576;
const ERROS = new Set(['Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'AbortError', 'NetworkError', 'SecurityError', 'InvalidStateError', 'NotAllowedError', 'QuotaExceededError', 'RuntimeError', 'CompileError', 'LinkError']);
const MOTIVOS = [['memoria', /out of memory|allocation failed|could not allocate/i], ['limites', /out of bounds/i], ['pilha', /call stack|too much recursion/i], ['divisao', /(divide|division) by zero/i], ['inalcancavel', /unreachable/i], ['indireta', /indirect call|table index|signature/i], ['webgl', /webgl/i], ['rede', /fetch|network|load failed|importing a module/i]];

const novo = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const chaves = p => Object.keys(localStorage).filter(k => k.startsWith(p));
const leia = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const poe = (k, d) => localStorage.setItem(k, JSON.stringify(d)), tira = k => localStorage.removeItem(k);
const inteiro = (v, max) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : null;
const seguro = f => (...a) => { try { f(...a); } catch { } };

function lugar(pilha) {
  const funcoes = [];
  for (const l of pilha.split('\n')) {
    const w = /wasm-function\[(\d{1,7})\]/.exec(l); if (w && funcoes.push(w[1]) < 4) continue; if (funcoes.length) break;
    const i = l.indexOf(location.origin + '/'), m = i >= 0 && /\/([a-z0-9_-]{1,32}\.js)(?:\?[^:\s)]*)?:(\d{1,7})/.exec(l.slice(i)); if (m) return m[1] + ':' + m[2];
  }
  return funcoes.length ? 'jogo.wasm:' + funcoes.join('<') : null;
}
function descreve(x, arquivo = '') {
  const pilha = typeof x?.stack === 'string' ? x.stack : '', onde = lugar(pilha) || lugar(arquivo);
  if (!onde && (!(x instanceof Error) || /-extension:\/\//.test(pilha + arquivo))) return null;
  const W = WebAssembly, texto = String(x?.message ?? '');
  return { tipo: [W.RuntimeError, W.CompileError, W.LinkError].some(c => x instanceof c) ? 'wasm' : 'js', erro: ERROS.has(x?.name) ? x.name : 'outro', motivo: MOTIVOS.find(([, r]) => r.test(texto))?.[0] || 'outro', onde };
}

/** `pode` diz, a cada vez, se a pessoa deixa coletar: sem isso nada é guardado nem enviado. While `maySend` is false, events are stored and wait. */
export function liga({ versao, diz, ambiente = {}, pode = () => true, maySend = () => true }) {
  const grava = (k, d) => { if (pode()) poe(k, d); };
  const sessao = { id: novo(), em: Date.now() }; let contada = false;
  const feitos = new Set(), tratados = new WeakSet(); let vista = null, acabou = false, desligada = false, enviando = false, envios = 0, faltas = 0, relogio = 0;
  const ficha = (id, tipo, mais) => {
    let d = {}; try { d = diz(); } catch { }
    return {
      id, tipo, versao, parou: 0, etapa: d.etapa || 'baixando', fase: d.fase ?? null, seg: inteiro(performance.now() / 1000, 604800), aparelho: d.aparelho || null, q: d.q ?? null, erro: null, motivo: null, onde: null, trap: null, expr: null,
      fps: inteiro(d.fps, 1000), baixo: inteiro(d.baixo, 1000), wasm: inteiro(d.wasm, 65536), heap: inteiro(performance.memory?.usedJSHeapSize / MB, 65536), placa: inteiro(d.placa, 65536), pico: inteiro(d.pico, 65536), ...mais, ...ambiente, sessao, em: Date.now(),
    };
  };
  const enfileira = (fila, d) => {
    const cheias = chaves(fila).map(k => [k, leia(k)?.em || 0]).sort((a, b) => a[1] - b[1]); for (const [k] of cheias.slice(0, Math.max(0, cheias.length - GUARDADOS + 1))) tira(k);
    grava(fila + d.id, d);
  };
  const anota = (tipo, mais) => {
    const igual = [tipo, mais.erro, mais.motivo, mais.onde].join(); if (feitos.has(igual) && !mais.parou || feitos.size >= POR_PAGINA && !mais.parou) return; feitos.add(igual);
    enfileira(EVENTO, ficha(novo(), tipo, mais)); agenda(0);
  };

  const bate = seguro(() => { if (vista?.minha && !document.hidden) grava(VISTA + vista.id, ficha(vista.id, 'encerrou')); });
  const abre = seguro(() => {
    if (vista || acabou || document.hidden) return;
    if (!contada && pode()) { contada = true; enfileira(SESSAO, { ...sessao, versao, ...ambiente }); agenda(0); }
    const v = vista = { id: novo(), minha: false, solta: null };
    if (!navigator.locks) { v.minha = true; return bate(); }
    navigator.locks.request(VISTA + v.id, () => { if (vista !== v) return; v.minha = true; bate(); return new Promise(ok => v.solta = ok); }).catch(() => { });
  });
  const fecha = seguro(() => { const v = vista; if (!v) return; vista = null; try { tira(VISTA + v.id); } finally { v.solta?.(); } });
  const recolhe = async () => {
    const achadas = chaves(VISTA), presas = navigator.locks && new Set((await navigator.locks.query()).held.map(l => l.name));
    for (const k of achadas) {
      const d = leia(k); if (presas ? presas.has(k) : d && Date.now() - d.em < CALADA) continue;
      if (d) enfileira(EVENTO, d); tira(k);
    }
    agenda(0);
  };

  const agenda = ms => { clearTimeout(relogio); if (!desligada && envios < ENVIOS) relogio = setTimeout(() => envia().catch(() => { }), ms); };
  async function envia() {
    if (enviando || desligada || !pode() || navigator.onLine === false) return; if (!maySend()) return agenda(1000); const agora = Date.now(), fila = [], horas = em => Math.max(0, Math.floor(agora / HORA) - Math.floor(em / HORA));
    for (const k of [...chaves(SESSAO), ...chaves(EVENTO)]) { const d = leia(k); if (d && agora - d.em < VALE) fila.push([k, d]); else tira(k); }
    const lote = fila.slice(0, POR_LOTE); if (!lote.length) return; enviando = true; envios++; let status = 0;
    try {
      const sessoes = lote.filter(([k]) => k.startsWith(SESSAO)).map(([, { em, ...d }]) => ({ ...d, atraso: horas(em) }));
      const eventos = lote.filter(([k]) => k.startsWith(EVENTO)).map(([, { em, sessao: s, ...d }]) => ({ ...d, atraso: Math.max(0, Math.floor((agora - em) / HORA)), sessao: s && agora - s.em < VALE ? { id: s.id, atraso: horas(s.em) } : null }));
      status = (await fetch(DESTINO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 2, sessoes, eventos }), credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true, priority: 'low', signal: AbortSignal.timeout?.(8000) })).status;
    } catch { } finally { enviando = false; }
    if (!status || status === 429 || status >= 500) { if (faltas < 3) agenda(60e3 * 2 ** faltas++); return; }
    faltas = 0; desligada = status === 404 || status === 403; for (const [k] of desligada ? fila : lote) tira(k); if (chaves(SESSAO).length || chaves(EVENTO).length) agenda(1000);
  }

  const acaba = () => { acabou = true; fecha(); };
  const tel = {
    erro: seguro(v => {
      const x = v.type === 'unhandledrejection' ? v.reason : v.error; if (x && typeof x === 'object') { if (tratados.has(x)) return; tratados.add(x); }
      const d = descreve(x, v.filename ? `${v.filename}:${v.lineno}` : ''); if (d) { const { tipo, ...mais } = d; anota(tipo, mais); }
    }),
    parou: seguro((x, trap) => { if (x && typeof x === 'object') tratados.add(x); const { tipo, ...mais } = descreve(x) || { tipo: 'js', erro: 'outro', motivo: 'outro' }; try { anota(tipo, { ...mais, trap: trap?.[0] ?? null, expr: trap?.[1] ?? null, parou: 1 }); } finally { acaba(); } }),
    perdeu: seguro(atras => { try { anota(atras ? 'placa_fundo' : 'placa', { parou: atras ? 0 : 1 }); } finally { acaba(); } }),
  };
  seguro(() => {
    abre(); setInterval(bate, BATIDA); addEventListener('pagehide', fecha); addEventListener('pageshow', abre); addEventListener('visibilitychange', () => document.hidden ? fecha() : abre()); addEventListener('online', () => agenda(0));
    const junta = () => recolhe().catch(() => { }); junta(); if (!navigator.locks) setTimeout(junta, CALADA + BATIDA);
  })();
  return tel;
}
