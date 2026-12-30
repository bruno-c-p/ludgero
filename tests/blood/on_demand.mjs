// The game opens before the programs that can wait. Each scene opens in a page of its own and stops in time. It is photographed without those programs, then they arrive, and the very same moment is photographed again:
// nothing may be missing or painted wrong. A third photo of that moment is wrong on purpose and has to be refused, or the limits below prove nothing. OUT=<folder> keeps the photos. --light does it with the drawing that Leve uses on a computer.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), OUT = process.env.OUT, LIGHT = process.argv.includes('--light');
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), errors = [];
// [name, how to get there, how far apart the first two photos may be: mean of the blocks and worst block, what the third gets wrong: the programs that draw nothing, or code to run]
const SCENES = [
  ['start', 'T.e.jogo_vai(j,41.2,-27.8,-.84,19.05)', 1, 6, /gK>\.01&&T!=5/], ['noon', 'T.e.jogo_vai(j,41.2,-27.8,-.84,12)', 1, 6, /ramo_\(/], ['night', 'T.e.jogo_vai(j,60,-85,2,22)', 1, 6, 'lamps'],
  // the shadow of a dented car is the one of a whole car until its program arrives. Only its outline on the ground may differ, in the blocks given last (left, top, right, bottom), and the rest of the picture is held to 6.
  // Leve does not soften the edge of a shadow, so the same outline weighs more there
  ['dented car at noon', 'T.e.jogo_vai(j,T.n(T.GAME.ownCarX)+4,T.n(T.GAME.ownCarZ)+1,-1.9,12);T.e.jogo_lata(j,0,0x36db6d);seconds=90', 1, LIGHT ? 26 : 20, 'T.e.jogo_lata(j,0,0)', [10, 8, 18, 12]],
  ['dented car at night', 'T.e.jogo_vai(j,T.n(T.GAME.ownCarX)+4,T.n(T.GAME.ownCarZ)+1,-1.9,22);T.e.jogo_lata(j,0,0x36db6d);seconds=90', 1, 12, 'T.e.jogo_lata(j,0,0)'],
  // drops, ripples and reflections are what arrives later
  ['rain', 'T.e.jogo_vai(j,41.2,-27.8,-.84,15);T.e.jogo_tempo(j,1,-1);seconds=8', 9, 80, /vec3 capim\(vec2 p\)/],
];
const photo = `(()=>{const c=document.getElementById('tela'),o=document.createElement('canvas');T.quadro(-1);o.width=c.width;o.height=c.height;const g=o.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);const d=g.getImageData(0,0,o.width,o.height).data,W=32,H=18,q=new Array(W*H*3).fill(0),n=new Array(W*H).fill(0);for(let y=0;y<o.height;y+=2)for(let x=0;x<o.width;x+=2){const k=(y*H/o.height|0)*W+(x*W/o.width|0),i=(y*o.width+x)*4;n[k]++;for(let e=0;e<3;e++)q[k*3+e]+=d[i+e]}return{q:q.map((v,i)=>v/n[i/3|0]),url:o.toDataURL('image/jpeg',.9)}})()`;
let bad = 0; const keep = (n, u) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n.replaceAll(' ', '-') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); } };
const apart = (a, z) => { const d = a.q.map((v, k) => Math.abs(v - z.q[k])); return [d.reduce((x, y) => x + y, 0) / d.length, Math.max(...d)]; };
const ELSEWHERE = 6, outside = (a, z, [left, top, right, bottom]) => Math.max(...a.q.map((v, k) => { const x = Math.floor(k / 3) % 32, y = Math.floor(k / 96); return x >= left && x <= right && y >= top && y <= bottom ? 0 : Math.abs(v - z.q[k]); }));
async function scene([name, how, mean, worst, wrong, place]) {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', x => errors.push(`${name}: ${x}`)); p.on('console', m => m.type() === 'error' && !/favicon|\/sala\//.test(m.location().url) && errors.push(`${name}: ${m.text().slice(0, 300)}`));
  await p.addInitScript(() => {
    const G = WebGL2RenderingContext.prototype, source = G.shaderSource, attach = G.attachShader, use = G.useProgram, text = new WeakMap(), parts = new WeakMap(); let gone = false; window.BREAK = null;
    G.shaderSource = function (h, t) { text.set(h, t); return source.call(this, h, t); }; G.attachShader = function (q, h) { parts.set(q, (parts.get(q) || '') + text.get(h)); return attach.call(this, q, h); };
    G.useProgram = function (q) { gone = BREAK instanceof RegExp && !!q && BREAK.test(parts.get(q)); return use.call(this, q); };
    const active = G.activeTexture, bind = G.bindTexture; // the table of the lamps is always in place 14
    for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays']) { const draw = G[k]; G[k] = function (...a) { if (gone) return; if (BREAK === 'lamps') { const was = this.getParameter(this.ACTIVE_TEXTURE); active.call(this, this.TEXTURE14); bind.call(this, this.TEXTURE_2D, null); active.call(this, was); } return draw.apply(this, a); }; }
    const ext = G.getExtension; G.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : ext.call(this, n); };
  });
  await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&q=2&escala=1&late=0${LIGHT ? '&light=1' : ''}`); await p.waitForFunction('window.T?.jogo', null, { timeout: 60000, polling: 50 });
  const [first, kept, second, left, third] = await p.evaluate(`(async()=>{await T.pronto(60000,undefined,false);const nap=t=>new Promise(r=>setTimeout(r,t)),j=T.jogo;let seconds=0;window.PARADO=1;T.e.jogo_estado(j,1);T.e.jogo_rua_vazia(j);T.e.jogo_sem_guarda(j);${how};await T.pronto(40000,undefined,false);
    const draw=async(n,dt)=>{for(let i=0;i<n;i++){T.quadro(dt);if(i%8===0)await nap(1)}};await draw(seconds*10+20,.1);T.e.jogo_rua_vazia(j);
    // the real photos replace the light ones one at a time after the game opens. One that arrived between two shots would count as a difference
    let quiet=0;for(const end=performance.now()+90000;quiet<60;quiet=T.photos?0:quiet+1){if(performance.now()>end)throw Error('the photos did not stop arriving in 90 s');T.quadro(.001);await nap(10)}
    await draw(60,.001);await draw(90,-1); // from here on, time stands still
    const shots=[SHOT,T.missing];T.release();await draw(80,-1);for(const end=performance.now()+30000;T.missing&&performance.now()<end;)await nap(20);await draw(160,-1);shots.push(SHOT,T.missing);
    ${wrong instanceof RegExp ? 'BREAK=' + wrong : wrong === 'lamps' ? "BREAK='lamps'" : wrong};await draw(90,-1);shots.push(SHOT);return shots})()`.replaceAll('SHOT', () => photo));
  await p.close(); keep(name + ' 1 waiting', first.url); keep(name + ' 2 arrived', second.url); keep(name + ' 3 wrong on purpose', third.url);
  const [m, w] = apart(first, second), [bm, bw] = apart(third, second), light = second.q.reduce((x, y) => x + y, 0) / second.q.length, rest = place ? outside(first, second, place) : 0, same = m <= mean && w <= worst && rest <= ELSEWHERE && light > 8, caught = bm > mean || bw > worst, fair = kept > 5 && !left; if (!same || !caught || !fair) bad++;
  console.log(same && caught && fair ? 'ok' : 'FAILED', `${name}: ${kept} programs kept out, ${left} left at the end; mean difference ${m.toFixed(2)} (up to ${mean}), worst block ${w.toFixed(1)} (up to ${worst})${place ? `, outside the shadow ${rest.toFixed(1)} (up to ${ELSEWHERE})` : ''}, light ${light.toFixed(0)}; wrong on purpose ${bm.toFixed(2)} and ${bw.toFixed(1)}`);
}
for (let i = 0; i < SCENES.length; i += 2) await Promise.all(SCENES.slice(i, i + 2).map(scene));
if (errors.length) { bad++; console.log('FAILED', errors.slice(0, 3).join(' | ')); } await b.close(); server.closeAllConnections(); server.close(); process.exit(bad ? 1 : 0);
