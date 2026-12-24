// Medidor de fluidez: abre com ?medir (e ?q=0, 1 ou 2). Não faz parte do jogo; só é baixado quando pedido.
// Cada quadro termina com a leitura de um pixel, que espera a placa de vídeo acabar: "tudo" é o custo real do quadro, "js" é a parte do processador.
// Resolução fixa e mesmas câmeras sempre, para comparar antes e depois. O resultado fica em window.MEDIDA e no quadro da tela.
const CENAS = [['praca dia', 41, 48, -.84, 15], ['praca noite', 41, 48, -.84, 22], ['avenida dia', 60, -85, 2, 15], ['avenida noite', 60, -85, 2, 22], ['semaforo dia', -42, -140, -2.1, 15], ['semaforo noite', -42, -140, -2.1, 22]];
export async function medir(T, frame, carga) {
  const { R, sky, post, P, I, THREE } = T, sc = T.G.sc, gl = R.getContext(), qs = new URLSearchParams(location.search), N = +qs.get('n') || 40, px = new Uint8Array(4), S = { carga, tela: [T.G.rw, T.G.rh], placa: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER), cenas: {} };
  const quer = n => !qs.has('cena') || n.includes(qs.get('cena')); // ?cena=noite mede só as que têm esse nome; ?cortes mede só os cortes do programa dos materiais
  const caixa = document.createElement('pre'); caixa.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#000c;color:#fff;font:12px monospace;padding:8px;max-height:100vh;overflow:auto'; document.body.append(caixa);
  const respira = () => new Promise(r => setTimeout(r, 0)), espera = () => gl.espera ? gl.espera() : gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), med = a => +[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(2), p95 = a => +[...a].sort((x, y) => x - y)[a.length * .95 | 0].toFixed(2);
  const roda = async (fn, n = N) => { const js = [], tudo = []; for (let i = 0; i < Math.min(6, N); i++) fn(); await espera(); for (let i = 0; i < n; i++) { const t = performance.now(); fn(); const a = performance.now(); await espera(); tudo.push(performance.now() - t); js.push(a - t); if (i % 10 === 9) await respira(); } return { tudo: med(tudo), p95: p95(tudo), pior: +Math.max(...tudo).toFixed(1), js: med(js) }; };
  // como no jogo de verdade: processador e placa trabalham juntos, com até 2 quadros na fila. Milésimos por quadro, sem o limite da tela
  const corrido = async (fn, n = N) => { const F = [], cede = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }), pronta = async f => { while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED) await cede(); gl.deleteSync(f); }; fn(); await espera(); const t = performance.now(); for (let i = 0; i < n; i++) { fn(); F.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); await cede(); if (F.length > 2) await pronta(F.shift()); } for (const f of F) await pronta(f); return +((performance.now() - t) / n).toFixed(2); };
  // Compara duas versões na mesma rodada: pares de blocos curtos, A B B A, para a carga da máquina pesar igual nas duas. dif = mediana de (variante - normal) em ms; meio = metade central das diferenças.
  // Se a faixa do meio não cruza o zero, a diferença é de verdade. js é a mesma conta só do processador
  // Os 6 primeiros quadros de cada bloco não contam: a profundidade que o descarte usa leva alguns para chegar
  const par = async (fn, liga, desliga, pares = +qs.get('pares') || 24, quadros = 5) => {
    const bloco = async () => { const l = [], j = []; for (let i = 0; i < quadros + 6; i++) { const t = performance.now(); fn(); const a = performance.now(); await espera(); if (i > 5) { l.push(performance.now() - t); j.push(a - t); } await respira(); } return [med(l), med(j)]; }, normal = [], D = [], J = [], q = (l, k) => +[...l].sort((a, b) => a - b)[Math.min(l.length - 1, l.length * k | 0)].toFixed(2);
    liga(); for (let i = 0; i < 3; i++) { fn(); await espera(); await respira(); } desliga(); // a primeira vez prepara programas e não conta
    for (let i = 0; i < pares; i++) { let a, b; const varia = async () => { liga(); b = await bloco(); desliga(); }; if (i % 2) { await varia(); a = await bloco(); } else { a = await bloco(); await varia(); } normal.push(a[0]); D.push(b[0] - a[0]); J.push(b[1] - a[1]); } return { normal: q(normal, .5), dif: q(D, .5), meio: [q(D, .25), q(D, .75)], js: q(J, .5) };
  };
  const so = () => { R.info.autoReset = false; R.info.reset(); T.desenha(); const o = [R.info.render.calls, Math.round(R.info.render.triangles / 1e3)]; R.info.autoReset = true; return o; };
  const some = (teste, f) => { const l = []; sc.traverse(o => { if (o.isMesh && o.visible && teste(o)) l.push([o, o.layers.mask]); }); return [() => l.forEach(([o]) => o.layers.mask = 0), () => l.forEach(([o, m]) => o.layers.mask = m)]; };
  const chave = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return (m.customProgramCacheKey?.() || '').slice(1); }; // o jogo põe um k na frente do nome
  const luz = R.shadowMap, rt = post.rt, msaa0 = rt.samples, w = post.w, h = post.h, fim = post.taa ? [post.W, post.H, ...post.AB] : [], passe = post.pass.bind(post), msaa = n => { rt.samples = n; rt.dispose(); };
  let amb, po;
  // corta um pedaço do programa dos materiais, para saber quanto cada conta por ponto da tela custa. f(texto, nome do material) devolve o texto novo
  const entre = (t, a, b, novo = '') => { const i = t.indexOf(a), j = t.indexOf(b, i); return i < 0 || j < 0 ? t : t.slice(0, i + a.length) + '\n' + novo + '\n' + t.slice(j); }, inc = n => `#include <${n}>`;
  const corta = (nome, f) => { let l; return [() => { l = new Map(); let n = 0; sc.traverse(o => { for (const m of [o.material].flat()) { if (!m?.customProgramCacheKey || l.has(m) || !/^k/.test(m.customProgramCacheKey() || '')) continue; const a = m.onBeforeCompile, b = m.customProgramCacheKey, k = b.call(m).slice(1); l.set(m, [a, b]); m.onBeforeCompile = (s, r) => { a.call(m, s, r); const t = f(s.fragmentShader, k); if (t !== s.fragmentShader) n++; s.fragmentShader = t; }; m.customProgramCacheKey = () => b.call(m) + nome; m.needsUpdate = true; } }); T.desenha(); S.cortes = { ...S.cortes, [nome]: n }; }, () => { for (const [m, [a, b]] of l) { m.onBeforeCompile = a; m.customProgramCacheKey = b; m.needsUpdate = true; } T.desenha(); }]; };
  const semSol = THREE.ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight', 'NADA_( directLight'), CORTES = {
    'corta postes': t => t.replace('if(acende>0.&&q_.x>0.', 'if(false&&q_.x>0.'), 'corta farois': t => t.replace('for(int i=0;i<10;i++){ if(i>=uFaN) break;', 'for(int i=0;i<0;i++){'),
    'corta sol': t => t.replace(inc('lights_fragment_begin'), '#define NADA_(a,b,c,d,e,f,g)\n' + semSol), 'corta ambiente': t => t.replace(inc('lights_fragment_maps'), '').replace(inc('lights_fragment_end'), ''), 'corta nevoa': t => t.replace('gl_FragColor.rgb=atmos(gl_FragColor.rgb,vWP);', ''),
    ...Object.fromEntries([['vitrines', /^bld(?!L)/], ['paredes', /^bldL/], ['ruas', /^p_/], ['terreno', /^terr/], ['tudo', /^(bld|p_|terr)/]].map(([n, re]) => ['so luz ' + n, (t, k) => re.test(k) ? [['color_fragment', 'alphamap_fragment'], ['roughnessmap_fragment', 'metalnessmap_fragment'], ['metalnessmap_fragment', 'normal_fragment_begin'], ['normal_fragment_maps', 'clearcoat_normal_fragment_begin']].reduce((t, [a, b]) => entre(t, inc(a), inc(b)), t).replace('totalEmissiveRadiance+=gEm;', '') : t])),
  };
  const { ordem } = await import('./lote.js'), VAR = {
    'ordem antiga': [() => R.setOpaqueSort(null), () => R.setOpaqueSort(ordem)],
    'com descarte': [() => { T.TAPA.liga = true; }, () => { T.TAPA.liga = false; }], // deixa de desenhar o que está tapado (tapado.js), que vem desligado
    'sem previa': [() => T.PREVIA.troca(false), () => T.PREVIA.troca(true)], // folha numa passada só, com recorte
    'folha depois': [() => T.PREVIA.vez(6), () => T.PREVIA.vez(-1)], // grava a folha depois das paredes e do chão, que então são pintados também atrás da copa
    'sem sombra nova': [() => { luz.autoUpdate = false; }, () => { luz.autoUpdate = true; }],
    'sombra sem guardar': [() => { T.sky.sun.shadow.guarda = false; }, () => { T.sky.sun.shadow.guarda = true; }],
    'sombra num passe': [() => { T.sky.sun.shadow.passe = !T.sky.sun.shadow.passe; }, () => { T.sky.sun.shadow.passe = !T.sky.sun.shadow.passe; }],
    'sem pos': [() => { post.pass = (m, ...a) => { if (m === post.mf) passe(m, ...a); }; }, () => { delete post.pass; }],
    'sem oclusao': [() => { post.pass = (m, ...a) => { if (m !== post.mao && m !== post.mbl) passe(m, ...a); }; }, () => { delete post.pass; }],
    ...(post.taa ? Object.fromEntries(Object.keys(post.fx).map(k => ['sem ' + k, [() => { post.fx[k] = false; }, () => { post.fx[k] = true; }]])) : {}), // um por efeito de efeitos.js
    'sem msaa': [() => msaa(0), () => msaa(msaa0)],
    'msaa 2': [() => msaa(2), () => msaa(msaa0)],
    'cor de 64 bits': [() => post.cor(true), () => post.cor(post.q > 1)],
    'sem ambiente': [() => { amb = sc.environment; sc.environment = null; }, () => { sc.environment = amb; }],
    'sem farois': [() => { T.noite.semFarol = 1; }, () => { T.noite.semFarol = 0; }],
    'sem postes': [() => { po = T.U.uLampB.value.x; T.U.uLampB.value.x = 1e7; }, () => { T.U.uLampB.value.x = po; }],
    'sem leitura de sombra': [() => { sc.traverse(o => { if (o.isMesh && o.receiveShadow) { o.receiveShadow = false; o.leu = 1; } }); }, () => { sc.traverse(o => { if (o.leu) { o.receiveShadow = true; delete o.leu; } }); }],
    'meia resolucao': [() => { post.size(w >> 1, h >> 1, ...fim); }, () => { post.size(w, h, ...fim); }],
    'tela minima': [() => { post.size(w >> 3, h >> 3, ...fim); }, () => { post.size(w, h, ...fim); }], // sobra só processador, chamadas e vértices
    'cor lisa': [() => { sc.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0x888888 }); }, () => { sc.overrideMaterial.dispose(); sc.overrideMaterial = null; }],
    ...Object.fromEntries([['predios', /^bld/], ['terreno', /^terr/], ['ruas', /^p_/], ['mato', /^(arv|capim|folha|imp|pcfol|pqtufo|caidas)/], ['gente', /^(avatar|chapeu)/], ['carros', /^(fusca|carro)/], ['agua', /^agua/], ['copas', /^(arv|imp|pcfol)/], ['capim', /^(capim|folha|pqtufo|caidas)/]].map(([n, re]) => ['sem ' + n, (() => { let v; return [() => { v = some(o => re.test(chave(o))); v[0](); }, () => v[1]()]; })()])),
    ...(qs.has('cortes') ? Object.fromEntries(Object.entries(CORTES).map(([n, f]) => [n, corta(n, f)])) : {}),
  };
  const poe = (x, z, yaw, hora) => { sky.hour = hora; if (P.car) P.exit(1); P.x = x; P.z = z; P.y = T.WW.ground(x, z, T.WW.H(x, z) + 2); P.vx = P.vz = P.vy = 0; I.yaw = yaw; I.pitch = -.12; for (const k in T.keys) T.keys[k] = 0; for (let i = 0; i < 30; i++) frame(1 / 30); };
  // a quadra completa chega por distância: espera tudo o que o lugar pede entrar, até ficar 2 s sem mudar
  const assenta = async () => { let antes = '', t = performance.now(), fim = t + 60000; while (performance.now() < fim && performance.now() - t < 2000) { frame(1 / 60); await new Promise(r => setTimeout(r, 50)); await T.Quadras.prontas(); const c = JSON.stringify(T.Quadras.conta()); if (c !== antes) { antes = c; t = performance.now(); } } return T.Quadras.conta(); };
  // ?cena=bairro: a rua com mais casas novas em volta; com &em=x,z,ângulo mede em outro lugar. Fica fora da medição comum, que já é longa
  const BAI = (qs.get('em') || '-123.1,-429.7,.88').split(',').map(Number), bairro = (qs.get('cena') || '').includes('bairro'), novas = new Set(['bairro dia', 'bairro noite']);
  if (bairro) CENAS.push(['bairro dia', ...BAI, 15], ['bairro noite', ...BAI, 22]);
  T.resume(); T.ui.toggleMap(false);
  for (const [nome, x, z, yaw, hora] of CENAS) { if (!quer(nome)) continue;
    caixa.textContent = 'Medindo: ' + nome; poe(x, z, yaw, hora); const c = S.cenas[nome] = {}; if (novas.has(nome)) c.quadras = await assenta(); c.jogo = await roda(() => frame(1 / 60)); c.chamadas = so(); c.desenho = await roda(T.desenha); c.corrido = await corrido(() => frame(1 / 60), N * 2);
    if (gl.qs) { const M = {}; gl.tempos = t => { (M['tudo na placa'] ||= []).push(t.tudo); const s = {}; for (const [n, v] of t.passes) s[n] = (s[n] || 0) + v; for (const n in s) (M[n] ||= []).push(s[n]); }; for (let i = 0; i < 20; i++) { T.desenha(); await espera(); await respira(); } gl.tempos = null; c.passes = Object.fromEntries(Object.entries(M).map(([n, l]) => [n, med(l)])); } // ?gpu=tempos: quanto a placa leva em cada passe
    // ?par=com descarte,sem previa compara só essas, alternadas com o jogo normal
    if (qs.has('par')) { for (const v of qs.get('par').split(',')) if (VAR[v]) { caixa.textContent = `Medindo: ${nome}, ${v}`; c[v] = await par(T.desenha, ...VAR[v]); } } else if (!qs.has('rapido')) for (const v in VAR) { if (qs.has('cortes') && !(v in CORTES)) continue; VAR[v][0](); c[v] = await roda(T.desenha, Math.max(1, N >> 1)); VAR[v][1](); }
  }
  if (!qs.has('par')) {
  for (const [nome, x, z, yaw, hora] of [['andando dia', 41, 48, -.84, 15], ['andando noite', 41, 48, -.84, 22]]) { if (!quer(nome)) continue; caixa.textContent = 'Medindo: ' + nome; poe(x, z, yaw, hora); T.keys.KeyW = T.keys.ShiftLeft = 1; S.cenas[nome] = { jogo: await roda(() => frame(1 / 60), N * 6) }; T.keys.KeyW = T.keys.ShiftLeft = 0; }
  // dirigindo: o carro é levado pela rua a 50 km/h, sempre pelo mesmo caminho
  const { W, along } = T.WW, rua = W.roads.filter(r => r.car && !r.b && Math.hypot(r.p[0][0], r.p[0][1]) < 350).sort((a, b) => b.len - a.len)[0];
  for (const hora of [15, 22]) {
    const nome = 'dirigindo ' + (hora === 15 ? 'dia' : 'noite'); if (!quer(nome)) continue; caixa.textContent = 'Medindo: ' + nome; const [x, z, tx, tz] = along(rua, 0); poe(x, z, Math.atan2(tx, tz), hora); const v = new T.Veh('fusca', x, z, I.yaw); P.startEnter(v); for (let i = 0; i < 90 && !P.car; i++) frame(1 / 30);
    let d = 0; S.cenas[nome] = { noCarro: !!P.car, rua: Math.round(rua.len), jogo: await roda(() => { d = (d + 14 / 60) % rua.len; const [x, z, tx, tz] = along(rua, d); v.x = x; v.z = z; v.yaw = Math.atan2(tx, tz); v.vx = tx * 14; v.vz = tz * 14; I.yaw = v.yaw; frame(1 / 60); }, N * 7) }; P.exit(1); v.remove();
  }
  // dirigindo pela rua do bairro a 50 km/h: começa 120 m antes do ponto e passa por ele, com as quadras chegando no caminho como no jogo
  if (bairro) for (const hora of [15, 22]) {
    const nome = 'dirigindo bairro ' + (hora === 15 ? 'dia' : 'noite'); if (!quer(nome)) continue; caixa.textContent = 'Medindo: ' + nome;
    const rs = W.roads.filter(r => r.car && !r.b), r0 = T.WW.nearestRoad(BAI[0], BAI[1], r => r.car && !r.b).r, usadas = new Set([r0]), junto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1; let c = r0.p.map(p => [p[0], p[1]]);
    for (let i = 0; i < 2; i++) { for (let n; (n = rs.find(r => !usadas.has(r) && r.n === r0.n && (junto(r.p[0], c.at(-1)) || junto(r.p.at(-1), c.at(-1)))));) { usadas.add(n); c.push(...(junto(n.p[0], c.at(-1)) ? n.p : [...n.p].reverse()).slice(1).map(p => [p[0], p[1]])); } c.reverse(); }
    const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const em = d => { let i = 1; while (i < c.length - 1 && L[i] < d) i++; const a = c[i - 1], b = c[i], l = L[i] - L[i - 1] || 1, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, k = d - L[i - 1]; return [a[0] + tx * k, a[1] + tz * k, tx, tz]; }, fim = L.at(-1);
    let meio = 0, md = 1e9; for (let d = 0; d < fim; d += 2) { const [x, z] = em(d), D = Math.hypot(x - BAI[0], z - BAI[1]); if (D < md) { md = D; meio = d; } }
    let d = Math.max(0, meio - 120); const [x, z, tx, tz] = em(d), d0 = d; poe(x, z, Math.atan2(tx, tz), hora); await assenta(); const v = new T.Veh('fusca', x, z, I.yaw); P.startEnter(v); for (let i = 0; i < 90 && !P.car; i++) frame(1 / 30);
    const jogo = await roda(() => { d = Math.min(fim, d + 14 / 60); const [x, z, tx, tz] = em(d); v.x = x; v.z = z; v.yaw = Math.atan2(tx, tz); v.vx = tx * 14; v.vz = tz * 14; I.yaw = v.yaw; frame(1 / 60); }, N * 25); S.cenas[nome] = { noCarro: !!P.car, rua: r0.n, metros: Math.round(d - d0), jogo }; P.exit(1); v.remove();
  }
  // de dentro do Fusca, parado na rua: o carro inteiro e cada parte dele fora do desenho
  for (const hora of [15, 22]) {
    const nome = 'dentro ' + (hora === 15 ? 'dia' : 'noite'); if (!quer(nome)) continue; caixa.textContent = 'Medindo: ' + nome; const [x, z, tx, tz] = along(rua, 60); poe(x, z, Math.atan2(tx, tz), hora); const v = new T.Veh('fusca', x, z, I.yaw); P.startEnter(v); for (let i = 0; i < 90 && !P.car; i++) frame(1 / 30); T.setCam(3); for (let i = 0; i < 20; i++) frame(1 / 30);
    const meu = o => { for (; o; o = o.parent) if (o === v.m.g) return true; return false; }, c = S.cenas[nome] = { dentro: !!T.cab.v, jogo: await roda(() => frame(1 / 60)), desenho: await roda(T.desenha) };
    for (const [n, f] of [['sem carro', meu], ['sem lataria', o => meu(o) && chave(o) === 'fuscaP'], ['sem vidro', o => meu(o) && chave(o) === 'fuscaV'], ['sem forro', o => meu(o) && chave(o) === 'fuscaI'], ['so carro', o => !meu(o)]]) { const [tira, volta] = some(f); tira(); c[n] = await roda(T.desenha, Math.max(1, N >> 1)); volta(); }
    T.setCam(0); P.exit(1); v.remove();
  }
  }
  window.MEDIDA = S; caixa.textContent = JSON.stringify(S, (k, v) => v && v.tudo ? `${v.tudo} ms (p95 ${v.p95}, pior ${v.pior}, js ${v.js})` : v, 1); console.log('MEDIDA ' + JSON.stringify(S));
}
