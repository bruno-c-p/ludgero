import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../gerador/js/' + f, import.meta.url), 'utf8'), extract = (t, name) => { const m = t.match(new RegExp('const ' + name + ' = `([\\s\\S]*?)`;')); if (!m) throw Error('could not find ' + name); return m[1]; };
const B = read('buildings.js'), REFLECTION = extract(read('shop_window.js'), 'REFLEXO'), swap = (t, a, b = '') => { if (!t.includes(a)) throw Error('changed in the game: ' + a); return t.replace(a, () => b); };
const clean = s => s.replace(/\/\*.*?\*\//g, '').replace(/\bvP\b/g, 'vQ').replace(/\bvColor\b/g, 'vC').split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter(Boolean).join('\n');
let fs_ = swap(extract(B, 'FS'), '${REFLEXO}', REFLECTION), fc = extract(B, 'FC');
fs_ = swap(fs_, 'flat varying vec4 vP; varying vec2 vF; uniform sampler2D tSign;', 'flat in vec4 vP; in vec2 vF; in float vChao; in vec4 vC;'); fs_ = swap(swap(fs_, 'uniform float uXmas;'), '#define PAREDE_\n');
fs_ = swap(fs_, 'float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}', 'float hs1(float n){return fract(sin(n)*43758.5453);} float hs2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}');
fs_ = swap(fs_, 'ch=texture2D(uLamp,(p.xz-uLampB.xy)/uLampB.z).g*500.', 'ch=vChao');
{ const a = fc.indexOf('else if(T==20.)'), b = fc.indexOf('#endif', a); if (a < 0) throw Error('shop sign'); fc = fc.slice(0, a) + fc.slice(b); }
const renameHashes = s => s.replace(/\bh1\(/g, 'hs1(').replace(/\bh2\(/g, 'hs2(');
const body = `void main(){vec3 normal=normalize(vN),vNormal=normal;if(!gl_FrontFacing)normal=-normal;vec4 diffuseColor=vec4(vC.rgb,1.);
${clean(renameHashes(fc))}
normal=normalize(normal+gTl);mV*=1.-smoothstep(90.,130.,cdv);if(dot(mV,mV)>0.)normal=nmap(normal,mU,mV);if(bs>0.&&cdv<120.)normal=bump(normal,bh,(1.-gM)*(1.-cdv/120.));

#ifdef ESPELHA_
gFace_=normalize(vN);
#endif
saida=vec4(nevoa(luz(vP,normal,diffuseColor.rgb,mix(gR,gR*.5,uWet*.7),gM,1.)+gEm,vP),1.);}`;
const rawString = t => { if (t.includes('"')) throw Error('quotes in the GLSL'); return `r"\n${t}\n"`; };
const VS = `layout(location=0) in vec4 aL;layout(location=1) in vec3 aN;layout(location=3) in vec4 aC;layout(location=4) in vec2 aU;layout(location=5) in vec2 aW;
uniform highp sampler2D uOrm,uAlt;
ALTURAS
out vec3 vP;out vec3 vN;out vec4 vC;flat out vec4 vQ;out vec2 vF;out float vChao;
void main(){vec3 aP=lugar_(aL);vP=aP;vN=dot(aN,aN)>0.?aN:vec3(0.,1.,0.);vC=vec4(aC.rgb*aC.rgb,aC.a);vF=aU/256.;int k=int(aW.x)&65535;vQ=texelFetch(uOrm,ivec2(k&255,k>>8),0);
if(vQ.x==34.){vec3 o=aP-cross(vec3(0.,1.,0.),aN)*(vF.x-vQ.z*.5)-vec3(0.,vF.y-vQ.w*.5,0.);vQ.y+=floor(fract(dot(floor(o*2.),vec3(.1031,.0973,.1447)))*64.);}
vChao=alto_(ivec2(floor((aP.xz-MUNDO.xy)/4.+.5)));gl_Position=VP()*vec4(aP,1.);}`;
const swapOnce = (t, a, b) => { if (t.split(a).length !== 2) throw Error('could not find in the GLSL: ' + a); return t.replace(a, b); };
const fs2 = swapOnce(swapOnce(clean(renameHashes(fs_)) + '\n' + body, 'pow(1.-max(dot(-vd,nn),0.),5.)', 'pow(clamp(1.-dot(-vd,nn),0.,1.),5.)'), 'tt=min(D,min(tx,ty))', 'tt=max(0.,min(D,min(tx,ty)))');
const out = `namespace jogo

pub const VS_PAREDE: str = ${rawString(VS)}

pub const FS_PAREDE: str = ${rawString(fs2)}
`;
fs.writeFileSync(new URL('../../blood/jogo/parede.blood', import.meta.url), out); console.log('parede.blood', out.length);
