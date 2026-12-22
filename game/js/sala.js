// Aba "Com amigos" do menu, link da sala e conversa na tela. A rede em si fica em rede.js.
import { rede, roupa } from './rede.js'; import { G } from './veh.js'; import { ui } from './ui.js';
const $ = i => document.getElementById(i), PESSOAS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
const codigo = s => { s = s.trim(); try { s = new URL(s).searchParams.get('sala') || s; } catch { /* não é link */ } s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'); return /^[a-z0-9-]{3,24}$/.test(s) ? s : ''; };
const NOMES = ['fusca', 'cuca', 'praca', 'matriz', 'bateira', 'sino', 'morro', 'polka', 'jeriva', 'ganso'];
const sorteia = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return `${NOMES[n[0] % NOMES.length]}-${1000 + n[1] % 9000}`; };
const link = s => { const u = new URL(location.href); u.search = ''; u.hash = ''; if (s) u.searchParams.set('sala', s); return u.href; };

export async function ligaMenu({ store, joga, estado }) {
  // só aparece onde existe servidor de salas; aberto de um arquivo ou de outra hospedagem, o jogo segue igual
  try { const r = await fetch('./sala/', { cache: 'no-store' }); if (!r.ok || (await r.json()).gtasl !== 1) return; } catch { return; }
  let av = store.get('av', 6), convite = codigo(new URLSearchParams(location.search).get('sala') || ''), ocupado = 0; if (!PESSOAS.includes(av)) av = 6;
  const diz = t => $('slm').textContent = t; $('amg').hidden = false; $('sln').value = store.get('nome', '');
  const veste = () => { if (av !== veste.a && !(veste.a === undefined && av === 6)) G.P.veste(roupa(av)); veste.a = av; };
  PESSOAS.forEach((a, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', `Pessoa ${k + 1}`); b.style.backgroundPosition = `${a / 14 * 100}% 0`; b.onclick = () => { av = a; store.set('av', a); marca(); }; b.a = a; $('slp').append(b); });
  const marca = () => { for (const b of $('slp').children) { b.classList.toggle('on', b.a === av); b.setAttribute('aria-checked', b.a === av); } }; marca();
  const mostra = () => {
    const on = !!rede.on; $('slf').hidden = on; $('sld').hidden = !on; $('slo').hidden = !!convite; $('slv').firstChild.textContent = convite ? `Entrar na sala ${convite}` : 'Criar sala';
    if (on) { $('slt').textContent = rede.sala; $('sll').value = link(rede.sala); const n = [rede.nome, ...[...rede.amigos.values()].map(a => a.nome)]; $('slq').textContent = `${n.length} de 12`; $('slg').replaceChildren(...n.map(t => Object.assign(document.createElement('span'), { textContent: t }))); }
    $('social').classList.toggle('on', on); document.querySelector('.so-pausa').textContent = on ? 'A sala segue rolando' : 'Jogo pausado'; if (!on) fecha();
  };
  const entra = async sala => {
    if (ocupado) return; const nome = $('sln').value.replace(/\s+/g, ' ').trim(); if (!nome) { diz('Escolhe um apelido primeiro.'); $('sln').focus(); return; } if (!sala) { diz('Esse código não parece certo. Confere o link com quem te mandou.'); $('slc').focus(); return; }
    ocupado = 1; store.set('nome', nome); diz('Entrando na sala…'); veste();
    try { await rede.entra(sala, nome, av); history.replaceState(null, '', link(sala)); convite = sala; diz(''); mostra(); const so = !rede.amigos.size; if (so && estado() === 'menu') { diz('Sala criada. Copia o link, manda pra turma e fecha aqui pra jogar.'); $('slk').focus(); } else { joga(); if (!so) ui.toast(`Tu entrou na sala ${sala}.`); } }
    catch (e) { rede.sai(); diz({ cheia: 'Essa sala já tem 12 pessoas.', versao: 'Saiu versão nova do jogo. Recarrega a página e entra de novo.' }[e.message] || 'Não consegui entrar na sala. Tenta de novo daqui a pouco.'); }
    ocupado = 0;
  };
  $('slf').onsubmit = e => { e.preventDefault(); entra(convite || sorteia()); }; $('sle').onclick = () => entra(codigo($('slc').value)); $('slc').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('sle').click(); } });
  $('slk').onclick = async () => { const s = $('slk').firstChild; try { await navigator.clipboard.writeText($('sll').value); s.textContent = 'Copiado!'; } catch { $('sll').select(); s.textContent = 'Aperta Ctrl+C'; } setTimeout(() => s.textContent = 'Copiar link', 1800); };
  $('sls').onclick = () => { rede.sai(); convite = ''; history.replaceState(null, '', link('')); diz('Tu saiu da sala.'); mostra(); };
  for (const i of ['sln', 'slc', 'sll']) for (const t of ['keydown', 'keyup']) $(i).addEventListener(t, e => { if (e.code !== 'Escape') e.stopPropagation(); }); // digitar "p" não pode despausar

  // conversa: Enter abre, Enter manda, Esc desiste
  const f = $('fala'), fecha = () => { f.classList.remove('on'); f.value = ''; f.blur(); };
  addEventListener('keydown', e => { if (e.code !== 'Enter' && e.code !== 'NumpadEnter' || e.repeat || !rede.on || estado() !== 'play' || ui.map || e.target === f) return; e.preventDefault(); dispatchEvent(new Event('blur')); f.classList.add('on'); f.focus(); });
  f.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Enter' || e.code === 'NumpadEnter') { rede.diz(f.value); fecha(); } else if (e.code === 'Escape') fecha(); }); f.addEventListener('keyup', e => e.stopPropagation()); f.addEventListener('blur', fecha);
  rede.mudou = mostra; mostra(); if (convite) $('amg').click();
}
