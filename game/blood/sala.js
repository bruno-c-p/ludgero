import { PROTO } from '../js/proto.js';
import { cor } from './mapa.js?v=';
import { currentBody } from './body.js?v=';
import { readableTags } from './name_tags.js?v=';
import { pergunta } from '../js/dialogo.js';
const $ = i => document.getElementById(i), MAX_PEOPLE = 32, MAX_CHIPS = 12;
const NOMES = ['fusca', 'cuca', 'praca', 'matriz', 'ponte', 'sino', 'morro', 'polka', 'jeriva', 'ganso'];
const DITADO = new RegExp(`^(${NOMES.join('|')})(\\d{4})$`);
// aceita o link inteiro no meio de um recado, e o código sorteado com qualquer espaço, traço ou maiúscula
export const codigo = s => { const m = s.match(/[?&]sala=([^&#\s]+)/i); if (m) s = new URLSearchParams('s=' + m[1]).get('s'); s = s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const d = s.replace(/[^a-z0-9]/g, '').match(DITADO); if (d) return `${d[1]}-${d[2]}`; s = s.replace(/\s+/g, '-'); return /^[a-z0-9-]{3,18}$/.test(s) ? s : ''; };
const sorteia = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return `${NOMES[n[0] % NOMES.length]}-${1000 + n[1] % 9000}`; };
const setFace = (e, a) => { e.style.backgroundPosition = `${a / 14 * 100}% 0`; };
const link = s => { const u = new URL(location.href); u.hash = ''; u.searchParams.delete('telemetria'); if (s) u.searchParams.set('sala', s); else u.searchParams.delete('sala'); return u.href; };

export async function ligaSala({ guarda, recebe, entra, sai, linha, lugar, joga, estado, pronta, toast, rejoin, holdPlace, tellOnCover, joined, catchUp }) {
  /** @type {WebSocket | null} */ let ws = null; let on = false, sala = '', nome = '', av = currentBody(guarda), eu = 0, tenta = 0, foi = 0, lat = 0, mediu = false, novo = true, cria = true, quer = false, volta = 0, rejoining = false, pub = false, host = 0;
  const gente = new Map(), aviso = t => { const d = document.createElement('div'); d.textContent = t; $('avisos').append(d); while ($('avisos').children.length > 6) $('avisos').firstChild.remove(); setTimeout(() => d.classList.add('vai'), 9000); setTimeout(() => d.remove(), 10000); };
  const poeNome = (i, n, a) => { tiraNome(i); const e = document.createElement('div'); e.className = 'amigo'; e.style.setProperty('--c', cor(i)); const b = document.createElement('b'); b.textContent = n; e.append(b); $('amigos').append(e); gente.set(i, { n, a, e, b }); }, tiraNome = i => { gente.get(i)?.e.remove(); gente.delete(i); };
  const tirar = (n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'botao'; b.textContent = '×'; b.setAttribute('aria-label', `Tirar ${n} da sala`); b.onclick = () => { if (b.textContent === '×') { b.textContent = 'Tirar?'; return setTimeout(() => b.textContent = '×', 4000); } R.envia(JSON.stringify({ t: 'tira', i })); }; return b; };
  const freeSlots = n => { const l = document.createElement('li'), b = document.createElement('b'); b.textContent = n === 1 ? '1 vaga' : `${n} vagas`; l.className = 'empty'; l.append(document.createElement('i'), b); return l; };
  const slot = q => {
    const l = document.createElement('li'), i = document.createElement('i'), b = document.createElement('b'); b.textContent = q.n; l.append(i, b);
    const f = document.createElement('span'); setFace(f, q.a); i.append(f); i.style.setProperty('--c', q.c); if (q.me) { const s = document.createElement('small'); s.textContent = 'tu'; l.append(s); } else if (host === eu) l.append(tirar(q.n, q.i)); return l;
  };
  const listItem = s => document.querySelector(`#sla [data-sub=${s}]`); let openPanel = 'slo';
  const mostra = () => {
    const panel = on ? 'sld' : convite ? 'slcr' : 'slo'; $('slf').hidden = $('slx').hidden = listItem('slo').hidden = listItem('slab').hidden = listItem('slcr').hidden = on; $('slw').hidden = listItem('sld').hidden = !on; $('sli').textContent = convite ? `Sala ${convite}` : 'Criar sala'; if (panel !== openPanel) { openPanel = panel; listItem(panel).click(); }
    $('slbl').hidden = !!convite; $('slv').firstChild.textContent = convite ? `Entrar na sala ${convite}` : 'Criar sala';
    const todos = [{ n: nome, a: av, c: '#fff', me: true }, ...[...gente].map(([i, g]) => ({ i, n: g.n, a: g.a, c: cor(i) }))]; const chip = (text, c, title) => { const s = document.createElement('span'); s.style.setProperty('--c', c); s.textContent = text; s.title = title; return s; }, shown = todos.length > MAX_CHIPS ? todos.slice(0, MAX_CHIPS - 1) : todos, hidden = todos.length - shown.length; $('gente').replaceChildren(...(on ? [...shown.map(({ n, c }) => chip([...n][0].toUpperCase(), c, n)), ...(hidden ? [chip(`+${hidden}`, '#fff', `mais ${hidden} na sala`)] : [])] : []));
    if (on) { $('slt').textContent = sala; $('sll').value = link(sala); $('slq').textContent = `${todos.length} de ${MAX_PEOPLE} na sala`; $('slg').replaceChildren(...todos.map(slot), ...(todos.length < MAX_PEOPLE ? [freeSlots(MAX_PEOPLE - todos.length)] : [])); const leads = host === eu; $('slu').checked = pub; $('slu').disabled = !leads; $('slun').textContent = !leads ? 'só quem criou a sala muda' : pub ? 'aparece em Salas abertas' : 'só entra quem tem o código'; }
    $('social').classList.toggle('on', on); $('pausat').textContent = on ? 'A sala segue rolando' : 'Jogo pausado';
  };
  const diz = t => { $('slm').textContent = t; };
  let convite = codigo(new URLSearchParams(location.search).get('sala') || '');
  const pinga = () => { if (ws?.readyState === 1) { foi = performance.now(); ws.send('.'); } };
  const sayHidden = () => R.envia('{"t":"fora"}');
  let hiddenAt = 0, clockAt = 0;
  const tabChanged = () => { const now = performance.now(); if (document.hidden) { hiddenAt = now; sayHidden(); } else if (on) catchUp((now - Math.max(hiddenAt, clockAt)) / 1000); };
  const limpa = () => { on = false; for (const i of [...gente.keys()]) tiraNome(i); };
  const chave = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2, 8);
  /** @returns {Promise<void>} */
  function liga() {
    return new Promise((ok, erro) => {
      const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/${sala}`), lim = setTimeout(() => w.close(), 12e3); let motivo = '';
      w.onopen = () => { const l = lugar(); w.send(JSON.stringify(/** @satisfies {HelloMessage} */ ({ t: 'oi', v: PROTO, k: chave, n: nome, a: av, h: l.hora, c: l.chuva, w: l.wet, p: novo && !rejoining ? undefined : [l.x, l.z], pub: +(pub && (novo || host === eu)) }))); };
      w.onmessage = e => {
        if (w !== ws) return; if (e.data === '.') { const d = Math.min(400, performance.now() - foi); lat = mediu ? Math.min(d, lat * 1.15 + 3) : d; mediu = true; linha(lat); return; }
        /** @type {RoomMessage} */ const m = JSON.parse(e.data); if (m.t === 'nao') { motivo = m.por; return; }
        if (m.t === 'ola' || m.t === 'm') clockAt = performance.now();
        if (m.t === 'ola' && novo && !cria && !m.g.length) { motivo = 'vazia'; w.close(); return fechou(); } // a sala nasce para qualquer nome: ninguém nela quer dizer código errado
        if (m.t === 'ola') { clearTimeout(lim); on = true; novo = false; tenta = 0; mediu = false; eu = m.i; pub = !!m.pub; host = m.host; if (m.n === 'Visitante' && nome !== m.n) toast('Esse apelido não passa aqui. Os outros te veem como Visitante.', 6); nome = m.n; for (const i of [...gente.keys()]) tiraNome(i); for (const g of m.g) poeNome(g.i, g.n, g.a); for (const t of [0, 1500, 4000]) setTimeout(pinga, t); if (rejoining) holdPlace(() => recebe(e.data)); else recebe(e.data); if (document.hidden) sayHidden(); joined(sala); mostra(); return ok(); }
        if (!on) return; if (m.t === 'lista') { pub = !!m.pub; return mostra(); }
        if (m.t === 'chega' || m.t === 'tchau') host = m.host;
        if (m.t === 'chega') { poeNome(m.i, m.n, m.a); aviso(`${m.n} entrou`); mostra(); } else if (m.t === 'k') { const g = gente.get(m.i); if (g) aviso(m.por && m.por !== m.i ? `${m.por === eu ? nome : gente.get(m.por)?.n || 'Alguém'} derrubou ${g.n}` : `${g.n} se lascou`); }
        recebe(e.data); if (m.t === 'tchau') { aviso(`${gente.get(m.i)?.n || 'Alguém'} saiu`); tiraNome(m.i); mostra(); }
      };
      const fechou = w.onclose = () => {
        clearTimeout(lim); if (w !== ws) return; const caiu = on; if (motivo === 'tirado') { convite = ''; history.replaceState(null, '', link('')); } limpa(); sai(); mostra(); erro(new Error(motivo || 'fora'));
        if (motivo) { ws = null; quer = false; if (motivo !== 'vazia') toast(motivo === 'versao' ? 'Saiu versão nova do jogo. Recarrega a página pra voltar pra sala.' : motivo === 'tirado' ? 'Quem cuida da sala te tirou dela. Tu segue jogando sozinho.' : `A sala encheu: cabem ${MAX_PEOPLE} pessoas. Tu ficou de fora, mas pode seguir jogando sozinho.`, 8); } else if (quer && (caiu || tenta)) { if (caiu) toast('Caiu a conexão com a sala. Tentando voltar…', 5); if (++tenta > 8) { quer = false; ws = null; toast('Não deu pra voltar pra sala. Tu segue jogando sozinho.', 6); return; } volta = setTimeout(() => quer && liga().then(() => toast('Voltou pra sala.'), () => { }), Math.min(15e3, 800 * 2 ** (tenta - 1))); }
      };
    });
  }
  function larga() { quer = false; clearTimeout(volta); const w = ws; ws = null; w?.close(1000); limpa(); sai(); sala = ''; mostra(); }
  let ocupado = false; async function vai(s, nasce, aberta = false) {
    if (ocupado) return; nome = $('sln').value.replace(/\s+/g, ' ').trim(); if (!nome) { diz('Escolhe um apelido primeiro.'); return $('sln').focus(); } if (!s) { diz($('slc').value.trim() ? 'Esse código não parece certo. É uma palavra e quatro números, tipo fusca-4821.' : 'Digita o código que teu amigo te passou.'); return $('slc').focus(); }
    ocupado = true; guarda.set('nome', nome); if (estado() === 'load') { diz('Preparando a cidade. Tu entra na sala assim que ela ficar pronta.'); await pronta; } larga(); sala = s; novo = true; cria = nasce; pub = aberta; quer = true; av = currentBody(guarda); diz('Entrando na sala…'); entra(av);
    try { await liga(); history.replaceState(null, '', link(s)); convite = s; diz(''); mostra(); if (!gente.size && estado() === 'menu') { diz(pub ? 'Sala criada. Ela já aparece em Salas abertas. Fecha aqui pra jogar.' : 'Sala criada. Manda o link pra turma e fecha aqui pra jogar.'); $('slk').focus(); } else { if (estado() !== 'play') joga(); if (gente.size) toast(`Tu entrou na sala ${s}.`); } }
    catch (/** @type {any} */ e) { quer = false; prox = 0; diz({ tirado: `Quem cuida da sala ${s} te tirou dela.`, vazia: `Não tem ninguém na sala ${s}. Confere o código, ou pede pro teu amigo voltar pro jogo e tenta de novo.`, cheia: `Sala cheia: já tem ${MAX_PEOPLE} pessoas, que é o máximo. Espera alguém sair e tenta de novo.`, versao: 'Saiu versão nova do jogo. Recarrega a página e entra de novo.' }[e.message] || 'Não consegui entrar na sala. Tenta de novo daqui a pouco.'); }
    ocupado = false;
  }
  // One attempt, after a graphics failure. It does not start play: sound, mouse and full screen need a gesture from the player
  async function rejoinRoom(s) {
    ocupado = true; nome = $('sln').value; await pronta; sala = s; novo = true; cria = true; pub = false; quer = true; rejoining = true; entra(av);
    try { await liga(); tellOnCover(`De volta na sala ${s}`); }
    catch (/** @type {any} */ e) { quer = false; const t = e.message === 'cheia' ? `A sala ${s} encheu` : `Não deu pra voltar pra sala ${s}`; diz(t + '.'); tellOnCover(t); if (e.message === 'fora') toast(t + '.', 6); }
    rejoining = false; ocupado = false;
  }
  // The list is only requested while its panel is visible and outside a room. A row that stays is not rebuilt, so it keeps focus and an ongoing tap.
  let prox = 0; const linhas = new Map(), tempo = s => s < 60 ? 'agora há pouco' : s < 3600 ? `há ${Math.floor(s / 60)} min` : `há ${Math.floor(s / 3600)} h`;
  function abertas(l) {
    const foco = document.activeElement, eram = [...linhas.keys()].join();
    for (const k of linhas.keys()) if (!l.some(x => x.sala === k)) linhas.delete(k);
    const vem = l.map(x => {
      let r = linhas.get(x.sala); if (!r) { r = { e: document.createElement('li'), c: document.createElement('b'), q: document.createElement('span'), b: document.createElement('button') }; r.b.className = 'botao'; r.c.textContent = x.sala; r.b.type = 'button'; r.b.onclick = () => vai(x.sala, false); r.e.append(r.c, r.q, r.b); }
      r.q.textContent = `${x.n} de ${MAX_PEOPLE} · ${tempo(x.ha)}`; r.b.textContent = x.cheia ? 'Cheia' : 'Entrar'; r.b.disabled = x.cheia; r.b.setAttribute('aria-label', x.cheia ? `Sala ${x.sala}, cheia` : `Entrar na sala ${x.sala}`); return [x.sala, r];
    });
    linhas.clear(); for (const [k, r] of vem) linhas.set(k, r); if ([...linhas.keys()].join() !== eram) { $('slr').replaceChildren(...vem.map(v => v[1].e)); if ($('slr').contains(foco)) /** @type {HTMLElement} */ (foco).focus({ preventScroll: true }); }
    $('slz').hidden = l.length > 0; $('slzt').textContent = 'Nenhuma sala aberta agora. Cria uma pública e ela aparece aqui pra todo mundo.';
  }
  async function olha() {
    if (on || document.hidden || !$('sla').classList.contains('on') || $('slab').hidden || Date.now() < prox) return; prox = Date.now() + 10e3;
    try { const r = await fetch('../salas', { cache: 'no-store' }); if (!r.ok) throw Error(String(r.status)); abertas((await r.json()).salas); } catch { prox = Date.now() + 60e3; if (!linhas.size) { $('slz').hidden = false; $('slzt').textContent = 'Não deu pra ver as salas abertas agora. Pelo código tu entra igual.'; } }
  }
  const R = { aviso, suspend() { const s = quer ? sala : ''; larga(); return s; }, nome: i => gente.get(i)?.n, envia: s => { if (on && ws?.readyState === 1) ws.send(s); },
    // the body only travels in the join message: whoever changes it joins again, with the same key and in the same place
    wear() { if (!on || av === currentBody(guarda)) return; av = currentBody(guarda); liga().catch(() => { }); },
    placas(d) {
      const tags = [];
      for (let k = 0; k + 4 < d.length; k += 5) { const g = gente.get(d[k]); if (!g) continue; if (!d[k + 4]) { g.shown = false; g.e.style.display = 'none'; continue; } const D = d[k + 3], text = D > 40 ? `${g.n} · ${Math.round(D)} m` : g.n; tags.push({ g, text, D, shown: g.shown, x: d[k + 1] * TELA.w, y: d[k + 2] * TELA.h, scale: Math.max(.68, Math.min(1, 1.1 - D / 220)) }); }
      const readable = readableTags(tags); for (const t of tags) { const { g } = t, s = g.e.style; g.shown = readable.has(t); if (!g.shown) { s.display = 'none'; continue; } s.display = 'flex'; s.transform = `translate(-50%,-100%) translate(${t.x}px,${t.y}px) scale(${t.scale})`; if (g.b.textContent !== t.text) g.b.textContent = t.text; }
    } };
  try { const r = await fetch('../sala/', { cache: 'no-store' }); if (!r.ok || (await r.json()).gtasl !== 1) return R; } catch { return R; }
  for (const b of document.querySelectorAll('[data-tab=sla]')) b.hidden = false; $('sln').value = guarda.get('nome', '');
  $('slf').onsubmit = v => { v.preventDefault(); vai(convite || sorteia(), true, !convite && $('slb').checked); }; $('slzb').onclick = () => vai(sorteia(), true, true); $('slu').onchange = () => { diz(''); R.envia(JSON.stringify({ t: 'pub', v: +$('slu').checked })); }; $('sle').onclick = () => { const s = codigo($('slc').value); vai(s, s === convite); };
  for (const s of ['slo', 'slab', 'slcr']) listItem(s).addEventListener('click', () => diz(''));
  for (const i of ['sln', 'slc']) $(i).addEventListener('keydown', v => { if (v.key === 'Enter' && !$('slo').hidden) { v.preventDefault(); $('sle').click(); } });
  for (const [b, o, rotulo] of [['slj', 'slt', 'Copiar código'], ['slk', 'sll', 'Copiar link']]) $(b).onclick = async () => { const s = $(b).firstChild, c = $(o); c.hidden = o === 'sll'; try { await navigator.clipboard.writeText(c.value || c.textContent); s.textContent = 'Copiado!'; } catch { c.hidden = false; c.select ? c.select() : getSelection()?.selectAllChildren(c); s.textContent = 'Aperta Ctrl+C'; } setTimeout(() => s.textContent = rotulo, 1800); };
  $('sls').onclick = async () => { if (!await pergunta({ titulo: 'Sair da sala?', texto: 'Tu segue jogando sozinho, no mesmo lugar.', sim: 'Sair da sala', perigo: true })) return; larga(); convite = ''; history.replaceState(null, '', link('')); mostra(); diz('Tu saiu da sala.'); };
  for (const i of ['sln', 'slc']) for (const n of ['keydown', 'keyup']) $(i).addEventListener(n, v => { if (v.code !== 'Escape') v.stopPropagation(); });
  // o teclado do celular cobre a página sem avisar o CSS: o painel vai para o pedaço que sobrou, que com a tela girada é um lado, e não o pé
  const raiz = document.documentElement, vista = /** @type {VisualViewport} */ (window.visualViewport), teclado = () => {
    const gira = raiz.classList.contains('deitado'), alto = gira ? TELA.w : TELA.h, /** @type {any} */ campo = document.activeElement, sim = ['sln', 'slc'].includes(campo?.id) && vista.scale < 1.05 && alto - vista.height > 120; raiz.classList.toggle('teclado', sim); if (!sim) return;
    const antes = vista.offsetTop, depois = Math.max(0, alto - antes - vista.height); for (const [k, v] of /** @type {[string, number][]} */ ([['--vt', gira ? 0 : antes], ['--vb', gira ? 0 : depois], ['--vl', gira ? antes : 0], ['--vr', gira ? depois : 0]])) raiz.style.setProperty(k, v + 'px');
    const corpo = campo.closest('.corpo'); corpo.scrollTop += TELA.caixa(campo).top - TELA.caixa(corpo).top - 34;
  };
  for (const n of ['resize', 'scroll']) vista?.addEventListener(n, teclado); if (vista) $('slf').addEventListener('focusin', teclado);
  setInterval(olha, 1000); for (const i of ['sla', 'slab']) new MutationObserver(olha).observe($(i), { attributes: true, attributeFilter: ['class', 'hidden'] });
  setInterval(pinga, 25e3); document.addEventListener('visibilitychange', tabChanged); mostra(); if (rejoin && rejoin === convite && $('sln').value) rejoinRoom(rejoin); else if (convite) $('amg').click(); return R;
}
