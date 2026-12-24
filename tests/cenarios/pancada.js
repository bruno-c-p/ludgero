// Pancada em gente de todo papel: quem passeia, quem acompanha, quem pedala, quem anda na calçada e quem está parado leva soco, tiro e explosão pelas mesmas funções do jogo.
// Depois, morador de bicicleta passa por cima de quem está no chão. python3 tests/play.py /tmp/f tests/cenarios/pancada.js 320 200
// Têm que dar 0: erro (exceção), dePe (levou e não caiu), sumiu (corpo sem lugar no mundo), naoVolta (vivo e não levantou) e destino (perdeu para onde ia)
return (async () => {
  const { G, P, I, life } = T, { quedas, tomba } = await import(new URL('js/queda.js', location.href).href), espera = ms => new Promise(f => setTimeout(f, ms)), papel = p => p.bk ? 'pedala' : p.lider ? 'acompanha' : p.guia ? 'passeia' : p.pose ? 'parado' : p.path ? 'calcada' : 0, l = [], erros = [];
  addEventListener('error', e => { erros.push(e.message); e.preventDefault(); }); G.wt = 1e9; P.god = 1; T.sky.hour = 15; T.sky.rainT = 0; quedas.q = 2;
  const povoa = () => { for (const p of [...G.peds]) p.remove(); for (const v of [...G.cars]) v.remove(); life.maxT = life.maxK = 0; P.x = 14; P.z = -30; P.y = T.WW.ground(14, -30, 200); for (const f of life.fixed) f[5] = 0; T.run(1 / 30); life.encher(I.cam, life.fr); T.run(.3); };
  const roda = (s, r) => { for (let i = 0; i < s * 30; i++) { try { T.run(1 / 30); } catch (e) { erros.push(e.message); } if (quedas.L.some(c => !Number.isFinite(c.b.x[0] + c.b.x[1] + c.b.x[2]))) { r.sumiu++; for (const c of [...quedas.L]) if (!Number.isFinite(c.b.x[0])) { c.fim(); if (c.o !== P) c.o.remove(); } } } if (erros.length) { r.erro++; r.qual = erros[0].slice(0, 80); erros.length = 0; } };
  const golpes = {
    async soco(p) { const s = Math.sin(p.yaw), c = Math.cos(p.yaw); P.x = p.x - s; P.z = p.z - c; P.y = p.y; P.yaw = p.yaw; p.hp = 30; const L = G.peds; G.peds = [p]; P.hit(); await espera(170); G.peds = L; },
    tiro(p) { const c = I.cam; c.position.set(p.x + 1.6, p.y + 1.3, p.z + .4); c.lookAt(p.x, p.y + 1.1, p.z); c.updateMatrixWorld(); P.ammo = 9; const L = G.peds; G.peds = [p]; P.shoot(I); G.peds = L; },
    explosao(p) { quedas.explode(p.x + 2.2, p.y, p.z + 1.2); },
  };
  for (const [nome, bate] of Object.entries(golpes)) for (const k of ['passeia', 'acompanha', 'pedala', 'calcada', 'parado']) {
    const r = { levou: 0, erro: 0, dePe: 0, sumiu: 0, naoVolta: 0, destino: 0 }, vivos = []; povoa();
    for (const p of G.peds.filter(p => papel(p) === k).slice(0, 3)) {
      if (p.gone || p.down > 0 || p.mole) continue; P.x = p.x + 3; P.z = p.z; P.y = p.y; roda(1 / 30, r); const destino = p.alvo; r.levou++; try { await bate(p); } catch (e) { erros.push(e.message); }
      if (!p.mole) r.dePe++; if (p.alvo !== destino) r.destino++; if (p.hp > 0) vivos.push(p); roda(1.5, r);
    }
    roda(14, r); for (const p of vivos) if (!p.gone && (p.mole || p.down > 0)) r.naoVolta++; l.push(`${nome} ${k}: ` + JSON.stringify(r));
  }
  for (const eu of [0, 1]) {
    const r = { passou: 0, erro: 0, sumiu: 0 }; for (let i = 0; i < 4; i++) {
      povoa(); const b = G.peds.find(p => p.bk && !p.lider); if (!b) continue; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), x = b.x + s * 2.6, z = b.z + c * 2.6; P.x = b.x + c * 4; P.z = b.z - s * 4; P.y = b.y; roda(1 / 30, r);
      const o = eu ? P : G.peds.find(p => p !== b && !p.bk && !p.pose); if (!o) continue; o.x = x; o.z = z; o.y = T.WW.ground(x, z, b.y + 1); o.h.g.position.set(x, o.y, z); o.h.g.visible = true; if (!tomba(o, { vx: 0, vz: 0, jx: 20, jz: 0 })) continue; if (eu) P.caido = 3; else { o.down = 6; o.D = 5; } r.passou++; roda(3, r); if (!Number.isFinite(P.x)) { P.x = 14; P.z = -30; }
    }
    l.push(`bicicleta por cima ${eu ? 'do jogador' : 'de pedestre'}: ` + JSON.stringify(r));
  }
  return '\n' + l.join('\n');
})();
