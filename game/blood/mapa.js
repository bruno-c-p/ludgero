// Mapa grande (M): a cidade em traço, com nome de rua e de lugar, os amigos da sala e o caminho até o ponto marcado.
// Quem calcula o caminho é blood/jogo/rota.blood; aqui só se desenha o que ele manda e se lê o mesmo world.json que o jogo já baixou.
const $ = i => document.getElementById(i), PRINCIPAL = /primary|secondary|tertiary/, CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c'];
const LUGARES = [['Igreja Matriz São Ludgero', 13.6, -3.1], ['Pórtico', 2204, -928], ['Morro da Cruz', -1087, 3953.8]];
const meio = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; };
const traco = (p, fecha) => { const t = new Path2D(); for (let i = 0; i < p.length; i += 2) t[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); if (fecha) t.closePath(); return t; };

function monta(d) {
  const ruas = [new Path2D(), new Path2D(), new Path2D()], nomes = new Map(), casas = new Path2D();
  for (const [classe, , , , , nome, p] of d.roads) {
    if (/service|unknown|footway|steps|path/.test(classe)) continue; const k = PRINCIPAL.test(classe) ? 2 : classe === 'track' ? 0 : 1; ruas[k].addPath(traco(p)); if (!nome) continue;
    let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); const o = nomes.get(nome); if (o && o.l >= l) continue;
    let s = l / 2, i = 2; for (; i < p.length - 2; i += 2) { const q = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s < q) break; s -= q; }
    const x = p[i] - p[i - 2], z = p[i + 1] - p[i - 1], q = Math.hypot(x, z) || 1; let a = Math.atan2(z, x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; nomes.set(nome, { nome, l, a, x: p[i - 2] + x / q * s, z: p[i - 1] + z / q * s, k });
  }
  for (const [, , , [x, z], a, hx, hz] of d.bld) { const c = Math.cos(a), s = Math.sin(a), P = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); casas.addPath(traco(P.flat(), 1)); }
  const lugares = [...LUGARES, ...d.parks.filter(p => p[0]).map(p => [p[0], ...meio(p[2])])]; for (const [n, re] of [['Rua Coberta', /Teresinha M/], ['Museu da Colonização', /Museu da Col/]]) { const o = d.bld.find(o => re.test(o[9])); if (o) lugares.push([n, ...o[3]]); }
  const verde = new Path2D(), agua = new Path2D(); for (const p of [d.praca, ...d.parks.map(p => p[2])]) verde.addPath(traco(p, 1)); for (const p of d.lakes) agua.addPath(traco(p, 1));
  return { ruas, casas, verde, agua, rio: traco(d.river.flatMap(p => [p[0], p[1]])), larga: 38, lugares, nomes: [...nomes.values()].sort((a, b) => b.k - a.k || b.l - a.l) };
}

// onde() devolve { x, z, yaw, amigos: [[x, z, número]] }; marca(x, z) pede o caminho e marca() desiste; solta() larga as teclas que estavam apertadas
export function ligaMapa({ onde, marca, solta }) {
  const c = $('mapa'), g = c.getContext('2d'), dedos = new Map(); let M = null, aberto = false, cx = 0, cz = 0, k = .9, alvo = null, rota = [], andou = 0, abertura = 0;
  function desenha() {
    if (!aberto) return; const r = Math.min(2, devicePixelRatio), w = innerWidth, h = innerHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#10151c'; g.fillRect(0, 0, w, h); const X = x => (x - cx) * k + w / 2, Z = z => (z - cz) * k + h / 2; if (!M) return;
    g.setTransform(r * k, 0, 0, r * k, r * (w / 2 - cx * k), r * (h / 2 - cz * k)); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#24423a'; g.fill(M.verde); g.strokeStyle = g.fillStyle = '#1b3e5c'; g.lineWidth = M.larga; g.stroke(M.rio); g.fill(M.agua); if (k > .35) { g.fillStyle = '#28303b'; g.fill(M.casas); }
    for (const [i, cor, m] of [[0, '#4c4a47', 3], [1, '#8d97a4', 7], [2, '#ece2be', 9]]) { g.strokeStyle = cor; g.lineWidth = Math.max(m, [.6, 1, 2][i] / k); g.stroke(M.ruas[i]); }
    if (rota.length > 3) { g.strokeStyle = '#b24bff'; g.lineWidth = Math.max(6, 5 / k); g.stroke(traco(rota)); }
    g.setTransform(r, 0, 0, r, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; const usado = [], P = onde();
    const nome = (t, x, z, a, f, cor) => { if (x < -40 || z < 0 || x > w + 40 || z > h) return; g.font = f; const l = g.measureText(t).width / 2, mx = Math.abs(Math.cos(a)) * l + 8, mz = Math.abs(Math.sin(a)) * l + 9; if (usado.some(u => Math.abs(u[0] - x) < u[2] + mx && Math.abs(u[1] - z) < u[3] + mz)) return; usado.push([x, z, mx, mz]); g.save(); g.translate(x, z); g.rotate(a); g.lineWidth = 4; g.strokeStyle = '#10151ce0'; g.strokeText(t, 0, 0); g.fillStyle = cor; g.fillText(t, 0, 0); g.restore(); };
    usado.push([X(P.x), Z(P.z), 12, 12]); if (k > .14) for (const [t, x, z] of M.lugares) nome(t, X(x), Z(z), 0, '650 14px system-ui,sans-serif', '#ffd84a'); for (const o of M.nomes) if (o.l * k > (o.k === 2 ? 60 : 95)) nome(o.nome, X(o.x), Z(o.z), o.a, '500 12px system-ui,sans-serif', '#fff');
    const bola = (x, z, cor, m) => { g.beginPath(); g.arc(X(x), Z(z), m, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0c0f14'; g.stroke(); }; if (alvo) bola(alvo[0], alvo[1], '#b24bff', 8); for (const [x, z, i] of P.amigos) bola(x, z, CORES[(i + 5) % 6], 7);
    g.save(); g.translate(X(P.x), Z(P.z)); g.rotate(Math.PI - P.yaw); g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0c0f14'; g.stroke(); g.restore();
  }
  const gira = () => { if (!aberto) return; desenha(); setTimeout(() => requestAnimationFrame(gira), 120); };
  async function abre(v = !aberto) {
    if (v === aberto) return; aberto = v; document.body.classList.toggle('mapa', v); if (!v) return; solta(); document.exitPointerLock?.(); const p = onde(); cx = p.x; cz = p.z; abertura = performance.now(); gira();
    if (!M) try { M = monta(await (await fetch('../data/world.json')).json()); } catch (x) { console.warn('sem mapa', x); }
  }
  const zoom = (f, x, y) => { const n = Math.max(.07, Math.min(4, k * f)), a = x - innerWidth / 2, b = y - innerHeight / 2; cx += a / k - a / n; cz += b / k - b / n; k = n; desenha(); };
  c.addEventListener('wheel', v => { v.preventDefault(); zoom(Math.exp(-v.deltaY * .0015), v.clientX, v.clientY); }, { passive: false });
  c.addEventListener('pointerdown', v => { c.setPointerCapture(v.pointerId); if (!dedos.size) andou = 0; else andou = 99; dedos.set(v.pointerId, [v.clientX, v.clientY]); });
  c.addEventListener('pointermove', v => { const d = dedos.get(v.pointerId); if (!d) return; const x = v.clientX - d[0], y = v.clientY - d[1], o = [...dedos].find(([i]) => i !== v.pointerId)?.[1]; andou += Math.hypot(x, y); if (o) { const a = Math.hypot(d[0] - o[0], d[1] - o[1]), b = Math.hypot(v.clientX - o[0], v.clientY - o[1]); if (a > 10) zoom(b / a, (v.clientX + o[0]) / 2, (v.clientY + o[1]) / 2); } else { cx -= x / k; cz -= y / k; } d[0] = v.clientX; d[1] = v.clientY; desenha(); });
  c.addEventListener('pointerup', v => { if (dedos.delete(v.pointerId) && !dedos.size && andou < 8 && performance.now() - abertura > 250) { const x = (v.clientX - innerWidth / 2) / k + cx, z = (v.clientY - innerHeight / 2) / k + cz; if (alvo && Math.hypot(alvo[0] - x, alvo[1] - z) * k < 16) { alvo = null; rota = []; marca(); } else { alvo = [x, z]; marca(x, z); } desenha(); } }); c.addEventListener('pointercancel', v => dedos.delete(v.pointerId));
  addEventListener('keydown', v => { if (v.repeat || v.metaKey || v.ctrlKey || v.target.matches?.('input')) return; if (v.code === 'KeyM') abre(); if (v.code === 'Escape') abre(false); }); for (const i of ['mb', 'mx']) $(i).addEventListener('click', () => { abre(); $(i).blur(); }); addEventListener('resize', desenha);
  // o caminho novo chega a cada segundo e pouco; vazio quer dizer que se chegou
  return { rota(d) { rota = Array.from(d); if (!d.length) alvo = null; }, abre, aberto: () => aberto };
}
