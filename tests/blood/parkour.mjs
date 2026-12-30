import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const M = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
// x, z e altura do topo, para onde se cruza e metade da espessura
const GRADIL = [-23.75, -65, 49.675, -2.467, .08], MURO = [-121.73, 183.48, 49.536, -2.234, .1], PAREDE = [53.24, -74.98, 51.493, .841, .2];

/** Abre o jogo, joga por `aperta` e `solta`, e só o tempo do jogo passa: cada quadro vale 1/60 s. */
async function joga(como, opcoes, comandos) {
  const c = await b.newContext({ viewport: { width: 800, height: 400 }, ...opcoes }), p = await c.newPage(); p.on('pageerror', x => confere(false, 'erro na página', String(x).slice(0, 300)));
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&escala=.4`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}await T.pronto();
    window.passa=(n,m)=>{let furou=0,alto=-99;const [x,z,topo,yaw,e]=m;let s;for(let i=0;i<n;i++){T.e.jogo_perdoa(T.jogo);T.quadro(1/60);s=(T.n(T.GAME.x)-x)*Math.sin(yaw)+(T.n(T.GAME.z)-z)*Math.cos(yaw);if(Math.abs(s)<e&&T.n(T.GAME.bodyY)<topo-.8)furou++;alto=Math.max(alto,T.n(T.GAME.bodyY)-topo)}return{furou,alto,s,pes:T.n(T.GAME.bodyY)-topo,v:T.n(T.GAME.speed)}};
    window.poe=async(m,longe)=>{const [x,z,,yaw]=m;T.e.jogo_vai(T.jogo,x-Math.sin(yaw)*longe,z-Math.cos(yaw)*longe,yaw,15);await T.pronto();passa(20,m)}})()`);
  const { anda, para, pula, larga } = await comandos(p), poe = (m, longe) => p.evaluate(([m, l]) => poe(m, l), [m, longe]), passa = (n, m) => p.evaluate(([n, m]) => passa(n, m), [n, m]);
  const chega = async (m, ate) => { let r, furou = 0; for (let k = 0; k < 80; k++) { r = await passa(3, m); furou += r.furou; if (r.s > ate) break; } return furou; };

  await poe(GRADIL, 5); await anda(); let r = await passa(130, GRADIL); await para(); confere(r.s > 2 && !r.furou, `${como}: correndo, salta a mureta`, `terminou a ${r.s.toFixed(1)} m dela`);
  await poe(MURO, 3); await anda(); let furou = await chega(MURO, -.75); await pula(); await passa(12, MURO); await larga(); await para(); r = await passa(120, MURO); furou += r.furou;
  confere(Math.abs(r.pes) < .05 && Math.abs(r.s) < .25 && !furou, `${como}: com o pulo, termina em cima do muro de 2 m`, `pés a ${r.pes.toFixed(2)} m do topo`);
  await anda(); r = await passa(60, MURO); await para(); confere(r.s > .3 && r.pes < -1, `${como}: anda e desce do outro lado`);
  await poe(PAREDE, 2.4); await anda(); furou = await chega(PAREDE, -.75); let alto = -99; for (let k = 0; k < 4; k++) { await pula(); r = await passa(20, PAREDE); await larga(); const q = await passa(25, PAREDE); furou += r.furou + q.furou; alto = Math.max(alto, r.alto, q.alto); r = q; } await para();
  confere(r.s < -.3 && alto < -1.8 && !furou, `${como}: não sobe nem atravessa a parede de 3 m`, `chegou a ${(-alto).toFixed(1)} m do topo`);
  await c.close();
}
await joga('teclado', {}, async p => ({ anda: async () => { await p.keyboard.down('KeyW'); await p.keyboard.down('ShiftLeft'); }, para: async () => { await p.keyboard.up('KeyW'); await p.keyboard.up('ShiftLeft'); }, pula: () => p.keyboard.down('Space'), larga: () => p.keyboard.up('Space') }));
await joga('toque', { hasTouch: true, isMobile: true }, async p => {
  const cdp = await p.context().newCDPSession(p), botao = await p.getByRole('button', { name: 'Pular' }).boundingBox(), dedos = new Map(), manda = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...dedos].map(([id, [x, y]]) => ({ id, x, y })) });
  return {
    anda: async () => { dedos.set(1, [150, 280]); await manda('touchStart'); dedos.set(1, [150, 200]); await manda('touchMove'); }, para: async () => { dedos.delete(1); await manda('touchEnd'); },
    pula: async () => { dedos.set(2, [botao.x + botao.width / 2, botao.y + botao.height / 2]); await manda('touchStart'); }, larga: async () => { dedos.delete(2); await manda('touchEnd'); },
  };
});
await b.close(); s.close(); process.exit(ruins ? 1 : 0);
