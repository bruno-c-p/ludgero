import { rede, outfit } from './rede.js'; import { G } from './veh.js'; import { ui } from './ui.js';
const $ = i => document.getElementById(i), PEOPLE = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
const code = s => { s = s.trim(); try { s = new URL(s).searchParams.get('sala') || s; } catch { } s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'); return /^[a-z0-9-]{3,24}$/.test(s) ? s : ''; };
const NAMES = ['fusca', 'cuca', 'praca', 'matriz', 'ponte', 'sino', 'morro', 'polka', 'jeriva', 'ganso'];
const drawLot = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return `${NAMES[n[0] % NAMES.length]}-${1000 + n[1] % 9000}`; };
const link = s => { const u = new URL(location.href); u.search = ''; u.hash = ''; if (s) u.searchParams.set('sala', s); return u.href; };

export async function setupMenu({ store, onPlay: play, estado: state, cidade: city }) {
  try { const r = await fetch('./sala/', { cache: 'no-store' }); if (!r.ok || (await r.json()).gtasl !== 1) return; } catch { return; }
  let av = store.get('av', 6), invite = code(new URLSearchParams(location.search).get('sala') || ''), busy = 0; if (!PEOPLE.includes(av)) av = 6;
  const says = t => $('slm').textContent = t; $('amg').hidden = false; $('sln').value = store.get('nome', '');
  const dress = () => { if (av !== dress.a && !(dress.a === undefined && av === 6)) G.P.veste(outfit(av)); dress.a = av; };
  PEOPLE.forEach((a, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', `Pessoa ${k + 1}`); b.style.backgroundPosition = `${a / 14 * 100}% 0`; b.onclick = () => { av = a; store.set('av', a); mark(); }; b.a = a; $('slp').append(b); });
  const mark = () => { for (const b of $('slp').children) { b.classList.toggle('on', b.a === av); b.setAttribute('aria-checked', b.a === av); } }; mark();
  const show = () => {
    const on = !!rede.on; $('slf').hidden = on; $('sld').hidden = !on; $('slo').hidden = !!invite; $('slv').firstChild.textContent = invite ? `Entrar na sala ${invite}` : 'Criar sala';
    if (on) { $('slt').textContent = rede.sala; $('sll').value = link(rede.sala); const n = [rede.nome, ...[...rede.amigos.values()].map(a => a.nome)]; $('slq').textContent = `${n.length} de 6`; $('slg').replaceChildren(...n.map(t => Object.assign(document.createElement('span'), { textContent: t }))); }
    $('social').classList.toggle('on', on); document.querySelector('.so-pausa').textContent = on ? 'A sala segue rolando' : 'Jogo pausado';
  };
  const enter = async room => {
    if (busy) return; const name = $('sln').value.replace(/\s+/g, ' ').trim(); if (!name) { says('Escolhe um apelido primeiro.'); $('sln').focus(); return; } if (!room) { says('Esse código não parece certo. Confere o link com quem te mandou.'); $('slc').focus(); return; }
    busy = 1; store.set('nome', name); if (state() === 'load') { says('Preparando a cidade. Tu entra na sala assim que ela ficar pronta.'); await city; } says('Entrando na sala…'); dress();
    try { await rede.entra(room, name, av); history.replaceState(null, '', link(room)); invite = room; says(''); show(); const so = !rede.amigos.size; if (so && state() === 'menu') { says('Sala criada. Copia o link, manda pra turma e fecha aqui pra jogar.'); $('slk').focus(); } else { play(); if (!so) ui.toast(`Tu entrou na sala ${room}.`); } }
    catch (e) { rede.sai(); says({ cheia: 'Sala cheia: já tem 6 pessoas, que é o máximo. Espera alguém sair e tenta de novo.', versao: 'Saiu versão nova do jogo. Recarrega a página e entra de novo.' }[e.message] || 'Não consegui entrar na sala. Tenta de novo daqui a pouco.'); }
    busy = 0;
  };
  $('slf').onsubmit = e => { e.preventDefault(); enter(invite || drawLot()); }; $('sle').onclick = () => enter(code($('slc').value)); $('slc').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('sle').click(); } });
  $('slk').onclick = async () => { const s = $('slk').firstChild; try { await navigator.clipboard.writeText($('sll').value); s.textContent = 'Copiado!'; } catch { $('sll').select(); s.textContent = 'Aperta Ctrl+C'; } setTimeout(() => s.textContent = 'Copiar link', 1800); };
  $('sls').onclick = () => { rede.sai(); invite = ''; history.replaceState(null, '', link('')); says('Tu saiu da sala.'); show(); };
  for (const i of ['sln', 'slc', 'sll']) for (const t of ['keydown', 'keyup']) $(i).addEventListener(t, e => { if (e.code !== 'Escape') e.stopPropagation(); });

  rede.mudou = show; show(); if (invite) $('amg').click();
}
