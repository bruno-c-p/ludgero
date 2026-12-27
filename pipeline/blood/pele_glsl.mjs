// Transforma os trechos de GLSL do chão do jogo nos programas da versão em Blood. Quem chama é pele.mjs; sozinho, relê o que ele guardou:
//   node pipeline/blood/pele_glsl.mjs /tmp/pele_info.json
import fs from 'node:fs';
const SAIDA = new URL('../../blood/jogo/pele.blood', import.meta.url), GL = { FLOAT: 0x1406, INT: 0x1404, SHORT: 0x1402, BYTE: 0x1400, UBYTE: 0x1401 };
// As fotos têm lugar fixo na placa (FOTOS, em pintor.blood): campo da rua e capim em uCor, quintal em uNor, inclinação do terreno em uOrm, dono da calçada em tA, trinca em tB; uFoto muda com o material
const PRELUDIO = `in vec3 vP;in vec3 vN;layout(location=0) out vec4 saida;uniform sampler2D uCor,uNor,uMata,uFoto,tA,tB;uniform highp sampler2DArray uMatA,uMatB;
// a parede lê a tabela da cidade em uOrm também nos vértices, e os dois lados têm que declarar a mesma precisão: há placa que recusa o programa
#ifdef PAREDE_
uniform highp sampler2D uOrm;
#else
uniform sampler2DArray uOrm;
JANELA_
INCLINA
// distância da rua mais perto, em dois canais, e quanto o lugar é gramado: fora da janela, longe de qualquer rua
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
const limpa = s => s.replace(/uniform (highp )?(sampler2D|sampler2DArray|float|vec3|vec4) [^;]*;/g, '').replaceAll('flat varying', 'flat in').replaceAll('varying', 'in')
  .replaceAll('texture2D(uSm,q).r', 'rua_(vWP.xz).b').replaceAll('texture2D(uCampo,q)', 'rua_(vWP.xz)').replaceAll('texture2D(uCampo,(p-CO)/8192.)', 'rua_(p)').replace(/const vec2 CO=[^;]*;/g, '').replaceAll('texture2D(uNt,q).rg*2.-1.', 'pende_(vWP.xz)').replaceAll('(vWP.xz-uO.xy)/uO.z', '(vWP.xz-MUNDO.xy)/MUNDO.zw').replaceAll('texture2D(uLot,lq).r', 'texture(uNor,lq).g').replace(/texture2D\(uGt,q\)\.rgb/g, 'claro(texture(uFoto,q).rgb)').replace(/textureLod\(uGt,q,4\.\)\.rgb/g, 'claro(textureLod(uFoto,q,4.).rgb)')
  .split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter(Boolean).join('\n');
// mato não espelha: o quanto o brilho cai vem da luz do jogo
const matoFosco = fl => { const m = fl.match(/float bs_=(.*?); reflectedLight/); if (!m) throw Error('brilho do mato'); return `gBri_=${m[1]};`; };
// onde o jogo muda a aspereza só para o céu refletido
const ceuAspero = c => { const m = c.match(/material\.roughness=(.*);\s*$/); if (!m) throw Error('céu do rio'); return `gRc_=${m[1]};`; };
export function grava({ s, lib, uB }, M) {
  const nomes = Object.keys(M), pisos = nomes.filter(k => k.startsWith('p_')), n = x => (Number.isInteger(x) ? x + '.' : String(+x.toFixed(4)));
  let comum = s[pisos[0]].fp; for (const k of pisos) while (!s[k].fp.startsWith(comum)) comum = comum.slice(0, -1); comum = comum.slice(0, comum.lastIndexOf(';') + 1);
  // a conta da luz do three vira a da casa; no rio, o espelho até a altura do mato é folha escura
  const fim = k => k === 'rio' ? ceuAspero(s[k].fceu) + 'gMa=ma;gFace_=normalize(vN);vec3 l_=luz(vP,normal,diffuseColor.rgb,roughnessFactor,0.,1.);'
    : (k === 'terr' || k === 'aterro' ? matoFosco(s[k].fl) : k === 'agua' ? 'gFace_=normalize(vN);' : '') + 'vec3 l_=luz(vP,normal,diffuseColor.rgb,roughnessFactor,0.,1.)+pocas(vP,normal)*(1.-smoothstep(1.1,1.35,diffuseColor.g*2./(diffuseColor.r+diffuseColor.b+1e-3)));';
  const corpo = (k, cor) => `void main(){vec3 normal=normalize(vN);vec4 diffuseColor=vec4(${cor || 'vec3(1.)'},1.);float roughnessFactor=${{ rio: '.05', agua: '.15' }[k] || '.9'};\n${limpa(s[k].fc)}\n${limpa(s[k].fr)}\n${limpa(s[k].fn)}\n${fim(k)}saida=vec4(nevoa(l_,vP),diffuseColor.a);}`;
  const cru = t => { if (t.includes('"')) throw Error('aspas no GLSL'); return `r"${t}"`; };
  const extra = k => (k.startsWith('p_') ? s[k].fp.slice(comum.length) : s[k].fp);
  const ub = `const vec4 uB[3]=vec4[3](${uB.map(v => `vec4(${v.map(n)})`)});`;
  const vs = (k, m) => `layout(location=0) in vec4 aL;layout(location=1) in vec3 aN;${m.vs}out vec3 vP;out vec3 vN;\nvoid main(){vP=lugar_(aL);vN=aN;${m.vb}vec3 p=vP;float d=distance(vP,uCam);p.y+=max(0.,d-${m.sobe ? 30 : 50}.)*${m.sobe || (k === 'rio' || k === 'agua' ? '0.' : k === 'aterro' ? '.0012' : '.0035')};gl_Position=VP()*vec4(p,1.);}`;
  const out = `/// O chão da cidade: como cada material é lido e pintado. Este arquivo é gravado por pipeline/blood/pele.mjs a partir do jogo em JavaScript: não edite aqui.
namespace jogo

/// Os nomes que os trechos do jogo esperam e a biblioteca de materiais escaneados.
pub const PELE_BASE: str = ${cru(PRELUDIO + limpa(lib))}

/// O que todos os pisos de rua e calçada têm em comum.
pub const PELE_PISO: str = ${cru(limpa(comum))}

pub const PELE_TERRENO: str = ${cru(limpa(s.terr.fp) + '\n' + corpo('terr'))}

/// Um material de chão: até que distância aparece, se usa a parte comum dos pisos, os dois programas e onde ficam os 12 bytes próprios de cada ponto (lugar, quantos, tipo, de 0 a 1, começo).
pub struct Couro { pub ate: f32, pub piso: bool, pub vs: str, pub fs: str, pub campos: [(u32, i32, u32, u32, i32); 3] }

pub const COUROS: u64 = ${nomes.length}
${nomes.map((k, i) => `pub const COURO_${k.replace('p_', '').toUpperCase()}: u64 = ${i}`).join('\n')}

pub fn couro(k: u64) -> Couro {
    match k {
${nomes.map((k, i) => { const m = M[k], l = [0, 1, 2].map(q => m.lay[q] || [0, 0, 'FLOAT', 0, 0]).map(q => `(${q[0]}, ${q[1]}, 0x${GL[q[2]].toString(16)}, ${q[3]}, ${q[4]})`).join(', ');
    return `        ${i === nomes.length - 1 ? '_' : i} => Couro { ate: ${m.ate.toFixed(1)}, piso: ${k.startsWith('p_')}, campos: [${l}], vs: ${cru(vs(k, m))}, fs: ${cru((k === 'p_asf' ? ub : '') + (m.cor ? `in vec3 ${m.cor};` : '') + limpa(extra(k)) + '\n' + corpo(k, m.cor))} }`; }).join('\n')}
    }
}
`;
  fs.writeFileSync(SAIDA, out); console.log('pele.blood', out.length);
}
if (process.argv[1].endsWith('pele_glsl.mjs')) { const j = JSON.parse(fs.readFileSync(process.argv[2])); grava(j, j.M); }
