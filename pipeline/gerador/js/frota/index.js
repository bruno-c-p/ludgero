import { THREE, U, hook, gunzip, mark, solta } from '../core.js'; import { FROTA, daRua } from './catalogo.js'; import { silhouetteOf, emptyGeo } from './silhouette.js'; import { withStreet, SHINE } from './street.js';
export { FROTA, ELENCO, elenco, daRua, eMoto } from './catalogo.js';
export const LEVEL_DISTANCE = { detalhe: 7, rua: 27, longe: 38, parado: 14 };
const VP = 'attribute vec4 aP; varying vec4 vP; varying vec3 vCar; varying vec4 vCor;', VB = 'vP=aP; vCar=position; vCor=aCor;';
const FP = `varying vec4 vP; varying vec3 vCar; varying vec4 vCor; uniform vec3 uC,uC2; uniform float uBr,uHL,uRe,uDmg,uSi,uIda,uMet; uniform vec2 uPi; uniform vec3 uLcd,uMo; uniform float uRel; uniform vec4 uPlaca; uniform sampler2D uPlacas; uniform vec3 uCab; uniform highp sampler3D uRuido;
float R=.5,Me=0.,CC=0.,teto_=0.; vec3 Em=vec3(0.);
float ch_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float cn_(vec3 p){ vec3 i=floor(p),f=p-i; return textureLod(uRuido,(i+f*f*(3.-2.*f)+.5)/64.,0.).r; }
float sg_(vec2 p,vec2 a,vec2 b){ vec2 d=abs(p-(a+b)*.5)-abs(b-a)*.5-.075; return step(max(d.x,d.y),0.); }
float dg_(vec2 p,int n){ int m[10]=int[10](119,36,93,109,46,107,123,37,127,111); int b=m[n]; float s=0.; if((b&1)>0)s+=sg_(p,vec2(.2,.92),vec2(.8,.92)); if((b&2)>0)s+=sg_(p,vec2(.1,.58),vec2(.1,.84)); if((b&4)>0)s+=sg_(p,vec2(.9,.58),vec2(.9,.84)); if((b&8)>0)s+=sg_(p,vec2(.2,.5),vec2(.8,.5)); if((b&16)>0)s+=sg_(p,vec2(.1,.16),vec2(.1,.42)); if((b&32)>0)s+=sg_(p,vec2(.9,.16),vec2(.9,.42)); if((b&64)>0)s+=sg_(p,vec2(.2,.08),vec2(.8,.08)); return min(s,1.); }
vec3 lcd_(vec2 p){ float s=0.; int v=int(clamp(uLcd.x,0.,199.)+.5); for(int i=0;i<3;i++){ int d=v; for(int j=0;j<i;j++)d/=10; if(i>0&&d==0)break; vec2 q=(p-vec2(.80-float(i)*.17,.18))/vec2(.13,.50); if(q.x>-.05&&q.x<1.05&&q.y>0.&&q.y<1.) s=dg_(q,d%10); } float g=(p.x-.06)/.86*20.; if(p.y>.80&&p.y<.85+.08*p.x&&fract(g)<.7&&g>0.&&g<20.) s=g<uLcd.y*20.?1.:.12; vec3 c=vec3(.55,.62,.60)*s; if(uLcd.x<.8){ vec2 q=(p-vec2(.10,.25))/vec2(.08,.32); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) c+=vec3(.05,.8,.15)*max(max(step(q.x,.24),step(.76,q.x)),step(abs(q.x+q.y-1.),.2)); } return c*uLcd.z; }
vec3 rel_(vec2 p,bool ve){ float q=length(p),a=atan(p.x,p.y)/4.3633+.5,m=ve?uRel:12.,n=ve?m/20.:6.; if(q>.97) return vec3(0.); float w=.030/max(q,.2)/4.3633, j=a*n, k=floor(j+.5), s=0.; bool d=a>-w&&a<1.+w;
 if(d&&q<.93){ if(q>.74) s=step(abs(j-k)/n,w*.55); if(q>.82) s=max(s,step(abs(fract(j*4.+.5)-.5)/n/4.,w*.22)); }
 if(d&&q>.36&&q<.76){ float t=(k/n-.5)*4.3633; vec2 c=vec2(sin(t),cos(t))*.585; int v=int(k*(ve?20.:2.)+.5),l=v>99?3:v>9?2:1; for(int i=0;i<l;i++){ int g=v; for(int z=0;z<i;z++)g/=10; vec2 e=(p-c-vec2((float(l)*.5-1.-float(i))*.125,-.10))/vec2(.105,.20); if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.) s=max(s,dg_(e,g%10)); } }
 vec3 r=vec3(.80,.82,.80)*s; if(!ve&&d&&q>.86&&q<.94&&a>.80) r=vec3(.8,.03,.02); float t=(clamp(ve?uLcd.x/m:uLcd.y*.86,0.,1.02)-.5)*4.3633; vec2 e=vec2(dot(p,vec2(cos(t),-sin(t))),dot(p,vec2(sin(t),cos(t)))); if(abs(e.x)<.030-.018*e.y&&e.y>-.16&&e.y<.80) r=vec3(.95,.16,.03); if(q<.10) r=vec3(.03); return r; }
`;
const LINING = `{ float teto=step(distance(vCor.rgb,vec3(.608,.576,.510)),.012); if(teto>.5||int(vP.w*255.+.5)==19&&min(vCor.r,vCor.b)>.18){ teto_=1.; diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.35)*vec3(1.62,1.59,1.60)*(.96+.08*cn_(vCar*vec3(9.,9.,5.)));
  vec3 fn_=abs(cross(dFdx(vCar),dFdy(vCar))); vec2 fq=(fn_.x>max(fn_.y,fn_.z)?vCar.zy:fn_.y>fn_.z?vCar.xz:vCar.xy)/.0034,fw=fwidth(fq); fq.y+=.5*step(1.,mod(fq.x,2.)); float fr=length(fract(fq)-.5); diffuseColor.rgb*=1.-.13*teto*(1.-smoothstep(.10,.24,fr))*(1.-smoothstep(.16,.45,max(fw.x,fw.y))); } }`;
const FI = `float gr_(vec3 p,int k){ if(k==16) return cn_(p*520.)*.00016+cn_(p*1300.)*.00007; if(k==17){ vec2 q=vec2(p.x+p.z*.5,p.y+p.z)*560.; return (sin(q.x*3.14)*sin(q.y*3.14)*.5+.5)*.00022+cn_(p*300.)*.00012; } if(k==18) return cn_(p*430.)*.0011; return cn_(p*760.)*.00021+cn_(p*250.)*.00010; }
float es_(vec3 p){ return mix(.72,1.,smoothstep(.30,1.02,p.y))*mix(.62,1.,smoothstep(-.55,.45,p.z))*(1.-.42*step(.44,p.z)*step(p.y,1.004))*(1.-.45*smoothstep(uCab.x-.16,uCab.x,p.y)); }
`, FN = `{ int kn=int(vP.w*255.+.5); float px=length(fwidth(vCar)), fa=1.-smoothstep(.0009,.0032,px); if(kn>=16&&kn<=19&&fa>.01){ vec3 ax=dFdx(vCar),ay=dFdy(vCar),sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); float h0=gr_(vCar,kn); vec2 dh=vec2(gr_(vCar+ax,kn)-h0,gr_(vCar+ay,kn)-h0)*fa; vec3 r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); } }`;
const FV = `uniform float uGota,uLf; uniform vec4 uLp[2],uLe[2]; uniform vec3 uLn; uniform vec2 uLr;
float go_(vec2 p,float cel,float q,out vec2 d){ vec2 i=floor(p/cel),f=fract(p/cel)-.5; float h=ch_(vec3(i,3.)),t=uTime*(.10+.16*h)+h*31.,n=floor(t); vec2 o=(vec2(ch_(vec3(i,n)),ch_(vec3(i,n+7.)))-.5)*.55; float r=(.10+.24*ch_(vec3(i,n+3.)))*smoothstep(0.,.10,fract(t))*step(ch_(vec3(i,n+11.)),q); d=(f-o)/max(r,.001); d.y*=.86; return r>.01?1.-smoothstep(.86,1.,length(d)):0.; }
`;
const FC = `int kd=int(vP.w*255.+.5); vec3 c=pow(vCor.rgb,vec3(2.2)); R=vP.x; Me=vP.y; CC=vP.z; float n_=cn_(vCar*7.+uSi)*.55+cn_(vCar*23.+uSi)*.30+cn_(vCar*90.)*.15;
vec3 dX_=dFdx(vWP),dY_=dFdy(vWP),dx_=dFdx(vCar),dy_=dFdy(vCar); float gomo_=1.;
if(kd==3||kd==4||kd==9){
  float s_=1./max(length(dX_)+length(dY_),1e-6); dX_*=s_; dY_*=s_; vec3 v_=normalize(vWP-cameraPosition),k_=normalize(cross(dX_,dY_)+vec3(0.,1e-9,0.)); float cv_=dot(v_,k_); v_-=k_*cv_; float A_=dot(dX_,dX_),B_=dot(dX_,dY_),C_=dot(dY_,dY_),D_=max(A_*C_-B_*B_,1e-6),p_=dot(v_,dX_),q_=dot(v_,dY_);
  vec3 f_=vCar+(dx_*(C_*p_-B_*q_)+dy_*(A_*q_-B_*p_))*(s_/D_*.015/max(abs(cv_),.35)); vec2 g_=vec2(f_.x*sign(vCar.x)-f_.z,f_.y)/.017; float l_=smoothstep(.62,.02,length(fract(g_)-.5));
  gomo_=mix(.40,l_,1.-smoothstep(.22,.60,length(fwidth(vCar))/.017)); c*=.26+1.05*gomo_; gomo_=.55+1.1*gomo_; }
if(kd==1){ float fl_=(ch_(floor(vCar*900.))-.5)*clamp(1.6-length(fwidth(vCar))*700.,0.,1.); c=uC*mix(.84,1.25+fl_*.6,uMet); Me=uMet; R=mix(R,.32+.10*fl_,uMet); float e=cn_(vec3(vCar.x*60.,vCar.y*4.,vCar.z*60.)); float s=(smoothstep(.60,.24,vCar.y+n_*.2-.06)*.6+smoothstep(.55,.9,e)*.04+n_*.04)*uIda; c=mix(c,vec3(.23,.165,.115)*(.75+n_*.4),s); R=mix(R,.95,s); CC*=1.-s*.95;
  if(uDmg>.02){ float k=cn_(vCar*vec3(5.,34.,5.)+uSi*3.)*.62+cn_(vCar*vec3(26.,90.,26.))*.38, z=cn_(vCar*2.1+uSi*5.), a=smoothstep(.0,.05,k-(.80-uDmg*.22*z*1.6)); c=mix(c,vec3(.16,.155,.15),a*.8); R=mix(R,.7,a); CC*=1.-a; c*=1.-uDmg*.25*n_; } }
else if(kd==6){ float s=(.03+n_*n_*.13)*uIda*1.8; c=mix(c,vec3(.16,.145,.13)*(.75+n_*.4),s); R=mix(R,.95,s); }
else if(kd==7){ vec3 t=texture2D(uPlacas,uPlaca.xy+vCor.xy*uPlaca.zw).rgb; c=t; Em+=t*uHL*.10*step(vCar.z,0.); }
else if(kd==2) Em+=vec3(1.,.90,.72)*uHL*2.2;
else if(kd==10){ float s=abs(fract(vCar.x*118.)*2.-1.), t=abs(fract((vCar.y-.7)*24.)*2.-1.); c*=.68+.32*smoothstep(.1,.9,s)*(.75+.25*t); R=.16+.3*s; Em+=vec3(1.,.90,.72)*uHL*(1.2+1.6*s); }
else if(kd==8) Em+=vec3(1.,.92,.78)*uHL*5.;
else if(kd==3){ float lp_=.5+.5*cos(vCar.y*52.+1.); lp_*=lp_; Em+=vec3(1.,.012,.006)*(.012+uHL*(.22+.50*lp_)+uBr*(.30+2.*lp_))*gomo_; }
else if(kd==12) Em+=vec3(.86,.94,1.)*uHL*2.6;
else if(kd==11){ vec3 t=lcd_(vCor.xy); c=vec3(.018,.022,.022)+t*.35; Em+=t*(.22+uHL*.25); }
else if(kd==14){ float s=(.02+n_*n_*.10)*uIda; c=mix(uC2*c,vec3(.23,.165,.115)*(.75+n_*.4),s); R=min(1.,R+(ch_(floor(vCar*700.))-.5)*.10); }
else if(kd==15) c=dot(uC,vec3(.3,.6,.1))>.35?uC2:vec3(.80);
else if(kd==9) Em+=vec3(1.,.96,.9)*uRe*2.;
else if(kd==5){ vec2 d=vec2(uMo.z*sign(vCar.x-uMo.x)-vCar.x+uMo.x,(vCar.y-uMo.y)*1.05); float q=length(d),a=atan(d.x,-d.y),k=abs(a), t=step(.62,k)*step(.0215,q)*step(q,.0285)*step(.6,abs(fract(a*3.183)*2.-1.)), pt=step(abs(d.x*.6-d.y*.8),.0012)*step(d.x*.8+d.y*.6,.004)*step(q,.024); c=mix(vec3(.012),vec3(.8),t); c=mix(c,vec3(.8,.12,.02),pt); Em+=c*uHL*.6; }
else if(kd==16){ c*=.80+.35*n_; R+=(cn_(vCar*140.)-.5)*.12; }
else if(kd==17){ c*=.72+.5*cn_(vCar*420.); }
else if(kd==18){ c*=.6+.8*cn_(vCar*380.); c=mix(c,vec3(.20,.13,.085)*.6,smoothstep(.45,.75,n_)*.35*uIda); }
else if(kd==19){ c*=.88+.24*n_; R+=(n_-.5)*.24; }
else if(kd==22){ vec3 q=vCar*vec3(3.2,46.,46.); q.y+=cn_(vCar*vec3(5.,14.,14.))*5.; float a=cn_(q),b=cn_(vCar*vec3(30.,700.,700.)); a=abs(fract(a*2.4+vCar.y*9.)*2.-1.); c*=(.55+.75*a)*(.75+.45*b); c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.15); R+=.10*b; }
else if(kd==13){ vec2 d=vCor.xy*2.-1.; float q=length(d),a=atan(d.x,-d.y),k=abs(a),m=step(.62,k), g1=step(.70,q)*step(q,.90)*step(.72,abs(fract(a*4.775+.5)*2.-1.)), g2=step(.80,q)*step(q,.90)*step(.6,abs(fract(a*19.1+.5)*2.-1.)), pt=step(abs(d.x*.6-d.y*.8),.035)*step(d.x*.8+d.y*.6,.12)*step(q,.80); c=mix(vec3(.62,.62,.59),vec3(.03),m*max(g1,g2)); c=mix(c,vec3(.75,.04,.02),max(pt,step(q,.11))); c=mix(c,vec3(.05),step(.94,q)); Em+=mix(vec3(1.,.20,.04),c,.35)*step(q,.94)*uHL*.35*c.r; }
else if(kd==20||kd==21){ vec3 t=rel_(vCor.xy*2.-1.,kd==20); c=vec3(.012)+t*.75; Em+=t*(.03+uHL*.45)*(.35+.65*uLcd.z); }
else if(kd==4) Em+=vec3(1.,.30,.02)*(.012+(vCar.x>0.?uPi.x:uPi.y)*6.)*gomo_;
if(uWet>.01&&kd<7) R=mix(R,min(R,.22),uWet*.7);
diffuseColor.rgb=c;`;
const DROP = `if(uGota>.01&&kd==0){ vec3 gn=normalize(cross(dFdx(vCar),dFdy(vCar))); bool la=abs(gn.x)>.75; vec2 q=vec2(la?vCar.z:vCar.x,vCar.y+(la?0.:abs(vCar.z)*.4)); float qt=uGota;
  if(!la&&vCar.z>0.) for(int i=0;i<2;i++){ if(uLe[i].w==0.) continue; vec3 v=vCar-uLp[i].xyz; float x=dot(v,uLe[i].xyz),y=dot(v,cross(uLe[i].xyz,uLn))*sign(uLe[i].w),r=length(vec2(x,y)),a=atan(y,x)/abs(uLe[i].w); if(r>uLr.x&&r<uLr.y&&a>0.&&a<1.&&uLf>=0.){ float f=acos(1.-2.*a),s=min(mod(uLf-f,6.2832),mod(uLf+f,6.2832)); qt*=.04+.5*s/6.2832; } }
  vec2 d1,d2; float g1=go_(q,.013,qt*.62,d1),g2=go_(q+.4,.0062,qt*.8,d2); vec2 gd=g1>g2?d1:d2; float g=max(g1,g2); float lu=smoothstep(.75,-.9,gd.y); vec3 gc=uFog*(.18+1.05*lu*lu); Em+=gc*g*.9; c*=1.-g; R=mix(R,.6,g); diffuseColor.a=max(diffuseColor.a,g*(.40+.45*dot(gd,gd))); }`;
const GLASS = `{ float cv_=max(dot(normal,normalize(vViewPosition)),0.),fz_=.04+.96*pow(1.-cv_,5.); vec3 S_=max(outgoingLight-totalDiffuse-totalEmissiveRadiance,vec3(0.)),D_=outgoingLight-S_; float a_=diffuseColor.a+(1.-diffuseColor.a)*fz_; outgoingLight=(D_*diffuseColor.a+S_)/a_; diffuseColor.a=a_; }\n`;
const VARNISH_FAR = `if(CC>.01){ float vz_=CC*(.065+.935*pow(1.-max(dot(normal,normalize(vViewPosition)),0.),5.)); reflectedLight.directDiffuse*=1.-vz_; reflectedLight.indirectDiffuse*=1.-vz_; reflectedLight.indirectSpecular+=radiance*vz_; }\n`;
const GAP = `{ float vo_=vCor.a*vCor.a, so_=smoothstep(.10,.80,vCor.a); reflectedLight.indirectDiffuse*=mix(vo_,vCor.a,.4); if(teto_>.5) reflectedLight.indirectDiffuse=mix(vec3(dot(reflectedLight.indirectDiffuse,vec3(.3,.6,.1))),reflectedLight.indirectDiffuse,.45); reflectedLight.indirectSpecular*=so_;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=so_;
#endif
}`;
const CH = THREE.ShaderChunk, SO = 'if(material.clearcoat>0.) ', swap = (t, a) => { if (!CH[t].includes(a)) throw Error('varnish: three.js changed at ' + t); return CH[t].replaceAll(a, SO + a); };
const VARNISH = [['lights_physical_pars_fragment', swap('lights_physical_pars_fragment', 'clearcoatSpecularDirect +=').replace('clearcoatSpecularIndirect +=', SO + 'clearcoatSpecularIndirect +=')], ['lights_fragment_maps', swap('lights_fragment_maps', 'clearcoatRadiance +=')]];
const QUEUE = { uC2: 'vC_', uC: 'vA_.rgb', uSi: 'vA_.w', uPlaca: 'vec4(vB_.xy,PLW_)', uIda: 'vB_.z', uMet: 'vB_.w' };
function asInstanced(o) {
  o.key += 'i'; o.vp = 'attribute vec4 iA,iB; attribute vec3 iC; varying vec4 vA_,vB_; varying vec3 vC_;' + o.vp; o.vb += 'vA_=iA; vB_=iB; vC_=iC;'; o.fp = o.fp.replace('uniform vec3 uC,uC2;', '').replace('uniform float uBr,uHL,uRe,uDmg,uSi,uIda,uMet;', 'uniform float uBr,uHL,uRe,uDmg;').replace('uniform vec4 uPlaca;', '');
  for (const k in o) if (k[0] === 'f' || k === 'semLuz') o[k] = o[k].replace(/\b(uC2|uC|uSi|uPlaca|uIda|uMet)\b/g, n => QUEUE[n].replace('PLW_', `${(1 / PX).toFixed(4)},${(1 / PY).toFixed(4)}`)); o.fp = 'varying vec4 vA_,vB_; varying vec3 vC_;' + o.fp;
}
export const parkedMat = (u, type) => { const m = mat(u, type, 1); m.forceSinglePass = true; return m; }; // double-sided glass would take two draws
let noise = null; const NOISE = () => { if (noise) return noise; const n = 64, d = new Uint8Array(n ** 3); let s = 90017; for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0; d[i] = (s ^ s >>> 14) >>> 24; } const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return noise = { value: t }; };
export function mat(u, type, join) {
  u.uRuido = NOISE();
  const p = { side: THREE.DoubleSide, shadowSide: THREE.BackSide }, o = { key: 'fusca' + type, u, vp: 'attribute vec4 aCor;' + VP, vb: VB, fp: (type === 'I' ? '#define PAREDE_\n#define FOSCO_ .3\n' : '') + FP + (type === 'V' ? FV : type === 'I' ? FI : ''), fc: FC + (type === 'V' ? 'diffuseColor.a=min(1.,vCor.a+uHL*.5*step(7.5,vP.w*255.));' + DROP : '') + (type === 'V' ? '' : LINING), fl: SHINE + (type === 'V' ? '' : GAP), fr: 'roughnessFactor=R;', fm: 'metalnessFactor=Me;', ...(type === 'V' ? { fo: GLASS } : {}), fe: 'totalEmissiveRadiance+=Em-diffuseColor.rgb*lamps(vWP,wN_)*Me*.85;' };
  if (type === 'P' || type === 'L') { o.semLuz = '(kd==0||kd>15)&&CC<.01&&Me<.5&&abs(vCar.x)<.66&&vCar.y<uCab.x-.10&&vCar.z>uCab.y-.3*step(.85,vCar.y)&&vCar.z<uCab.z'; o.fe = 'if(!gl_FrontFacing&&kd!=7&&uCab.z>uCab.y) Em=vec3(0.); ' + o.fe; }
  if (join) asInstanced(o);
  if (type === 'V') Object.assign(p, { transparent: true, depthWrite: false }); const m = hook(type === 'L' || type === 'I' ? new THREE.MeshStandardMaterial(p) : new THREE.MeshPhysicalMaterial({ ...p, clearcoat: 1, clearcoatRoughness: .035 }), o);
  if (type === 'I') { const h = m.onBeforeCompile; m.onBeforeCompile = s => { h(s); s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', 'worldPosition=modelMatrix*vec4(position*vec3(.86,1.,.95)+vec3(0.,.04,0.),1.);\n#include <shadowmap_vertex>'); };
    o.fn = FN; o.fe = 'float eS_=es_(vCar); totalEmissiveRadiance=totalEmissiveRadiance*eS_*.35+Em;'; o.fl = 'reflectedLight.indirectDiffuse*=eS_; { float ry_=reflect(normalize(vWP-cameraPosition),wN_).y; reflectedLight.indirectSpecular*=mix(.22,1.25,smoothstep(-.12,.10,ry_)*(1.-smoothstep(.30,.62,ry_))); }' + GAP; o.fr = 'roughnessFactor=mix(R,.16,CC*.7);'; } else if (type !== 'L') { const h = m.onBeforeCompile; m.onBeforeCompile = s => { h(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=CC; material.clearcoatF0=vec3(.065);'); for (const [k, t] of VARNISH) s.fragmentShader = s.fragmentShader.replace('#include <' + k + '>', () => t); }; } else { o.fr = 'roughnessFactor=mix(R,.16,CC*.7);'; o.fl = VARNISH_FAR + o.fl; }
  return type === 'I' ? m : withStreet(m, 1.1);
}
const PX = 4, PY = 8, W = 384, H = 124; let tex = null;
const drawLot = i => { let s = (i * 7919 + 104729) >>> 0; const r = n => (s = (Math.imul(s, 1103515245) + 12345) >>> 0, (s >>> 8) % n), l = () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[r(26)]; return ['M', 'Q', 'R'][r(3)] + l() + l() + r(10) + (i % 3 ? l() : r(10)) + r(10) + r(10); };
export const PLATES = Array.from({ length: PX * PY }, (_, i) => drawLot(i)); PLATES[0] = 'GSL1C73';
function placas() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = PX * W; c.height = PY * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  PLATES.forEach((t, i) => { g.save(); g.translate(i % PX * W, (i / PX | 0) * H); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#14389a'; g.fillRect(0, 0, W, 28); g.fillStyle = '#fff'; g.font = '700 20px sans-serif'; g.fillText('BRASIL', W / 2, 15); g.fillStyle = '#1d8a3a'; g.fillRect(342, 6, 27, 17); g.fillStyle = '#f4cf1c'; g.beginPath(); g.moveTo(355, 7); g.lineTo(367, 14.5); g.lineTo(355, 22); g.lineTo(344, 14.5); g.fill(); g.fillStyle = '#14389a'; g.beginPath(); g.arc(355, 14.5, 4, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '700 84px "Liberation Sans Narrow","Arial Narrow",Arial,sans-serif'; for (let k = 0; k < 7; k++) g.fillText(t[k], 35 + k * 52.3, 79, 47); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 3, W - 6, H - 6); g.restore(); });
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return solta(tex);
}
const PERTO = '.perto', MOD = {}, LIVE = {}, LOADING = {}, READY = new Set(), queue = []; let downloading = 0; const sleeps = ms => new Promise(r => setTimeout(r, ms));
export const piecesOf = name => MOD[name] ||= silhouetteOf(FROTA[name].ficha, FROTA[name].moto);
export const pieceOf = (name, part) => piecesOf(name)[part] ||= emptyGeo();
export const vivo = name => LIVE[name];
export const isLoaded = name => READY.has(name);
export const isNearLoaded = name => READY.has(name + PERTO);
export const loadFleet = everyone => Promise.all((everyone ? Object.keys(FROTA) : ['fusca']).map(k => pedePerto(k, 1, 1)));
export const idle = () => Promise.all(Object.values(LOADING).map(v => v.p));
export function request(name, hurry = 0, strict = 0) {
  let v = LOADING[name]; if (!v) { v = LOADING[name] = { nome: name }; v.p = new Promise((ok, error) => { v.ok = ok; v.erro = error; }); queue.push(v); }
  if (hurry && queue.includes(v)) { queue.splice(queue.indexOf(v), 1); bring(v, strict); } else advance(); return v.p;
}
export const pedePerto = (name, hurry = 0, strict = 0) => request(name, hurry, strict).then(() => request(name + PERTO, hurry, strict));
async function advance() { if (downloading || !queue.length) return; downloading = 1; await bring(queue.shift()); downloading = 0; advance(); }
async function bring(v, strict) {
  for (let n = 0; ; n++) try { await lower(v.nome); READY.add(v.nome); mark('veículo ' + v.nome); v.ok(); return; } catch (e) { if (strict) { delete LOADING[v.nome]; v.erro(e); return; } console.warn('fleet: ' + e.message); if (n > 5) { delete LOADING[v.nome]; v.ok(); return; } await sleeps(3000 * 2 ** n); }
}
const dress = (name, part, n) => { const g = pieceOf(name, part); g.dispose(); for (const k in n.attributes) g.setAttribute(k, n.attributes[k]); g.setIndex(n.index); g.boundingSphere = n.boundingSphere; g.boundingBox = n.boundingBox; };
// the same numbers in another mesh: each piece needs its own copy on the GPU, otherwise releasing one erases the other
const copy = g => { const n = new THREE.BufferGeometry(), b = a => a.isInterleavedBufferAttribute ? new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a.data.array, a.data.stride), a.itemSize, a.offset, a.normalized) : new THREE.BufferAttribute(a.array, a.itemSize, a.normalized); for (const k in g.attributes) n.setAttribute(k, b(g.attributes[k])); n.setIndex(b(g.index)); n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox; return n; };
function noDetail(name) {
  const G = piecesOf(name); if (!FROTA[name].moto) { for (const k of ['corpo', 'roda', 'vidro']) dress(name, k + 0, copy(G[k + 1])); for (const k of ['interior0', 'volante0', 'limpador0']) if (G[k]) dress(name, k, emptyGeo()); return; }
  for (const k in G) if (!/[12]$/.test(k)) dress(name, k, k === 'corpo0' ? copy(G.inteiro1) : emptyGeo());
}
function noHole(g) {
  const N = g.attributes.normal.data.array, P = g.attributes.position.array, I = g.index.array, z = new Map(); for (let i = 0; i < N.length; i += 4) if (Math.abs(N[i]) + Math.abs(N[i + 1]) + Math.abs(N[i + 2]) < 3000) z.set(i / 4, [0, 0, 0]); if (!z.size) return;
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (!v.some(i => z.has(i))) continue; const [a, b, c] = v.map(i => i * 3), x = P[b] - P[a], y = P[b + 1] - P[a + 1], w = P[b + 2] - P[a + 2], X = P[c] - P[a], Y = P[c + 1] - P[a + 1], W = P[c + 2] - P[a + 2]; for (const i of v) { const n = z.get(i); if (n) { n[0] += y * W - w * Y; n[1] += w * X - x * W; n[2] += x * Y - y * X; } } }
  for (const [i, n] of z) { const l = Math.hypot(...n); if (l < 1e-12) n[1] = 1; const k = 32767 / (l < 1e-12 ? 1 : l); for (let j = 0; j < 3; j++) N[i * 4 + j] = Math.round(n[j] * k); }
}
function floorboard(L) {
  const n = L.p.length / 3, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; let m = 0; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = L.p[i * 3 + k]; a[k] = Math.min(a[k], v); b[k] = Math.max(b[k], v); } if (L.p[i * 3 + 1] < L.p[m * 3 + 1]) m = i; }
  const more = (v, x) => { const r = new v.constructor(v.length + x.length); r.set(v); r.set(x, v.length); return r; }, x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, X = (b[0] - a[0]) * .42, Z = (b[2] - a[2]) * .46, y = a[1] + .27, q4 = v => [0, 1, 2, 3].flatMap(() => [...v.slice(m * 4, m * 4 + 4)]);
  L.p = more(L.p, [x - X, y, z - Z, x + X, y, z - Z, x + X, y, z + Z, x - X, y, z + Z]); L.q = more(L.q, [0, 1, 2, 3].flatMap(() => [0, -32767, 0, 0])); L.c = more(L.c, q4(L.c)); L.a = more(L.a, q4(L.a)); L.i = more(n + 4 < 65536 ? L.i : new Uint32Array(L.i), [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].map(i => n + i));
}
async function lower(file) {
  const url = new URL(`../../data/frota/${file}.bin`, import.meta.url), b = (await gunzip(url)).buffer, n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, A = [], perto = file.endsWith(PERTO), name = perto ? file.slice(0, -PERTO.length) : file;
  const at = (a, t) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), t, 0, true);
  for (const q of J.pecas) {
    const g = new THREE.BufferGeometry(), P = new Int16Array(b, o + q.p, q.n * 4), L = { p: 0, q: new Int16Array(b, o + q.q, q.n * 4), c: new Uint8Array(b, o + q.c, q.n * 4), a: new Uint8Array(b, o + q.a, q.n * 4), i: q.n < 65536 ? new Uint16Array(b, o + q.i, q.ni) : new Uint32Array(b, o + q.i, q.ni) };
    L.p = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) L.p[i * 3 + k] = P[i * 4 + k] / 32767 * J.L; if (q.nome === 'inteiro2' && !FROTA[name].moto) floorboard(L);
    g.setAttribute('position', new THREE.BufferAttribute(L.p, 3)); g.setAttribute('normal', at(L.q, 3)); g.setAttribute('aCor', at(L.c, 4)); g.setAttribute('aP', at(L.a, 4));
    g.setIndex(new THREE.BufferAttribute(L.i, 1)); noHole(g); g.computeBoundingSphere(); g.computeBoundingBox(); A.push([q.nome, g]); await sleeps(0);
  }
  if (perto && !FROTA[name].moto) { for (const [k, g] of A) { dress(name, k, g); await sleeps(30); } LIVE[name] = J.vivo; return; }
  for (const [k, g] of A) dress(name, k, g); if (!perto && !READY.has(name + PERTO)) noDetail(name);
}
export const KEEP_SECONDS = { rua: 20, perto: 12, chega: 32, longe: 80 }; const USAGE = {};
export function manage(cars, x, z, fast) {
  const D = {}, t = performance.now(), old = (a, b) => (USAGE[a] || 0) - (USAGE[b] || 0); for (const v of cars) { const k = v.m.g.name; if (!Object.hasOwn(FROTA, k)) continue; const d = v.drv ? 0 : Math.hypot(v.x - x, v.z - z); if (!(D[k] < d)) D[k] = d; }
  for (const k in D) { USAGE[k] = t; if (!isNearLoaded(k) && READY.has(k) && D[k] < (fast ? 8 : KEEP_SECONDS.chega)) pedePerto(k, D[k] < 10); }
  const P = [...READY].filter(k => k.endsWith(PERTO)).map(k => k.slice(0, -PERTO.length)); if (P.length > KEEP_SECONDS.perto) { const k = P.filter(k => k !== 'fusca' && !(D[k] < KEEP_SECONDS.longe)).sort(old)[0]; if (k) { READY.delete(k + PERTO); delete LOADING[k + PERTO]; delete LIVE[k]; noDetail(k); } }
  if (READY.size - P.length > KEEP_SECONDS.rua) { const k = [...READY].filter(k => !k.endsWith(PERTO) && k !== 'fusca' && !(k in D) && !(LOADING[k + PERTO] && !isNearLoaded(k))).sort(old)[0]; if (k) { for (const q of Object.values(MOD[k])) q.dispose(); for (const n of [k, k + PERTO]) { READY.delete(n); delete LOADING[n]; } delete MOD[k]; delete LIVE[k]; } }
}
export function chooseModel(u, ja) { const k = daRua(u); if (!Object.hasOwn(FROTA, k) || READY.has(k)) return k; request(k); return ja ? k : daRua(u, isLoaded); }
export const mkMesh = (g, m, glass) => { const x = new THREE.Mesh(g, m); x.receiveShadow = !glass; if (glass) x.renderOrder = 6; return x; };
let muted_ = null; export const muteMat = () => muted_ ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
export const shadowMesh = G => { const x = new THREE.Mesh(G.inteiro2 ||= emptyGeo(), muteMat()); x.castShadow = true; x.renderOrder = -1; return x; };
export function uniformsFor(S, cor, sd = 0, plate) {
  const i = plate ?? Math.floor(sd * 997) % PLATES.length, C = new THREE.Color(cor ?? S.cols[Math.floor(sd * 131) % S.cols.length]);
  return { uC: { value: C }, uC2: { value: new THREE.Color(S.dentro?.[cor ?? C.getHex()] ?? 0x1b1c1e) }, uBr: { value: 0 }, uHL: { value: 0 }, uRe: { value: 0 }, uMet: { value: S.metal?.includes(cor ?? C.getHex()) ? .80 : 0 }, uPi: { value: new THREE.Vector2() }, uLcd: { value: new THREE.Vector3() }, uRel: { value: S.relogio || 140 }, uCab: { value: new THREE.Vector3(S.h, ...(S.gl || [0, 0])) }, uGota: { value: 0 }, uLf: { value: -1 }, uLp: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uLe: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uLn: { value: new THREE.Vector3(0, 0, 1) }, uLr: { value: new THREE.Vector2() }, uDmg: { value: 0 }, uSi: { value: sd }, uIda: { value: (.25 + (sd * 7.3 % 1) * .5) * S.idade * 2 }, uPlaca: { value: new THREE.Vector4(i % PX / PX, 1 - ((i / PX | 0) + 1) / PY, 1 / PX, 1 / PY) }, uPlacas: { value: placas() }, uMo: { value: new THREE.Vector3(...(S.painel || [.335, .932, .07])) } };
}
export const BUILDERS = {};
export function mkFleetCar(name, cor, sd = Math.random() * 9, { placa: plate } = {}) {
  if (!READY.has(name)) request(name); const G = piecesOf(name), { ficha: S, lugares: places } = FROTA[name], [xd, xt] = S.eixo, zt = S.zf - S.wb;
  const u = uniformsFor(S, cor, sd, plate);
  const mp = mat(u, 'P'), mv = mat(u, 'V'), ml = mat(u, 'L'), mi = mat(u, 'I'), g = new THREE.Group(), perto = new THREE.Group(), body = new THREE.Group(); g.name = name;
  const lods = [], two = (a, b) => { const l = new THREE.LOD(); l.addLevel(a, 0); l.addLevel(b, LEVEL_DISTANCE.detalhe, .08); lods.push(l); return l; }, gr = n => { const x = new THREE.Group(); x.add(mkMesh(G['corpo' + n], mp), mkMesh(G['vidro' + n], mv, 1)); return x; }, g0 = gr(0), loose = n => { const x = mkMesh(pieceOf(name, n), mi); g0.add(x); return x; }, inside = { isFixed: loose('interior0'), volante: loose('volante0'), limpa: [loose('limpador0'), loose('limpador1')], nome: name }; body.add(two(g0, gr(1)), shadowMesh(G)); perto.add(body);
  const wheels = [[1, xd, S.zf], [-1, xd, S.zf], [1, xt, zt], [-1, xt, zt]].map(([s, x, z]) => { const w = new THREE.Group(), l = two(mkMesh(G.roda0, mp), mkMesh(G.roda1, mp)); if (s < 0) l.rotation.y = Math.PI; w.add(l); w.position.set(s * x, S.r, z); w.r = S.r; perto.add(w); return w; });
  const L = new THREE.LOD(), n1 = new THREE.Group(), n2 = new THREE.Group(); n1.add(mkMesh(G.inteiro1, ml), mkMesh(G.vidro1, mv, 1)); n2.add(mkMesh(G.inteiro2, ml), mkMesh(G.vidro2, mv, 1)); L.addLevel(perto, 0); L.addLevel(n1, LEVEL_DISTANCE.rua, .06); L.addLevel(n2, LEVEL_DISTANCE.longe, .06); g.add(L); n1.add(shadowMesh(G)); n2.children[0].castShadow = true;
  return { g, body, wheels, u, S, type: name, mats: [mp, mv, ml, mi], perto, lods, dentro: inside, volta: WHEEL_TURN, seat: places[0].em, lugares: places, hx: S.hx, hz: S.L / 2, h: S.h };
}
export const WHEEL_TURN = 2.2; const Qg = new THREE.Quaternion(), Vn = new THREE.Vector3(), Vc = new THREE.Vector3();
const spin = (o, c, n, a) => { o.quaternion.setFromAxisAngle(Vn.fromArray(n), a); o.position.fromArray(c).sub(Vc.fromArray(c).applyQuaternion(o.quaternion)); };
export function animate(m, steer, t) {
  const V = LIVE[m.dentro.nome], d = m.dentro; if (!V) return; if (d.s !== steer) { d.s = steer; spin(d.volante, V.volante.c, V.volante.n, steer * WHEEL_TURN); }
  if (d.t !== t) { d.t = t; V.limpadores.forEach((l, i) => spin(d.limpa[i], l.p, l.n, -l.ang * (.5 - .5 * Math.cos(t)))); }
}
