// O que aparece por cima da imagem: vida, estrelas, velocímetro, balas, recados e o quadro do drone. Os elementos, os números e os tempos são os de game/js/ui.js e
// game/js/drone.js; aqui eles recebem o que o WebAssembly conta (a lista de painel() em blood/jogo/jogo.blood, na mesma ordem).
import { selo, marca_ } from './mapa.js?v=e9c93c7503a6';

const $ = i => document.getElementById(i), corta = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const guarda = new Map(), muda = (e, k, v, f) => { let m = guarda.get(e); if (!m) guarda.set(e, m = {}); if (m[k] !== v) { m[k] = v; f(v); } };
const letra = (e, t) => muda(e, 'texto', t, v => e.textContent = v), estilo = (e, p, v) => muda(e, p, v, v => e.style[p] = v), classe = (e, n, on) => muda(e, '.' + n, !!on, v => e.classList.toggle(n, v));

// nomes(i): apelido do amigo número i; avisa(t): recado da sala, no canto; guardaForma(v): o corpo de quem treina mudou
// balcao: { escolhe(codigo), fecha(), guarda(reais) }
export function ligaPainel({ nomes, avisa, balcao, guardaForma }) {
  const dr = document.createElement('div'); dr.id = 'dr'; dr.innerHTML = '<div class="mira"><i></i><i></i><i></i><i></i></div><div class="n"><p class="so-tecla"><kbd>Espaço</kbd> sobe <kbd>Q</kbd> desce<br><kbd>Shift</kbd> mais rápido <kbd>C</kbd> câmera<br><kbd>Z</kbd> chama de volta</p><b></b><span></span></div>'; $('hud').append(dr);
  const alt = dr.querySelector('b'), lin = dr.querySelector('span'); let voos = 0, voava = false, treinava = false, guardou = 0, abriu = false, etapa = 0, some = 0, grande = 0, dica = 0;
  const toast = (t, d = 3.4) => { const e = $('toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(some); some = setTimeout(() => e.style.opacity = 0, d * 1000); };
  const big = (t, c = '', d = 4) => { $('bigt').textContent = t; $('bigs').textContent = ''; $('big').className = 'on ' + c; clearTimeout(grande); grande = setTimeout(() => $('big').className = '', d * 1000); };
  // ---- balcão: a frase de quem chega perto, a lista do que dá para fazer ali e o dinheiro, que só aparece quando muda ou quando se está num comércio ----
  const REAIS = new Intl.NumberFormat('pt-BR'), reais = v => 'R$ ' + REAIS.format(v); let bolso = null, ate = 0, lista = [], aberto = false, foco = 0;
  const usa = $('usa'), quadro = $('balcao'), linhas = $('opcoes');
  const escolhe = i => { const o = lista[i]; if (o) balcao.escolhe(o.codigo); }, destaca = () => [...linhas.children].forEach((b, i) => b.classList.toggle('foco', i === foco));
  $('balcaox').onclick = () => balcao.fecha();
  linhas.addEventListener('click', v => { const b = v.target.closest('button'); if (b) escolhe([...linhas.children].indexOf(b)); });
  function mostraBalcao(t) {
    const [cab, ...resto] = t.split('\n'), [sim, nome] = cab.split('\t'); const antes = aberto; aberto = sim === '1'; lista = resto.map(l => { const [codigo, nome, preco] = l.split('\t'); return { codigo: +codigo, nome, preco: +preco }; });
    const so = !aberto && lista.length === 1 ? lista[0].nome : '';
    $('chega').hidden = !nome || aberto; if (nome) { $('chegan').textContent = so ? `${so} (${nome})` : nome; usa.children[1].textContent = aberto ? 'Fechar' : so || 'Ver'; usa.children[2].textContent = aberto || so ? '' : nome; } usa.classList.toggle('tem', !!nome); classe(document.body, 'nobalcao', aberto); classe($('grana'), 'perto', !!nome);
    quadro.hidden = !aberto; if (!aberto) return; if (!antes) foco = 0; $('balcaon').textContent = nome;
    linhas.replaceChildren(...lista.map((o, i) => { const b = document.createElement('button'), k = document.createElement('kbd'), n = document.createElement('span'), p = document.createElement('b'); b.type = 'button'; k.className = 'so-tecla'; k.textContent = i + 1; n.textContent = o.nome; p.textContent = o.preco ? reais(o.preco) : ''; b.append(k, n, p); return b; })); destaca();
  }
  function recebe(d) {
    const T = performance.now() / 1000, [vida, estrelas, foge, arma, balas, em, kmh, marcha, giro, dano, tipo, moto, dentro, relogio, mira, voa, lente, alto, longe, rapido, fraco, t, fim, preso, , , nada, grana, treina, vezes, , forma] = d, dirige = em === 1;
    estilo($('hp'), 'width', Math.round(corta(vida / 100) * 100) + '%'); muda($('hpb'), 'c', vida < 25 ? 'bars low' : vida < 100 ? 'bars' : 'bars off', v => $('hpb').className = v);
    estilo($('arma'), 'display', arma && !voa ? 'flex' : 'none'); if (arma) letra($('wpn'), String(balas));
    estilo($('tr'), 'opacity', String(estrelas ? (foge && Math.sin(T * 8) > 0 ? .25 : 1) : 0)); muda($('stars'), 'n', estrelas, n => [...$('stars').children].forEach((e, i) => e.classList.toggle('on', i < n)));
    classe($('mm'), 'alerta', estrelas > 0); if (estrelas) classe($('mm'), 'azul', Math.sin(T * 9) < 0);
    estilo($('spd'), 'display', dirige && !relogio && !voa ? 'block' : 'none');
    if (dirige) { letra($('kmh'), String(Math.round(Math.abs(kmh)))); letra($('gear'), tipo & 3 ? '' : kmh < -1.8 ? 'R' : tipo === 4 ? 'D' : String(marcha + 1)); estilo($('rpm'), 'visibility', tipo === 1 || tipo === 2 && giro <= 0 ? 'hidden' : 'visible'); estilo($('rpm'), 'strokeDasharray', `${Math.round(corta(giro) * 270)} 360`); estilo($('dmg'), 'width', Math.round((1 - dano) * 100) + '%'); }
    classe(document.body, 'dentro', dentro === 1); classe(document.body, 'capacete', dentro === 2 && tipo !== 1 && tipo !== 2); classe(document.body, 'semrelogio', dentro > 0 && !relogio);
    estilo($('cross'), 'display', mira && !voa ? 'block' : 'none');
    if (!!voa !== voava) { voava = !!voa; if (voa) voos++; } classe(dr, 'on', voa); classe(dr, 'lente', lente); classe(dr, 'fraco', fraco); classe(dr, 'ajuda', voos < 3 && t < 14);
    if (voa) { letra(alt, Math.round(alto) + ' m'); letra(lin, fraco ? 'Sinal fraco: não vai mais longe' : `${Math.round(longe)} m de ti · ${Math.round(rapido)} km/h`); }
    if (fim !== etapa) { if (fim && !etapa) big(['SE LASCOU', 'PRESO', 'APAGOU'][preso], 'bad', 4); if (fim === 2) $('fade').className = 'on'; else if (!fim) $('fade').className = ''; etapa = fim; }
    if (grana !== bolso) { if (bolso !== null) { ate = T + 4; balcao.guarda(grana); } bolso = grana; letra($('grana'), reais(grana)); } classe($('grana'), 'on', T < ate);
    // academia: a barra enche do meio para a direita com músculo e para a esquerda secando; a forma fica guardada no aparelho
    classe($('treino'), 'on', treina); if (treina) { letra($('treino').firstChild, vezes ? `${vezes} ${vezes === 1 ? 'repetição' : 'repetições'}` : 'Treinando'); const b = $('treino').querySelector('i'), n = Math.round(forma * 500) / 10; estilo(b, 'left', `${Math.min(50, 50 + n)}%`); estilo(b, 'width', `${Math.abs(n)}%`); }
    if (T - guardou > 5 || treinava !== !!treina) { guardou = T; treinava = !!treina; muda(document.body, 'forma', Math.round(forma * 1000) / 1000, v => { if (abriu) guardaForma(v); abriu = true; }); }
    // os botões de dedo mudam com o que se está fazendo
    muda(document.body, 'm45', voa ? 'voo' : !em ? treina ? 'treino' : nada ? 'agua' : arma ? 'arma' : 'pe' : em === 2 ? 'carona' : moto ? 'moto' : 'carro', v => document.body.dataset.m45 = v);
  }
  const ditos = {
    2(t) { t = t.replace(/@(\d+)/, (_, i) => nomes(+i)); $('prompt').textContent = document.documentElement.classList.contains('toque') ? t.replace(/^[A-Z]: (\S)/, (_, l) => l.toUpperCase()) : t; $('prompt').style.display = t ? 'block' : 'none'; const b = $('entra'); if (b) { const rouba = /roubar/.test(t); b.classList.toggle('tem', /^F:/.test(t)); b.classList.toggle('rouba', rouba); b.children[1].textContent = rouba ? 'Roubar' : /carona/.test(t) ? 'Carona' : 'Entrar'; b.children[2].textContent = t.match(/\((.+)\)/)?.[1] || ''; } const u = $('usa'), faz = t.match(/^E: (.+)/)?.[1]; if (u) { u.classList.toggle('tem', !!faz); u.children[2].textContent = faz || ''; } },
    5(t) { $('street').textContent = t; }, 6(t) { $('zone').textContent = t; },
    10(t) { if (t) toast(t); },
    // nome do veículo em que se acabou de entrar; nas duas primeiras motos vai junto a dica do grau
    7(t) { const [nome, moto] = t.split('|'); if (nome) toast(+moto && dica++ < 2 ? `${nome}. ${document.documentElement.classList.contains('toque') ? 'Segura Grau' : 'Segura Shift'} e acelera pra dar grau` : nome); },
    12(t) { mostraBalcao(t); },
    // quem me derrubou; o número do quadro só serve para dois recados iguais não virarem um
    11(t) { avisa(t.split('|')[0].replace(/@(\d+)/, (_, i) => nomes(+i))); },
    // entrega de motoboy: prato, rua, segundos, estado da comida, metros e preço, uma vez por segundo
    14(t) {
      const e = $('ped'); e.classList.toggle('on', !!t); if (!t) return; const [prato, rua, seg, boa, metros, paga] = t.split('|'), s = Math.abs(+seg), [b, r, d, l] = e.children;
      b.textContent = prato; r.textContent = `${rua} · ${metros} m`; d.children[0].textContent = `${+seg < 0 ? '-' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; d.children[1].textContent = `R$ ${paga}${+seg > 0 ? ' + gorjeta' : ''}`; l.children[0].style.width = boa + '%';
      e.classList.toggle('pouco', +seg > 0 && +seg <= 20); e.classList.toggle('tarde', +seg <= 0); e.classList.toggle('amassou', +boa < 30);
    },
    // metros de um grau que acabou
    8(t) { const m = +t.split('|')[0]; if (!(m > 25)) return; let o = {}; try { o = JSON.parse(localStorage.getItem('gtasl_opt')) || {}; } catch { /* sem armazenamento */ } const b = m > (o.grau || 0); if (b) try { localStorage.setItem('gtasl_opt', JSON.stringify({ q: 1, sens: 1, vol: 1, inv: 0, ...o, grau: Math.round(m) })); } catch { /* idem */ } toast(`Grau de ${Math.round(m)} metros${b ? '. Teu recorde!' : ''}`); },
  };
  // no mapa pequeno, as marcas vão por cima do que a placa desenhou, no mesmo quadro de 375 por 250 do jogo
  const mini = $('mini'), pincel = mini.getContext('2d'); let limpo = true;
  function marcas([x, z, yaw, k, ...l]) {
    if ($('hud').className !== 'on') return; const w = mini.width, h = mini.height, oy = h * .62, a = yaw + Math.PI, c = Math.cos(a), s = Math.sin(a); if (!limpo) { pincel.clearRect(0, 0, w, h); limpo = true; }
    for (let i = 0; i < l.length; i += 3) { const X = (l[i] - x) * k, Z = (l[i + 1] - z) * k, m = marca_(l[i + 2], nomes); if (voava && m.n === 'Drone') continue; let u = X * c - Z * s + w / 2, q = X * s + Z * c + oy; if (u < 12 || q < 12 || u > w - 12 || q > h - 12) { if (!m.fica) continue; const dx = u - w / 2, dy = q - oy, t = Math.min(dx ? (w / 2 - 14) / Math.abs(dx) : 9, dy ? (dy > 0 ? h - oy - 14 : oy - 14) / Math.abs(dy) : 9); u = w / 2 + dx * t; q = oy + dy * t; } selo(pincel, u, q, m, m.s * 1.15); limpo = false; }
  }
  return { recebe, marcas, toast, balcao: { aberto: () => aberto, escolhe, anda(n) { foco = (foco + n + lista.length) % lista.length; destaca(); }, usa: () => escolhe(foco) }, big, diz: (i, t) => ditos[i]?.(t), esconde() { $('hud').className = ''; }, mostra() { $('hud').className = 'on'; } };
}
