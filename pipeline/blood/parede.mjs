// Traz para a versão em Blood o material das construções do jogo (reboco, telha, vidro, vitrine, móvel de loja), lido de buildings.js e vitrine.js.
//   node pipeline/blood/parede.mjs      regrava blood/jogo/parede.blood
import fs from 'node:fs';
const le = f => fs.readFileSync(new URL('../gerador/js/' + f, import.meta.url), 'utf8'), texto = (t, nome) => { const m = t.match(new RegExp('const ' + nome + ' = `([\\s\\S]*?)`;')); if (!m) throw Error('não achei ' + nome); return m[1]; };
const B = le('buildings.js'), REFLEXO = texto(le('vitrine.js'), 'REFLEXO'), so = (t, a, b = '') => { if (!t.includes(a)) throw Error('mudou no jogo: ' + a); return t.replace(a, () => b); };
// lá `vP` são os quatro números da peça; aqui `vP` é o lugar no mundo
const limpa = s => s.replace(/\/\*.*?\*\//g, '').replace(/\bvP\b/g, 'vQ').replace(/\bvColor\b/g, 'vC').split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter(Boolean).join('\n');
let fs_ = so(texto(B, 'FS'), '${REFLEXO}', REFLEXO), fc = texto(B, 'FC');
fs_ = so(fs_, 'flat varying vec4 vP; varying vec2 vF; uniform sampler2D tSign;', 'flat in vec4 vP; in vec2 vF; in float vChao; in vec4 vC;'); fs_ = so(so(fs_, 'uniform float uXmas;'), '#define PAREDE_\n');
fs_ = so(fs_, 'float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}', 'float hs1(float n){return fract(sin(n)*43758.5453);} float hs2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}');
// a altura do chão da rua, para o reflexo, vem do vértice
fs_ = so(fs_, 'ch=texture2D(uLamp,(p.xz-uLampB.xy)/uLampB.z).g*500.', 'ch=vChao');
// letreiro desenhado: nenhuma malha daqui usa
{ const a = fc.indexOf('else if(T==20.)'), b = fc.indexOf('#endif', a); if (a < 0) throw Error('letreiro'); fc = fc.slice(0, a) + fc.slice(b); }
const sorteio = s => s.replace(/\bh1\(/g, 'hs1(').replace(/\bh2\(/g, 'hs2(');
const corpo = `void main(){vec3 normal=normalize(vN),vNormal=normal;if(!gl_FrontFacing)normal=-normal;vec4 diffuseColor=vec4(vC.rgb,1.);
${limpa(sorteio(fc))}
normal=normalize(normal+gTl);mV*=1.-smoothstep(90.,130.,cdv);if(dot(mV,mV)>0.)normal=nmap(normal,mU,mV);if(bs>0.&&cdv<120.)normal=bump(normal,bh,(1.-gM)*(1.-cdv/120.));

#ifdef ESPELHA_
gFace_=normalize(vN);
#endif
saida=vec4(nevoa(luz(vP,normal,diffuseColor.rgb,mix(gR,gR*.5,uWet*.7),gM,1.)+gEm,vP),1.);}`;
const cru = t => { if (t.includes('"')) throw Error('aspas no GLSL'); return `r"\n${t}\n"`; };
const VS = `layout(location=0) in vec4 aL;layout(location=1) in vec3 aN;layout(location=3) in vec4 aC;layout(location=4) in vec2 aU;layout(location=5) in vec2 aW;
uniform highp sampler2D uOrm,uAlt;out vec3 vP;out vec3 vN;out vec4 vC;flat out vec4 vQ;out vec2 vF;out float vChao;
void main(){vec3 aP=lugar_(aL);vP=aP;vN=dot(aN,aN)>0.?aN:vec3(0.,1.,0.);vC=vec4(aC.rgb*aC.rgb,aC.a);vF=aU/256.;int k=int(aW.x)&65535;vQ=texelFetch(uOrm,ivec2(k&255,k>>8),0);
// o meio do vidro é o mesmo nos quatro cantos: cada janela da cidade sorteia o próprio cômodo, cortina e luz
if(vQ.x==34.){vec3 o=aP-cross(vec3(0.,1.,0.),aN)*(vF.x-vQ.z*.5)-vec3(0.,vF.y-vQ.w*.5,0.);vQ.y+=floor(fract(dot(floor(o*2.),vec3(.1031,.0973,.1447)))*64.);}
vec4 q=texelFetch(uAlt,clamp(ivec2(floor((aP.xz-vec2(-4296.,-3196.))/4.+.5)),ivec2(0),ivec2(2048)),0)*255.;vChao=(q.x+q.y*256.)/50.;gl_Position=VP()*vec4(aP,1.);}`;
// contas que podiam sair do lugar e dar ponto preto com brilho em volta: o cosseno que o arredondamento passa de 1, e o vidro de mais de 2,2 m, em que o piso do cômodo fica acima da base da janela
const troca = (t, a, b) => { if (t.split(a).length !== 2) throw Error('não achei no GLSL: ' + a); return t.replace(a, b); };
const fs2 = troca(troca(limpa(sorteio(fs_)) + '\n' + corpo, 'pow(1.-max(dot(-vd,nn),0.),5.)', 'pow(clamp(1.-dot(-vd,nn),0.,1.),5.)'), 'tt=min(D,min(tx,ty))', 'tt=max(0.,min(D,min(tx,ty)))');
const out = `/// As construções da cidade: reboco, telha, vidro, vitrine e móvel de loja. Este arquivo é gravado por pipeline/blood/parede.mjs a partir do jogo em JavaScript: não edite aqui.
namespace jogo

/// O tipo, o sorteio e o tamanho de cada peça vêm da tabela da cidade (Tons), pela linha que o ponto traz.
pub const VS_PAREDE: str = ${cru(VS)}

/// Com LISO na frente entram só os tipos comuns, num programa curto.
pub const FS_PAREDE: str = ${cru(fs2)}
`;
fs.writeFileSync(new URL('../../blood/jogo/parede.blood', import.meta.url), out); console.log('parede.blood', out.length);
