import fs from 'node:fs';
const OUTPUT = new URL('../../blood/jogo/pele.blood', import.meta.url), GL = { FLOAT: 0x1406, INT: 0x1404, SHORT: 0x1402, BYTE: 0x1400, UBYTE: 0x1401 };
const PRELUDE = `in vec3 vP;in vec3 vN;layout(location=0) out vec4 saida;uniform sampler2D uCor,uNor,uMata,uFoto,tA,tB;uniform highp sampler2DArray uMatA,uMatB;
// a parede lê a tabela da cidade em uOrm também nos vértices, e os dois lados têm que declarar a mesma precisão: há placa que recusa o programa
#ifdef PAREDE_
uniform highp sampler2D uOrm;
#else
uniform sampler2DArray uOrm;
JANELA_
INCLINA
vec4 rua_(vec2 w){return mix(vec4(1.),texture(uCor,(w-MUNDO.xy)/4096.),smoothstep(8.,40.,dentro_(w)));}
#endif
#define texture2D texture
#define vWP vP
#define cameraPosition uCam
#define uNoise uRuido
#define uPm uMatA
#define uPn uMatB
#define uMt uMata
#define uLt tA
#define tC tB
#define uPq uFoto
#define tT uFoto
#define uFun 1.
#define viewMatrix 1.
#define vViewPosition (uCam-vP)
#define inverseTransformDirection(n,m) (n)
vec3 claro(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
`;
const clean = s => s.replace(/uniform (highp )?(sampler2D|sampler2DArray|float|vec3|vec4) [^;]*;/g, '').replaceAll('flat varying', 'flat in').replaceAll('varying', 'in')
  .replaceAll('texture2D(uSm,q).r', 'rua_(vWP.xz).b').replaceAll('texture2D(uCampo,q)', 'rua_(vWP.xz)').replaceAll('texture2D(uCampo,(p-CO)/8192.)', 'rua_(p)').replace(/const vec2 CO=[^;]*;/g, '').replaceAll('texture2D(uNt,q).rg*2.-1.', 'pende_(vWP.xz)').replaceAll('(vWP.xz-uO.xy)/uO.z', '(vWP.xz-MUNDO.xy)/MUNDO.zw').replaceAll('texture2D(uLot,lq).r', 'texture(uNor,lq).g').replace(/texture2D\(uGt,q\)\.rgb/g, 'claro(texture(uFoto,FOTO_(vWP.xz)).rgb)').replace(/textureLod\(uGt,q,4\.\)\.rgb/g, 'claro(textureLod(uFoto,FOTO_(vWP.xz),4.).rgb)')
  .split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter(Boolean).join('\n');
const mattGrass = fl => { const m = fl.match(/float bs_=(.*?); reflectedLight/); if (!m) throw Error('grass shine'); return `gBri_=${m[1]};`; };
const roughSky = c => { const m = c.match(/material\.roughness=(.*);\s*$/); if (!m) throw Error('river sky'); return `gRc_=${m[1]};`; };
const NAMED = ['p_side', 'p_foot', 'p_ladr', 'p_curb', 'lombada', 'rio', 'agua', 'p_tinta', 'p_decal'];
export function writeSkin({ s, lib, uB }, M) {
  const names = Object.keys(M), floors = names.filter(k => k.startsWith('p_')), n = x => (Number.isInteger(x) ? x + '.' : String(+x.toFixed(4)));
  let shared = s[floors[0]].fp; for (const k of floors) while (!s[k].fp.startsWith(shared)) shared = shared.slice(0, -1); shared = shared.slice(0, shared.lastIndexOf(';') + 1);
  const ending = k => k === 'rio' ? roughSky(s[k].fceu) + 'gMa=ma;gFace_=normalize(vN);vec3 l_=luz(vP,normal,diffuseColor.rgb,roughnessFactor,0.,1.);'
    : (k === 'terr' || k === 'aterro' ? mattGrass(s[k].fl) : k === 'agua' ? 'gFace_=normalize(vN);' : '') + 'vec3 l_=luz(vP,normal,diffuseColor.rgb,roughnessFactor,0.,1.)+pocas(vP,normal)*(1.-smoothstep(1.1,1.35,diffuseColor.g*2./(diffuseColor.r+diffuseColor.b+1e-3)));';
  const body = (k, tint) => `void main(){vec3 normal=normalize(vN);vec4 diffuseColor=vec4(${tint || 'vec3(1.)'},1.);float roughnessFactor=${{ rio: '.05', agua: '.15' }[k] || '.9'};\n${clean(s[k].fc)}\n${clean(s[k].fr)}\n${clean(s[k].fn)}\n${ending(k)}saida=vec4(nevoa(l_,vP),diffuseColor.a);}`;
  const rawString = t => { if (t.includes('"')) throw Error('quotes in the GLSL'); return `r"${t}"`; };
  const extra = k => (k.startsWith('p_') ? s[k].fp.slice(shared.length) : s[k].fp);
  const ub = `const vec4 uB[3]=vec4[3](${uB.map(v => `vec4(${v.map(n)})`)});`;
  const vs = (k, m) => `layout(location=0) in vec4 aL;layout(location=1) in vec3 aN;${m.vs}out vec3 vP;out vec3 vN;\nvoid main(){vP=lugar_(aL);vN=aN;${m.vb}vec3 p=vP;float d=distance(vP,uCam);p.y+=max(0.,d-${m.lift ? 30 : 50}.)*${m.lift || (k === 'rio' || k === 'agua' ? '0.' : k === 'aterro' ? '.0012' : '.0035')};gl_Position=VP()*vec4(p,1.);}`;
  const ground = rawString(clean(s.terr.fp) + '\n' + body('terr')), material = text => text === ground ? 'PELE_TERRENO' : text;
  const out = `namespace jogo

pub const PELE_BASE: str = ${rawString(PRELUDE + clean(lib))}

pub const PELE_PISO: str = ${rawString(clean(shared))}

pub const PELE_TERRENO: str = ${ground}

pub struct Couro { pub ate: f32, pub piso: bool, pub vs: str, pub fs: str, pub campos: [(u32, i32, u32, u32, i32); 3] }

pub const COUROS: u64 = ${names.length}
${names.flatMap((k, i) => NAMED.includes(k) ? `pub const COURO_${k.replace('p_', '').toUpperCase()}: u64 = ${i}` : []).join('\n')}

pub fn couro(k: u64) -> Couro {
    match k {
${names.map((k, i) => { const m = M[k], l = [0, 1, 2].map(q => m.lay[q] || [0, 0, 'FLOAT', 0, 0]).map(q => `(${q[0]}, ${q[1]}, 0x${GL[q[2]].toString(16)}, ${q[3]}, ${q[4]})`).join(', ');
    return `        ${i === names.length - 1 ? '_' : i} => Couro { ate: ${m.range.toFixed(1)}, piso: ${k.startsWith('p_')}, campos: [${l}], vs: ${rawString(vs(k, m))}, fs: ${material(rawString((k === 'p_asf' ? ub : '') + (m.tint ? `in vec3 ${m.tint};` : '') + clean(extra(k)) + '\n' + body(k, m.tint)))} }`; }).join('\n')}
    }
}
`;
  fs.writeFileSync(OUTPUT, out); console.log('pele.blood', out.length);
}
if (process.argv[1].endsWith('skin_glsl.mjs')) { const j = JSON.parse(fs.readFileSync(process.argv[2])); writeSkin(j, j.M); }
