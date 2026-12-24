// Jogar com amigos: abre a conexão com o servidor de salas do jogo (servidor/src/sala.js), repassa os recados ao WebAssembly e cuida do
// painel, do link e dos nomes em cima da cabeça. Quem anda, quem dirige o quê e o que cada recado quer dizer é com blood/jogo/rede.blood.
// As salas daqui levam "blood-" na frente: os carros e as pessoas da rua são contados de outro jeito que no jogo em JavaScript, e os dois não se entendem.
const PROTO = 4, $ = i => document.getElementById(i), PESSOAS = [7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
const CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c'], cor = i => CORES[(i - 1) % CORES.length];
const NOMES = ['fusca', 'cuca', 'praca', 'matriz', 'ponte', 'sino', 'morro', 'polka', 'jeriva', 'ganso'];
const codigo = s => { s = s.trim(); try { s = new URL(s).searchParams.get('sala') || s; } catch { /* não é link */ } s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'); return /^[a-z0-9-]{3,18}$/.test(s) ? s : ''; };
const sorteia = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return `${NOMES[n[0] % NOMES.length]}-${1000 + n[1] % 9000}`; };
const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem('blood.' + k); localStorage.setItem('blood.' + k, v); } catch { return null; } };
const link = s => { const u = new URL(location.href); u.hash = ''; if (s) u.searchParams.set('sala', s); else u.searchParams.delete('sala'); return u.href; };

// recebe(bytes), entra(corpo), sai(), linha(ms): o que o WebAssembly escuta
export async function ligaSala({ recebe, entra, sai, linha, lugar }) {
  let ws = null, on = false, sala = '', nome = '', av = 0, eu = 0, tenta = 0, foi = 0, lat = 0, mediu = false, novo = true, quer = false, volta = 0;
  const gente = new Map(), aviso = t => { const d = document.createElement('div'); d.textContent = t; $('avisos').append(d); while ($('avisos').children.length > 5) $('avisos').firstChild.remove(); setTimeout(() => d.remove(), 8000); };
  const poeNome = (i, n) => { tiraNome(i); const e = document.createElement('div'); e.className = 'amigo'; e.style.setProperty('--c', cor(i)); const b = document.createElement('b'); b.textContent = n; e.append(b); $('amigos').append(e); gente.set(i, { n, e, b }); }, tiraNome = i => { gente.get(i)?.e.remove(); gente.delete(i); };
  const mostra = () => { $('sl').dataset.on = +on; $('slb').textContent = on ? `${gente.size + 1} de 6 na sala` : 'Com amigos'; $('sle').textContent = convite ? `Entrar na sala ${convite}` : 'Criar sala'; $('sll').value = on ? link(sala) : ''; $('slg').textContent = on ? [nome, ...[...gente.values()].map(g => g.n)].join(', ') : ''; };
  const diz = t => { $('slm').textContent = t; };
  let convite = codigo(new URLSearchParams(location.search).get('sala') || '');
  const pinga = () => { if (ws?.readyState === 1) { foi = performance.now(); ws.send('.'); } };
  const limpa = () => { on = false; for (const i of [...gente.keys()]) tiraNome(i); };
  function liga() {
    return new Promise((ok, erro) => {
      const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/blood-${sala}`), lim = setTimeout(() => w.close(), 12e3); let motivo = '';
      w.onopen = () => { const l = lugar(); w.send(JSON.stringify({ t: 'oi', v: PROTO, n: nome, a: av, h: l.hora, c: l.chuva, p: novo ? undefined : [l.x, l.z] })); };
      w.onmessage = e => {
        if (w !== ws) return; if (e.data === '.') { const d = Math.min(260, performance.now() - foi); lat = mediu ? Math.min(d, lat * 1.15 + 3) : d; mediu = true; linha(lat); return; }
        const m = JSON.parse(e.data); if (m.t === 'nao') { motivo = m.por; return; }
        if (m.t === 'ola') { clearTimeout(lim); on = true; novo = false; tenta = 0; mediu = false; eu = m.i; for (const i of [...gente.keys()]) tiraNome(i); for (const g of m.g) poeNome(g.i, g.n); for (const t of [0, 1500, 4000]) setTimeout(pinga, t); recebe(e.data); mostra(); return ok(); }
        if (!on) return;
        if (m.t === 'chega') { poeNome(m.i, m.n); aviso(`${m.n} entrou`); mostra(); } else if (m.t === 'k') { const g = gente.get(m.i); if (g) aviso(`${g.n} se lascou`); }
        recebe(e.data); if (m.t === 'tchau') { aviso(`${gente.get(m.i)?.n || 'Alguém'} saiu`); tiraNome(m.i); mostra(); }
      };
      w.onclose = () => {
        clearTimeout(lim); if (w !== ws) return; const caiu = on; limpa(); sai(); mostra(); erro(new Error(motivo || 'fora'));
        if (motivo) { ws = null; quer = false; aviso(motivo === 'cheia' ? 'A sala encheu: cabem 6 pessoas.' : 'Saiu versão nova do jogo. Recarrega a página.'); } else if (quer && (caiu || tenta)) { if (caiu) aviso('Caiu a conexão com a sala. Tentando voltar'); if (++tenta > 8) { quer = false; ws = null; aviso('Não deu para voltar para a sala.'); return; } volta = setTimeout(() => quer && liga().then(() => aviso('Voltou para a sala'), () => { }), Math.min(15e3, 800 * 2 ** (tenta - 1))); }
      };
    });
  }
  function larga() { quer = false; clearTimeout(volta); const w = ws; ws = null; w?.close(1000); limpa(); sai(); sala = ''; mostra(); }
  async function vai(s) {
    nome = $('sln').value.replace(/\s+/g, ' ').trim(); if (!nome) { diz('Escolhe um apelido primeiro.'); return $('sln').focus(); } if (!s) { diz('Esse código não parece certo. Confere o link com quem te mandou.'); return $('slc').focus(); }
    larga(); guarda('nome', nome); guarda('av', av); sala = s; novo = true; quer = true; diz('Entrando na sala'); entra(av);
    try { await liga(); history.replaceState(null, '', link(s)); convite = s; mostra(); diz(gente.size ? '' : 'Sala criada. Copia o link e manda para a turma.'); if (gente.size) $('sl').open = false; } catch (e) { quer = false; diz({ cheia: 'Sala cheia: já tem 6 pessoas.', versao: 'Saiu versão nova do jogo. Recarrega a página.' }[e.message] || 'Não consegui entrar na sala. Tenta de novo daqui a pouco.'); }
  }
  const R = { envia: s => { if (on && ws?.readyState === 1) ws.send(s); }, placas(d) { for (let k = 0; k + 4 < d.length; k += 5) { const g = gente.get(d[k]); if (!g) continue; const s = g.e.style, D = d[k + 3]; if (!d[k + 4]) { s.display = 'none'; continue; } s.display = 'block'; s.transform = `translate(-50%,-100%) translate(${d[k + 1] * innerWidth}px,${d[k + 2] * innerHeight}px) scale(${Math.max(.68, Math.min(1, 1.1 - D / 220))})`; const t = D > 40 ? `${g.n} · ${Math.round(D)} m` : g.n; if (g.b.textContent !== t) g.b.textContent = t; } } };
  // só aparece onde existe servidor de salas
  try { const r = await fetch('../sala/', { cache: 'no-store' }); if (!r.ok || (await r.json()).gtasl !== 1) return R; } catch { return R; }
  av = +(guarda('av') ?? PESSOAS[Math.random() * PESSOAS.length | 0]); if (!PESSOAS.includes(av)) av = PESSOAS[0];
  PESSOAS.forEach((a, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', `Pessoa ${k + 1}`); b.setAttribute('aria-checked', a === av); b.style.backgroundPosition = `${a / 14 * 100}% 0`; b.onclick = () => { av = a; for (const q of $('slp').children) q.setAttribute('aria-checked', q === b); }; $('slp').append(b); });
  $('sln').value = guarda('nome') || ''; $('sl').hidden = false; mostra(); if (convite) $('sl').open = true;
  $('slf').onsubmit = v => { v.preventDefault(); vai(convite || sorteia()); }; $('slo').onclick = () => vai(codigo($('slc').value)); $('sls').onclick = () => { larga(); convite = ''; history.replaceState(null, '', link('')); diz('Tu saiu da sala.'); mostra(); };
  $('slk').onclick = async () => { try { await navigator.clipboard.writeText($('sll').value); diz('Link copiado.'); } catch { $('sll').select(); diz('Aperta Ctrl+C para copiar.'); } };
  // digitar no painel não pode andar nem atirar; fechado, o teclado volta para o jogo
  for (const t of ['keydown', 'keyup']) $('sl').addEventListener(t, v => { if (v.target.matches('input') || v.code === 'Space' || v.code === 'Enter') v.stopPropagation(); }); $('sl').addEventListener('toggle', () => $('sl').open ? document.exitPointerLock?.() : document.activeElement?.blur());
  setInterval(pinga, 25e3); document.addEventListener('visibilitychange', () => document.hidden && R.envia('{"t":"fora"}')); return R;
}
