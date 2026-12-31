const VIEW = 'ludgero_tel_v_', EVENT = 'ludgero_tel_e_', SESSION = 'ludgero_tel_s_', ENDPOINT = '/telemetria/eventos';
const HOUR = 3600e3, MAX_AGE = 14 * 24 * HOUR, HEARTBEAT = 5000, SILENT_AFTER = 60e3, MAX_STORED = 20, MAX_PER_PAGE = 6, BATCH_SIZE = 10, MAX_SENDS = 10, MB = 1048576;
const ERROR_NAMES = new Set(['Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'AbortError', 'NetworkError', 'SecurityError', 'InvalidStateError', 'NotAllowedError', 'QuotaExceededError', 'RuntimeError', 'CompileError', 'LinkError']);
const REASONS = [['memoria', /out of memory|allocation failed|could not allocate/i], ['limites', /out of bounds/i], ['pilha', /call stack|too much recursion/i], ['divisao', /(divide|division) by zero/i], ['inalcancavel', /unreachable/i], ['indireta', /indirect call|table index|signature/i], ['webgl', /webgl/i], ['rede', /fetch|network|load failed|importing a module/i]];

const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const keysWith = p => Object.keys(localStorage).filter(k => k.startsWith(p));
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, d) => localStorage.setItem(k, JSON.stringify(d)), remove = k => localStorage.removeItem(k);
const clampInteger = (v, max) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : null;
const safely = f => (...a) => { try { f(...a); } catch { } };

function findSource(stack) {
  const functions = [];
  for (const l of stack.split('\n')) {
    const w = /wasm-function\[(\d{1,7})\]/.exec(l); if (w && functions.push(w[1]) < 4) continue; if (functions.length) break;
    const i = l.indexOf(location.origin + '/'), m = i >= 0 && /\/([a-z0-9_-]{1,32}\.js)(?:\?[^:\s)]*)?:(\d{1,7})/.exec(l.slice(i)); if (m) return m[1] + ':' + m[2];
  }
  return functions.length ? 'jogo.wasm:' + functions.join('<') : null;
}
function describe(x, file = '') {
  const stack = typeof x?.stack === 'string' ? x.stack : '', source = findSource(stack) || findSource(file);
  if (!source && (!(x instanceof Error) || /-extension:\/\//.test(stack + file))) return null;
  const W = WebAssembly, text = String(x?.message ?? '');
  return { tipo: [W.RuntimeError, W.CompileError, W.LinkError].some(c => x instanceof c) ? 'wasm' : 'js', erro: ERROR_NAMES.has(x?.name) ? x.name : 'outro', motivo: REASONS.find(([, r]) => r.test(text))?.[0] || 'outro', onde: source };
}

/** `pode` diz, a cada vez, se a pessoa deixa coletar: sem isso nada é guardado nem enviado. While `maySend` is false, events are stored and wait. */
export function startTelemetry({ version, readState, environment = {}, pode = () => true, maySend = () => true }) {
  const store = (k, d) => { if (pode()) write(k, d); };
  const session = { id: newId(), em: Date.now() }; let counted = false;
  const seen = new Set(), handled = new WeakSet(); let view = null, finished = false, disabled = false, sending = false, sends = 0, failures = 0, timer = 0;
  const createRecord = (id, type, extra) => {
    let d = {}; try { d = readState(); } catch { }
    return {
      id, tipo: type, versao: version, parou: 0, etapa: d.etapa || 'baixando', fase: d.fase ?? null, seg: clampInteger(performance.now() / 1000, 604800), aparelho: d.aparelho || null, q: d.q ?? null, erro: null, motivo: null, onde: null, trap: null, expr: null,
      fps: clampInteger(d.fps, 1000), baixo: clampInteger(d.baixo, 1000), wasm: clampInteger(d.wasm, 65536), heap: clampInteger(performance.memory?.usedJSHeapSize / MB, 65536), placa: clampInteger(d.placa, 65536), pico: clampInteger(d.pico, 65536), ...extra, ...environment, sessao: session, em: Date.now(),
    };
  };
  const enqueue = (prefix, d) => {
    const stored = keysWith(prefix).map(k => [k, read(k)?.em || 0]).sort((a, b) => a[1] - b[1]); for (const [k] of stored.slice(0, Math.max(0, stored.length - MAX_STORED + 1))) remove(k);
    store(prefix + d.id, d);
  };
  const report = (type, extra) => {
    const signature = [type, extra.erro, extra.motivo, extra.onde].join(); if (seen.has(signature) && !extra.parou || seen.size >= MAX_PER_PAGE && !extra.parou) return; seen.add(signature);
    enqueue(EVENT, createRecord(newId(), type, extra)); schedule(0);
  };

  const heartbeat = safely(() => { if (view?.owned && !document.hidden) store(VIEW + view.id, createRecord(view.id, 'encerrou')); });
  const openView = safely(() => {
    if (view || finished || document.hidden) return;
    if (!counted && pode()) { counted = true; enqueue(SESSION, { ...session, versao: version, ...environment }); schedule(0); }
    const v = view = { id: newId(), owned: false, release: null };
    if (!navigator.locks) { v.owned = true; return heartbeat(); }
    navigator.locks.request(VIEW + v.id, () => { if (view !== v) return; v.owned = true; heartbeat(); return new Promise(ok => v.release = ok); }).catch(() => { });
  });
  const closeView = safely(() => { const v = view; if (!v) return; view = null; try { remove(VIEW + v.id); } finally { v.release?.(); } });
  const collectAbandoned = async () => {
    const found = keysWith(VIEW), held = navigator.locks && new Set((await navigator.locks.query()).held.map(l => l.name));
    for (const k of found) {
      const d = read(k); if (held ? held.has(k) : d && Date.now() - d.em < SILENT_AFTER) continue;
      if (d) enqueue(EVENT, d); remove(k);
    }
    schedule(0);
  };

  const schedule = ms => { clearTimeout(timer); if (!disabled && sends < MAX_SENDS) timer = setTimeout(() => send().catch(() => { }), ms); };
  async function send() {
    if (sending || disabled || !pode() || navigator.onLine === false) return; if (!maySend()) return schedule(1000); const now = Date.now(), queue = [], hoursSince = at => Math.max(0, Math.floor(now / HOUR) - Math.floor(at / HOUR));
    for (const k of [...keysWith(SESSION), ...keysWith(EVENT)]) { const d = read(k); if (d && now - d.em < MAX_AGE) queue.push([k, d]); else remove(k); }
    const batch = queue.slice(0, BATCH_SIZE); if (!batch.length) return; sending = true; sends++; let status = 0;
    try {
      const sessions = batch.filter(([k]) => k.startsWith(SESSION)).map(([, { em: at, ...d }]) => ({ ...d, atraso: hoursSince(at) }));
      const events = batch.filter(([k]) => k.startsWith(EVENT)).map(([, { em: at, sessao: s, ...d }]) => ({ ...d, atraso: Math.max(0, Math.floor((now - at) / HOUR)), sessao: s && now - s.em < MAX_AGE ? { id: s.id, atraso: hoursSince(s.em) } : null }));
      status = (await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 2, sessoes: sessions, eventos: events }), credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true, priority: 'low', signal: AbortSignal.timeout?.(8000) })).status;
    } catch { } finally { sending = false; }
    if (!status || status === 429 || status >= 500) { if (failures < 3) schedule(60e3 * 2 ** failures++); return; }
    failures = 0; disabled = status === 404 || status === 403; for (const [k] of disabled ? queue : batch) remove(k); if (keysWith(SESSION).length || keysWith(EVENT).length) schedule(1000);
  }

  const finish = () => { finished = true; closeView(); };
  const api = {
    erro: safely(v => {
      const x = v.type === 'unhandledrejection' ? v.reason : v.error; if (x && typeof x === 'object') { if (handled.has(x)) return; handled.add(x); }
      const d = describe(x, v.filename ? `${v.filename}:${v.lineno}` : ''); if (d) { const { tipo: type, ...extra } = d; report(type, extra); }
    }),
    parou: safely((x, trap) => { if (x && typeof x === 'object') handled.add(x); const { tipo: type, ...extra } = describe(x) || { tipo: 'js', erro: 'outro', motivo: 'outro' }; try { report(type, { ...extra, trap: trap?.[0] ?? null, expr: trap?.[1] ?? null, parou: 1 }); } finally { finish(); } }),
    perdeu: safely(inBackground => { try { report(inBackground ? 'placa_fundo' : 'placa', { parou: inBackground ? 0 : 1 }); } finally { finish(); } }),
  };
  safely(() => {
    openView(); setInterval(heartbeat, HEARTBEAT); addEventListener('pagehide', closeView); addEventListener('pageshow', openView); addEventListener('visibilitychange', () => document.hidden ? closeView() : openView()); addEventListener('online', () => schedule(0));
    const collect = () => collectAbandoned().catch(() => { }); collect(); if (!navigator.locks) setTimeout(collect, SILENT_AFTER + HEARTBEAT);
  })();
  return api;
}
