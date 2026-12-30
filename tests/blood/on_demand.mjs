// The game opens before the programs that can wait. One page here never gets them and the other gets them all, and each scene is photographed in both: nothing may be missing or painted wrong.
// A third page gets each scene wrong on purpose, and every one of those photos has to be refused, or the limits below are too loose to prove anything. OUT=<folder> keeps the photos.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), OUT = process.env.OUT;
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), errors = [], NOW = Date.now();
// The camera behind the player stops a few pixels away from one run to the next, and next to the car that shows more.
// The last item is what the third page gets wrong: programs that draw nothing, or a piece of the scene left out.
// [name, how to get there, how far the photo without the late programs may be from the other: mean of the blocks, worst block]
const SCENES = [
  ['start', 'T.e.jogo_vai(j,41.2,-27.8,-.84,19.05)', 2, 14, /gK>\.01&&T!=5/], ['noon', 'T.e.jogo_vai(j,41.2,-27.8,-.84,12)', 2, 14, /ramo_\(/], ['night', 'T.e.jogo_vai(j,60,-85,2,22)', 2, 14, null],
  ['dented car at noon', 'T.e.jogo_vai(j,T.n(T.GAME.ownCarX)+4,T.n(T.GAME.ownCarZ)+1,-1.9,12);T.e.jogo_lata(j,0,0x36db6d);fallen=1', 2, 26, 'T.e.jogo_lata(j,0,0x36db6d);'], ['dented car at night', 'T.e.jogo_vai(j,T.n(T.GAME.ownCarX)+4,T.n(T.GAME.ownCarZ)+1,-1.9,22);T.e.jogo_lata(j,0,0x36db6d);fallen=1', 2, 14, 'T.e.jogo_lata(j,0,0x36db6d);'],
  ['rain', 'T.e.jogo_vai(j,41.2,-27.8,-.84,15);T.e.jogo_tempo(j,1,-1);wet=1', 9, 60, /vec3 capim\(vec2 p\)/],
];
const photo = `(()=>{const c=document.getElementById('tela'),o=document.createElement('canvas');T.quadro(.0005);o.width=c.width;o.height=c.height;const g=o.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);const d=g.getImageData(0,0,o.width,o.height).data,W=32,H=18,q=new Array(W*H*3).fill(0),n=new Array(W*H).fill(0);for(let y=0;y<o.height;y+=2)for(let x=0;x<o.width;x+=2){const k=(y*H/o.height|0)*W+(x*W/o.width|0),i=(y*o.width+x)*4;n[k]++;for(let e=0;e<3;e++)q[k*3+e]+=d[i+e]}return{q:q.map((v,i)=>v/n[i/3|0]),url:o.toDataURL('image/jpeg',.9)}})()`;

/** The clock stands still, because the game draws lots by the second it opened in, and pigeons, clothes and gestures would differ. Both pages draw the same number of frames after the place is ready, or the player would be caught in another gesture. One page goes through every scene in the same order, so that the weather and the traffic of one do not leak into the comparison. */
async function album(hold, broken = false) {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', x => errors.push(String(x))); p.on('console', m => m.type() === 'error' && !/favicon|\/sala\//.test(m.location().url) && errors.push(m.text().slice(0, 300)));
  await p.addInitScript(([now, broken]) => {
    const G = WebGL2RenderingContext.prototype, link = G.linkProgram; Date.now = () => now; window.LINKED = 0; G.linkProgram = function (q) { LINKED++; return link.call(this, q); };
    if (!broken) return;
    // `BREAK` tells which programs draw nothing in the scene. The street lamps are off in all of them
    window.BREAK = null; const source = G.shaderSource, attach = G.attachShader, use = G.useProgram, text = new WeakMap(), parts = new WeakMap(); let gone = false;
    G.shaderSource = function (h, t) { text.set(h, t); return source.call(this, h, t.replace('acende=smoothstep(.25,.95,uNight)', 'acende=0.')); }; G.attachShader = function (q, h) { parts.set(q, (parts.get(q) || '') + text.get(h)); return attach.call(this, q, h); };
    G.useProgram = function (q) { gone = !!BREAK && !!q && BREAK.test(parts.get(q)); return use.call(this, q); };
    for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays']) { const draw = G[k]; G[k] = function (...a) { if (!gone) return draw.apply(this, a); }; }
    const ext = G.getExtension; G.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : ext.call(this, n); };
  }, [NOW, broken]);
  await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&q=2&escala=1${hold ? '&late=0' : ''}`); await p.waitForFunction('window.T?.jogo', null, { timeout: 60000, polling: 50 }); await p.evaluate(`T.pronto(60000,undefined,${!hold})`); const shots = [];
  let age = 10000; // the same in every page, and never back: the engine counts frames since something happened
  for (const [, how, , , wrong] of SCENES) { age += 10000; shots.push(await p.evaluate(`(async()=>{${broken && wrong instanceof RegExp ? 'BREAK=' + wrong + ';' : broken ? 'BREAK=null;' : ''}const nap=t=>new Promise(r=>setTimeout(r,t)),j=T.jogo;let wet=0,fallen=0;window.PARADO=1;T.e.jogo_estado(j,1);T.e.jogo_rua_vazia(j);${broken && typeof wrong === 'string' ? how.replace(wrong, '') : how};await T.pronto(40000,undefined,false);
    const settle=async(n,dt=.0005)=>{for(let i=0;i<n;i++){T.quadro(dt);if(i%4===0)await nap(1)}};if(wet)await settle(150,.05);if(fallen){await settle(30,.05);for(let i=0;i<1000;i++){T.quadro(.1);if(i%20===0)await nap(1)}if(T.n(T.GAME.fallenPartCount))throw Error('the fallen parts are still there')}T.e.jogo_rua_vazia(j);await settle(100);T.e.jogo_idade(j,${age},${age}/50);while(${!hold}&&T.missing)await nap(20);T.e.jogo_idade(j,${age}+5000,${age}/50+100);await settle(120);return ${photo}})()`)); }
  const count = await p.evaluate('[LINKED,T.missing]'); await p.close(); return { shots, count };
}
// Pigeons and the sway of the player never repeat exactly. Two photos of each side: only what differs in every pair counts, and a real difference does
const early = [await album(true), await album(true)], all = [await album(false), await album(false)], wrong = await album(true, true); let bad = 0;
const keep = (n, u) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n.replaceAll(' ', '-') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); } };
const compare = (l, i) => { const pairs = l.flatMap(a => all.map(z => a.shots[i].q.map((v, k) => Math.abs(v - z.shots[i].q[k])))), d = pairs[0].map((_, k) => Math.min(...pairs.map(p => p[k]))); return [d.reduce((x, y) => x + y, 0) / d.length, Math.max(...d)]; };
for (const [i, [name, , mean, worst]] of SCENES.entries()) {
  const z = all[0].shots[i], [m, w] = compare(early, i), [bm, bw] = compare([wrong], i), light = z.q.reduce((x, y) => x + y, 0) / z.q.length; keep(name + ' 1 waiting', early[0].shots[i].url); keep(name + ' 2 arrived', z.url); keep(name + ' 3 wrong on purpose', wrong.shots[i].url);
  const same = m <= mean && w <= worst && light > 8, caught = bm > mean || bw > worst; if (!same || !caught) bad++;
  console.log(same && caught ? 'ok' : 'FAILED', `${name}: mean difference ${m.toFixed(2)} (up to ${mean}), worst block ${w.toFixed(1)} (up to ${worst}), light ${light.toFixed(0)}; wrong on purpose ${bm.toFixed(2)} and ${bw.toFixed(1)}${caught ? '' : ', and the limits let it through'}`);
}
if (early.some(a => !a.count[1]) || all.some(a => a.count[1] || a.count[0] < early[0].count[0] + 10)) { bad++; console.log('FAILED the late programs were not kept out of one page and let into the other, so the photos prove nothing'); } if (errors.length) { bad++; console.log('FAILED', errors.slice(0, 3).join(' | ')); }
console.log(`${early[0].count[0]} programs built with ${early[0].count[1]} kept out, ${all[0].count[0]} in the other page`); await b.close(); server.closeAllConnections(); server.close(); process.exit(bad ? 1 : 0);
