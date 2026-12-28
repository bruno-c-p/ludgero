// Jogar com amigos: abre a conexão com o servidor de salas do jogo (servidor/src/sala.js), repassa os recados ao WebAssembly e cuida do
// painel, do link e dos nomes em cima da cabeça. Quem anda, quem dirige o quê e o que cada recado quer dizer é com blood/jogo/rede.blood.
// O jogo em JavaScript conta os carros e as pessoas da rua de outro jeito e parou no PROTO 4: o servidor o recusa e ele pede para recarregar a página, que abre esta versão.
// Do 5 para o 6 entraram os caminhões: o número das bicicletas mudou, e uma página do 5 via bicicleta no lugar de caminhão, e o contrário.
// Do 6 para o 7 o mapa cresceu: o carro estacionado leva o número da rua, e as ruas mudaram de número.
import { cor } from './mapa.js?v=4226f87054b6';
const PROTO = 7, $ = i => document.getElementById(i), PESSOAS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
const NOMES = ['fusca', 'cuca', 'praca', 'matriz', 'ponte', 'sino', 'morro', 'polka', 'jeriva', 'ganso'];
const codigo = s => { s = s.trim(); try { s = new URL(s).searchParams.get('sala') || s; } catch { /* não é link */ } s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'); return /^[a-z0-9-]{3,18}$/.test(s) ? s : ''; };
const sorteia = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return `${NOMES[n[0] % NOMES.length]}-${1000 + n[1] % 9000}`; };
const link = s => { const u = new URL(location.href); u.hash = ''; if (s) u.searchParams.set('sala', s); else u.searchParams.delete('sala'); return u.href; };

// recebe(bytes), entra(corpo), sai(), linha(ms): o que o WebAssembly escuta; joga(), estado(), pronta e toast(): a capa e os recados do jogo
export async function ligaSala({ guarda, recebe, entra, sai, linha, lugar, joga, estado, pronta, toast }) {
  let ws = null, on = false, sala = '', nome = '', av = 0, eu = 0, tenta = 0, foi = 0, lat = 0, mediu = false, novo = true, quer = false, volta = 0;
  const gente = new Map(), aviso = t => { const d = document.createElement('div'); d.textContent = t; $('avisos').append(d); while ($('avisos').children.length > 6) $('avisos').firstChild.remove(); setTimeout(() => d.classList.add('vai'), 9000); setTimeout(() => d.remove(), 10000); };
  const poeNome = (i, n) => { tiraNome(i); const e = document.createElement('div'); e.className = 'amigo'; e.style.setProperty('--c', cor(i)); const b = document.createElement('b'); b.textContent = n; e.append(b); $('amigos').append(e); gente.set(i, { n, e, b }); }, tiraNome = i => { gente.get(i)?.e.remove(); gente.delete(i); };
  const mostra = () => {
    $('slf').hidden = on; $('sld').hidden = !on; $('slo').hidden = !!convite; $('slv').firstChild.textContent = convite ? `Entrar na sala ${convite}` : 'Criar sala';
    const todos = [[nome, '#fff'], ...[...gente].map(([i, g]) => [g.n, cor(i)])]; $('gente').replaceChildren(...(on ? todos.map(([n, c]) => { const s = document.createElement('span'); s.style.setProperty('--c', c); s.textContent = [...n][0].toUpperCase(); s.title = n; return s; }) : []));
    if (on) { $('slt').textContent = sala; $('sll').value = link(sala); $('slq').textContent = `${todos.length} de 6`; $('slg').replaceChildren(...todos.map(([n]) => Object.assign(document.createElement('span'), { textContent: n }))); }
    $('social').classList.toggle('on', on); document.querySelector('.so-pausa').textContent = on ? 'A sala segue rolando' : 'Jogo pausado';
  };
  const diz = t => { $('slm').textContent = t; };
  let convite = codigo(new URLSearchParams(location.search).get('sala') || '');
  const pinga = () => { if (ws?.readyState === 1) { foi = performance.now(); ws.send('.'); } };
  const limpa = () => { on = false; for (const i of [...gente.keys()]) tiraNome(i); };
  const chave = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2, 8); // para a sala saber que quem voltou é o mesmo que caiu
  function liga() {
    return new Promise((ok, erro) => {
      const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/${sala}`), lim = setTimeout(() => w.close(), 12e3); let motivo = '';
      w.onopen = () => { const l = lugar(); w.send(JSON.stringify({ t: 'oi', v: PROTO, k: chave, n: nome, a: av, h: l.hora, c: l.chuva, p: novo ? undefined : [l.x, l.z] })); };
      w.onmessage = e => {
        if (w !== ws) return; if (e.data === '.') { const d = Math.min(260, performance.now() - foi); lat = mediu ? Math.min(d, lat * 1.15 + 3) : d; mediu = true; linha(lat); return; }
        const m = JSON.parse(e.data); if (m.t === 'nao') { motivo = m.por; return; }
        if (m.t === 'ola') { clearTimeout(lim); on = true; novo = false; tenta = 0; mediu = false; eu = m.i; for (const i of [...gente.keys()]) tiraNome(i); for (const g of m.g) poeNome(g.i, g.n); for (const t of [0, 1500, 4000]) setTimeout(pinga, t); recebe(e.data); mostra(); return ok(); }
        if (!on) return;
        if (m.t === 'chega') { poeNome(m.i, m.n); aviso(`${m.n} entrou`); mostra(); } else if (m.t === 'k') { const g = gente.get(m.i); if (g) aviso(m.por && m.por !== m.i ? `${m.por === eu ? nome : gente.get(m.por)?.n || 'Alguém'} derrubou ${g.n}` : `${g.n} se lascou`); }
        recebe(e.data); if (m.t === 'tchau') { aviso(`${gente.get(m.i)?.n || 'Alguém'} saiu`); tiraNome(m.i); mostra(); }
      };
      w.onclose = () => {
        clearTimeout(lim); if (w !== ws) return; const caiu = on; limpa(); sai(); mostra(); erro(new Error(motivo || 'fora'));
        if (motivo) { ws = null; quer = false; toast(motivo === 'versao' ? 'Saiu versão nova do jogo. Recarrega a página pra voltar pra sala.' : 'A sala encheu: cabem 6 pessoas. Tu ficou de fora, mas pode seguir jogando sozinho.', 8); } else if (quer && (caiu || tenta)) { if (caiu) toast('Caiu a conexão com a sala. Tentando voltar…', 5); if (++tenta > 8) { quer = false; ws = null; toast('Não deu pra voltar pra sala. Tu segue jogando sozinho.', 6); return; } volta = setTimeout(() => quer && liga().then(() => toast('Voltou pra sala.'), () => { }), Math.min(15e3, 800 * 2 ** (tenta - 1))); }
      };
    });
  }
  function larga() { quer = false; clearTimeout(volta); const w = ws; ws = null; w?.close(1000); limpa(); sai(); sala = ''; mostra(); }
  let ocupado = false; async function vai(s) {
    if (ocupado) return; nome = $('sln').value.replace(/\s+/g, ' ').trim(); if (!nome) { diz('Escolhe um apelido primeiro.'); return $('sln').focus(); } if (!s) { diz('Esse código não parece certo. Confere o link com quem te mandou.'); return $('slc').focus(); }
    ocupado = true; guarda.set('nome', nome); if (estado() === 'load') { diz('Preparando a cidade. Tu entra na sala assim que ela ficar pronta.'); await pronta; } larga(); sala = s; novo = true; quer = true; diz('Entrando na sala…'); entra(av);
    try { await liga(); history.replaceState(null, '', link(s)); convite = s; diz(''); mostra(); if (!gente.size && estado() === 'menu') { diz('Sala criada. Copia o link, manda pra turma e fecha aqui pra jogar.'); $('slk').focus(); } else { if (estado() !== 'play') joga(); if (gente.size) toast(`Tu entrou na sala ${s}.`); } }
    catch (e) { quer = false; diz({ cheia: 'Sala cheia: já tem 6 pessoas, que é o máximo. Espera alguém sair e tenta de novo.', versao: 'Saiu versão nova do jogo. Recarrega a página e entra de novo.' }[e.message] || 'Não consegui entrar na sala. Tenta de novo daqui a pouco.'); }
    ocupado = false;
  }
  const R = { aviso, dentro: () => on, nome: i => gente.get(i)?.n, envia: s => { if (on && ws?.readyState === 1) ws.send(s); }, placas(d) { for (let k = 0; k + 4 < d.length; k += 5) { const g = gente.get(d[k]); if (!g) continue; const s = g.e.style, D = d[k + 3]; if (!d[k + 4]) { s.display = 'none'; continue; } s.display = 'flex'; s.transform = `translate(-50%,-100%) translate(${d[k + 1] * TELA.w}px,${d[k + 2] * TELA.h}px) scale(${Math.max(.68, Math.min(1, 1.1 - D / 220))})`; const t = D > 40 ? `${g.n} · ${Math.round(D)} m` : g.n; if (g.b.textContent !== t) g.b.textContent = t; } } };
  // só aparece onde existe servidor de salas
  try { const r = await fetch('../sala/', { cache: 'no-store' }); if (!r.ok || (await r.json()).gtasl !== 1) return R; } catch { return R; }
  av = guarda.get('av', 6); if (!PESSOAS.includes(av)) av = 6; $('amg').hidden = false; $('sln').value = guarda.get('nome', '');
  const marca = () => { for (const b of $('slp').children) { b.classList.toggle('on', b.a === av); b.setAttribute('aria-checked', b.a === av); } };
  PESSOAS.forEach((a, k) => { const b = document.createElement('button'); b.type = 'button'; b.a = a; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', `Pessoa ${k + 1}`); b.style.backgroundPosition = `${a / 14 * 100}% 0`; b.onclick = () => { av = a; guarda.set('av', a); marca(); }; $('slp').append(b); }); marca();
  $('slf').onsubmit = v => { v.preventDefault(); vai(convite || sorteia()); }; $('sle').onclick = () => vai(codigo($('slc').value)); $('slc').addEventListener('keydown', v => { if (v.key === 'Enter') { v.preventDefault(); $('sle').click(); } });
  $('slk').onclick = async () => { const s = $('slk').firstChild; try { await navigator.clipboard.writeText($('sll').value); s.textContent = 'Copiado!'; } catch { $('sll').select(); s.textContent = 'Aperta Ctrl+C'; } setTimeout(() => s.textContent = 'Copiar link', 1800); };
  $('sls').onclick = () => { larga(); convite = ''; history.replaceState(null, '', link('')); diz('Tu saiu da sala.'); mostra(); };
  for (const i of ['sln', 'slc', 'sll']) for (const n of ['keydown', 'keyup']) $(i).addEventListener(n, v => { if (v.code !== 'Escape') v.stopPropagation(); }); // digitar "p" não pode despausar
  setInterval(pinga, 25e3); document.addEventListener('visibilitychange', () => document.hidden && R.envia('{"t":"fora"}')); mostra(); if (convite) $('amg').click(); return R;
}
