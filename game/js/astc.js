// Texturas comprimidas na placa, no formato do celular (ASTC 4x4: um byte por ponto em vez de quatro). O arquivo continua sendo webp, que baixa menor; quem comprime é a
// própria placa, num shader que roda uma vez por textura, logo depois de ela subir e ter os mipmaps. Assim serve também para o que o jogo pinta na hora (placas, letreiros).
// Cada bloco de 4x4 pontos é uma reta entre duas cores e a posição de cada ponto nela. Quando um canal não acompanha os outros (relevo, recorte), ele ganha uma posição só dele.
const V = '#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.); }';
const F = lista => `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2D; precision highp sampler2DArray;
uniform ${lista ? 'sampler2DArray' : 'sampler2D'} t; uniform usampler2D L; uniform ivec4 k; uniform ivec2 tam; out uvec4 sai; // k: nível, camada, cor em sRGB
vec4 P[16]; uvec4 B; int J[32]; uint C[8];
void poe(uint v,int p,int n){ int i=p>>5,s=p&31; B[i]|=v<<s; if(s+n>32) B[i+1]|=v>>(32-s); }
// valor de 0 a 255 na escala da linha l da tabela: x é o código, y o que a placa vai ler de volta
uvec2 esc(float v,int l){ return texelFetch(L,ivec2(int(clamp(v,0.,255.)+.5),l),0).rg; }
float vale(int i,int n){ int w=n==16?i<<2|i>>2:n==8?i<<3|i:i<<4|i<<2|i; return float(w>32?w+1:w)/64.; }
// procura a melhor reta. d: canal com posição própria (-1 nenhum); n: posições; l: linha da tabela. Enche J e C e devolve o erro
float tenta(int d,int n,int l,bool alfa,inout int jj[32],inout uint cc[8]){
  vec4 u=vec4(1.,1.,1.,alfa?1.:0.),z=vec4(0.); if(d>=0){ u[d]=0.; z[d]=1.; }
  vec4 m=vec4(0.),lo=vec4(255.),hi=vec4(0.); for(int i=0;i<16;i++){ m+=P[i]; lo=min(lo,P[i]); hi=max(hi,P[i]); } m/=16.;
  mat4 S=mat4(0.); for(int i=0;i<16;i++){ vec4 q=(P[i]-m)*u; S+=outerProduct(q,q); }
  vec4 e=S[0]; for(int i=1;i<4;i++) if(dot(S[i],S[i])>dot(e,e)) e=S[i];
  for(int i=0;i<6;i++){ float g=max(max(abs(e.x),abs(e.y)),max(abs(e.z),abs(e.w))); if(g<=0.) break; e=S*(e/g); }
  float g=dot(e,e); e=g>0.?e/sqrt(g):vec4(0.); float a=1e9,b=-1e9; for(int i=0;i<16;i++){ float x=dot(P[i]-m,e); a=min(a,x); b=max(b,x); }
  vec4 A=mix(m+e*a,lo,z),Z=mix(m+e*b,hi,z); float melhor=1e18;
  for(int r=0;r<3;r++){
    A=clamp(A,0.,255.); Z=clamp(Z,0.,255.); uvec4 a0,z0; vec4 A1,Z1; for(int c=0;c<4;c++){ uvec2 x=esc(A[c],l),y=esc(Z[c],l); a0[c]=x.x; A1[c]=float(x.y); z0[c]=y.x; Z1[c]=float(y.y); } if(!alfa) A1.w=Z1.w=255.;
    if(dot(Z1.rgb,vec3(1.))<dot(A1.rgb,vec3(1.))){ vec4 q=A1; A1=Z1; Z1=q; uvec4 w=a0; a0=z0; z0=w; } // a placa entende a ordem trocada como outro formato
    vec4 D=Z1-A1,D1=D*u,D2=D*z; float n1=max(dot(D1,D1),1e-6),n2=max(dot(D2,D2),1e-6),er=0.,N=float(n-1); int j[32];
    vec3 q1=vec3(0.),q2=vec3(0.); vec4 xa=vec4(0.),xb=vec4(0.);
    for(int i=0;i<16;i++){ vec4 q=P[i]-A1; int i1=int(clamp(dot(q,D1)/n1,0.,1.)*N+.5),i2=d<0?0:int(clamp(dot(q,D2)/n2,0.,1.)*N+.5); j[i]=i1; j[i+16]=i2; float w1=vale(i1,n),w2=vale(i2,n);
      vec4 w=u*w1+z*w2,f=(A1+D*w-P[i])*(u+z); er+=dot(f,f); q1+=vec3((1.-w1)*(1.-w1),w1*(1.-w1),w1*w1); q2+=vec3((1.-w2)*(1.-w2),w2*(1.-w2),w2*w2); xa+=P[i]*(1.-w); xb+=P[i]*w; }
    if(er<melhor){ melhor=er; jj=j; for(int c=0;c<4;c++){ cc[c*2]=a0[c]; cc[c*2+1]=z0[c]; } }
    float d1=q1.x*q1.z-q1.y*q1.y,d2=q2.x*q2.z-q2.y*q2.y; vec4 a1=A1,b1=Z1; // com as posições fixas, as pontas que erram menos
    if(d1>1e-3){ a1=mix(a1,(xa*q1.z-xb*q1.y)/d1,u); b1=mix(b1,(xb*q1.x-xa*q1.y)/d1,u); } if(d>=0&&d2>1e-3){ a1=mix(a1,(xa*q2.z-xb*q2.y)/d2,z); b1=mix(b1,(xb*q2.x-xa*q2.y)/d2,z); } A=a1; Z=b1;
  } return melhor; }
int pior(bool alfa){ vec4 m=vec4(0.); for(int i=0;i<16;i++) m+=P[i]; m/=16.; mat4 S=mat4(0.); for(int i=0;i<16;i++){ vec4 q=P[i]-m; S+=outerProduct(q,q); } // o canal que menos anda junto com os outros
  int r=0; float M=-1.; for(int c=0;c<(alfa?4:3);c++){ float o=0.; for(int i=0;i<(alfa?4:3);i++) if(i!=c&&S[i][i]>0.) o=max(o,S[c][i]*S[c][i]/S[i][i]); float s=S[c][c]-o; if(s>M){ M=s; r=c; } } return r; }
void trios(int n,int b,int p){ uint k=(1u<<b)-1u; for(int i=0;i<n;i+=5){ uint x=0u,m=1u; for(int j=0;j<5;j++){ if(i+j<n) x+=(C[i+j]>>b)*m; m*=3u; } uint T=texelFetch(L,ivec2(int(x),4),0).r; int s=0; // cinco valores dividem um byte com a parte de base 3
    for(int j=0;j<5&&i+j<n;j++){ poe(C[i+j]&k,p,b); p+=b; int q=(j==2||j==4)?1:2; poe((T>>s)&((1u<<q)-1u),p,q); s+=q; p+=q; } } }
void quinas(int n,int b,int p){ uint k=(1u<<b)-1u; for(int i=0;i<n;i+=3){ uint x=0u,m=1u; for(int j=0;j<3;j++){ if(i+j<n) x+=(C[i+j]>>b)*m; m*=5u; } uint T=texelFetch(L,ivec2(int(x),5),0).r; int s=0;
    for(int j=0;j<3&&i+j<n;j++){ poe(C[i+j]&k,p,b); p+=b; int q=j==0?3:2; poe((T>>s)&((1u<<q)-1u),p,q); s+=q; p+=q; } } }
void main(){ ivec2 o=ivec2(gl_FragCoord.xy)*4; bool alfa=false; for(int i=0;i<16;i++){ ivec2 q=min(o+ivec2(i&3,i>>2),tam-1); vec4 c=texelFetch(t,${lista ? 'ivec3(q,k.y)' : 'q'},k.x); if(k.z>0) c.rgb=mix(c.rgb*12.92,1.055*pow(max(c.rgb,1e-6),vec3(1./2.4))-.055,step(.0031308,c.rgb)); P[i]=c*255.; if(c.a<.998) alfa=true; }
  int a[32],b[32]; uint ca[8],cb[8]; float ea=tenta(-1,alfa?8:16,0,alfa,a,ca),eb=1e18; int d=-1; if(ea>4.){ d=pior(alfa); eb=tenta(d,4,alfa?2:1,alfa,b,cb); }
  B=uvec4(0u); int nv=alfa?8:6; bool dois=eb<ea; if(dois){ J=b; C=cb; } else { J=a; C=ca; }
  poe(dois?0x442u:alfa?0x53u:0x242u,0,11); poe(alfa?12u:8u,13,4); if(dois&&!alfa) quinas(6,5,17); else trios(nv,dois?4:6,17);
  int bp=dois?2:alfa?3:4; for(int i=0;i<16;i++) for(int c=0;c<(dois?2:1);c++){ int p=dois?(i*2+c)*2:i*bp,v=J[i+c*16]; for(int j=0;j<bp;j++) poe(uint(v>>j)&1u,127-p-j,1); } // as posições vêm do fim do bloco para trás
  if(dois) poe(uint(d),62,2); sai=B; }`;
function tabela() { // linhas 0 a 2: escala das cores com 192, 160 e 48 degraus; 4 e 5: como a base 3 e a base 5 se escrevem em bits
  const T = new Uint8Array(256 * 6 * 2), poe = (l, bits, base, C, B) => { const v = []; for (let d = 0; d < base; d++) for (let m = 0; m < 1 << bits; m++) { const A = m & 1 ? 511 : 0; let t = d * C + B(m); t ^= A; v.push([d << bits | m, (A & 128) | t >> 2]); } for (let x = 0; x < 256; x++) { let b = v[0]; for (const q of v) if (Math.abs(q[1] - x) < Math.abs(b[1] - x)) b = q; T.set(b, (l * 256 + x) * 2); } };
  poe(0, 6, 3, 5, m => { const h = m >> 1; return h << 4 | h >> 4; }); poe(1, 5, 5, 6, m => { const h = m >> 1; return h << 5 | h >> 3; }); poe(2, 4, 3, 22, m => { const h = m >> 1; return h << 6 | h; });
  const nao = (a, b) => a & ~b & 1; for (let t = 255; t >= 0; t--) { let c, a = [0, 0, 0, 0, 0]; if ((t >> 2 & 7) === 7) { c = t >> 5 << 2 | t & 3; a[4] = a[3] = 2; } else { c = t & 31; if ((t >> 5 & 3) === 3) { a[4] = 2; a[3] = t >> 7; } else { a[4] = t >> 7; a[3] = t >> 5 & 3; } }
    if ((c & 3) === 3) { a[2] = 2; a[1] = c >> 4; a[0] = (c >> 3 & 1) << 1 | nao(c >> 2, c >> 3); } else if ((c >> 2 & 3) === 3) { a[2] = a[1] = 2; a[0] = c & 3; } else { a[2] = c >> 4; a[1] = c >> 2 & 3; a[0] = (c >> 1 & 1) << 1 | nao(c, c >> 1); } T[(4 * 256 + a[0] + a[1] * 3 + a[2] * 9 + a[3] * 27 + a[4] * 81) * 2] = t; }
  for (let q = 127; q >= 0; q--) { let a, b, c; if ((q >> 1 & 3) === 3 && !(q >> 5)) { const z = q & 1; c = z << 2 | nao(q >> 4, z) << 1 | nao(q >> 3, z); a = b = 4; } else { let C; if ((q >> 1 & 3) === 3) { c = 4; C = (q >> 3 & 3) << 3 | (~(q >> 5) & 3) << 1 | q & 1; } else { c = q >> 5; C = q & 31; } if ((C & 7) === 5) { b = 4; a = C >> 3; } else { b = C >> 3; a = C & 7; } } if (a < 5 && b < 5 && c < 5) T[(5 * 256 + a + b * 5 + c * 25) * 2] = q; } return T;
}
let PULA = 0, R, gl, ext, PR, LUT, FB, VAO, BUF; export const soma = { n: 0, antes: 0, depois: 0, ms: 0 };
export const comprimindo = () => !!ext;
// meio: na tela do celular o nível mais fino das texturas grandes quase nunca chega a ser lido, porque um ponto da tela cobre vários da textura. Ele não é guardado, e a memória cai para um quarto.
// userData.inteira deixa de fora o que se vê colado na câmera: letreiros e gente
export function ligaASTC(r, meio) { PULA = meio ? 1 : 0; const g = r.getContext(), e = g.getExtension('WEBGL_compressed_texture_astc'); if (e) { R = r; gl = g; ext = e; } return !!e; }
function monta() { PR = [0, 1].map(l => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F(l)]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); gl.deleteShader(h); } gl.linkProgram(p); return p; });
  PR = PR.map(p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('astc: ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s))); return { p, u: Object.fromEntries(['t', 'L', 'k', 'tam'].map(n => [n, gl.getUniformLocation(p, n)])) }; }); FB = gl.createFramebuffer(); VAO = gl.createVertexArray(); BUF = gl.createBuffer(); }
const LIGA = ['BLEND', 'DEPTH_TEST', 'SCISSOR_TEST', 'CULL_FACE', 'STENCIL_TEST', 'POLYGON_OFFSET_FILL', 'SAMPLE_ALPHA_TO_COVERAGE', 'RASTERIZER_DISCARD'];
// serve para fotos, pinturas e relevo com mipmaps. Dado que o shader lê ponto a ponto (altura, tipo de chão, luz) fica como está: ali um degrau a mais muda o desenho
const serve = (t, w, h) => ext && !t.userData.cru && t.type === 1009 && (t.format === 1023 || t.format === 1030) && t.minFilter === 1008 && t.magFilter === 1006 && w % 4 === 0 && h % 4 === 0 && w * h >= 65536;
export function comprime(t, w = t.image.width, h = t.image.height, camadas = t.image.depth || 1) {
  if (!serve(t, w, h)) return false; const q = R.properties.get(t); if (!q.__webglTexture || q.astc) return false; return gl.lateral ? gl.lateral(() => troca(t, w, h, camadas, q), q.__webglTexture) : troca(t, w, h, camadas, q); // lateral: no WebGPU sai antes do quadro em curso
}
function troca(t, w, h, camadas, q) {
  const velha = q.__webglTexture, t0 = performance.now(), lista = t.isDataArrayTexture || t.isCompressedArrayTexture || camadas > 1 ? 1 : 0, alvo = lista ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, srgb = t.colorSpace === 'srgb', fmt = srgb ? ext.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : ext.COMPRESSED_RGBA_ASTC_4x4_KHR, todos = t.mipmaps?.length || Math.floor(Math.log2(Math.max(w, h))) + 1, pula = todos > 1 && w * h >= 1048576 && w % 8 === 0 && h % 8 === 0 && !t.userData.inteira ? PULA : 0, niveis = todos - pula, w0 = w, h0 = h; w >>= pula; h >>= pula;
  // isto pode acontecer no meio de um desenho do three: tudo o que ele deixou ligado volta como estava
  const G = x => gl.getParameter(x), S = { p: G(gl.CURRENT_PROGRAM), d: G(gl.DRAW_FRAMEBUFFER_BINDING), l: G(gl.READ_FRAMEBUFFER_BINDING), v: G(gl.VIEWPORT), a: G(gl.VERTEX_ARRAY_BINDING), u: G(gl.ACTIVE_TEXTURE), m: G(gl.COLOR_WRITEMASK), pk: G(gl.PIXEL_PACK_BUFFER_BINDING), up: G(gl.PIXEL_UNPACK_BUFFER_BINDING), on: LIGA.filter(k => gl.isEnabled(gl[k])) }, outra = S.u === gl.TEXTURE0 ? 1 : 0; gl.activeTexture(gl.TEXTURE0 + outra); const guarda = G(gl.TEXTURE_BINDING_2D);
  if (!PR) monta(); if (!LUT) { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); LUT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, LUT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG8UI, 256, 6); const f = G(gl.UNPACK_FLIP_Y_WEBGL), al = G(gl.UNPACK_ALIGNMENT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 6, gl.RG_INTEGER, gl.UNSIGNED_BYTE, tabela()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, f); gl.pixelStorei(gl.UNPACK_ALIGNMENT, al); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); }
  while (gl.getError());
  const { p, u } = PR[lista], bw = w >> 2, bh = h >> 2, tmp = gl.createTexture(), nova = gl.createTexture();
  for (const k of LIGA) gl.disable(gl[k]); gl.colorMask(true, true, true, true); gl.useProgram(p); gl.bindVertexArray(VAO); gl.uniform1i(u.L, outra); gl.uniform1i(u.t, S.u - gl.TEXTURE0);
  gl.activeTexture(S.u); const antes2d = lista ? G(gl.TEXTURE_BINDING_2D) : null; gl.bindTexture(gl.TEXTURE_2D, tmp); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, bw, bh); gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tmp, 0);
  gl.activeTexture(gl.TEXTURE0 + outra); gl.bindTexture(gl.TEXTURE_2D, LUT); gl.activeTexture(S.u); if (lista) gl.bindTexture(gl.TEXTURE_2D, antes2d);
  gl.bindTexture(alvo, nova); if (lista) gl.texStorage3D(alvo, niveis, fmt, w, h, camadas); else gl.texStorage2D(alvo, niveis, fmt, w, h);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, BUF); gl.bufferData(gl.PIXEL_PACK_BUFFER, bw * bh * 16, gl.STREAM_COPY); let bytes = 0;
  for (let c = 0; c < camadas; c++) for (let n = 0; n < niveis; n++) {
    const lw = Math.max(1, w >> n), lh = Math.max(1, h >> n), x = lw + 3 >> 2, y = lh + 3 >> 2, nb = x * y * 16; bytes += nb;
    gl.bindTexture(alvo, velha); gl.uniform4i(u.k, n + pula, c, srgb ? 1 : 0, 0); gl.uniform2i(u.tam, lw, lh); gl.viewport(0, 0, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, BUF); gl.readPixels(0, 0, x, y, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, BUF);
    gl.bindTexture(alvo, nova); if (lista) gl.compressedTexSubImage3D(alvo, n, 0, 0, c, lw, lh, 1, fmt, nb, 0); else gl.compressedTexSubImage2D(alvo, n, 0, 0, lw, lh, fmt, nb, 0);
  }
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) { gl.bindTexture(alvo, velha); const v = gl.getTexParameter(alvo, k); gl.bindTexture(alvo, nova); gl.texParameteri(alvo, k, v); } const an = R.extensions.get('EXT_texture_filter_anisotropic'); if (an && t.anisotropy > 1) gl.texParameterf(alvo, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, R.capabilities.getMaxAnisotropy()));
  const erro = gl.getError(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.deleteTexture(tmp); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, S.pk); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, S.up);
  if (erro) { gl.deleteTexture(nova); gl.bindTexture(alvo, velha); ext = null; console.warn('astc: a placa recusou, erro ' + erro); } // fica sem compressão, com a imagem certa
  else { gl.deleteTexture(velha); gl.bindTexture(alvo, nova); q.__webglTexture = nova; q.astc = 1; soma.n++; soma.antes += w0 * h0 * camadas * (t.format === 1030 ? 2 : 4) * 4 / 3; soma.depois += bytes; }
  gl.activeTexture(gl.TEXTURE0 + outra); gl.bindTexture(gl.TEXTURE_2D, guarda); gl.activeTexture(S.u); gl.useProgram(S.p && gl.isProgram(S.p) ? S.p : null); gl.bindVertexArray(S.a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, S.d); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.l); gl.viewport(...S.v); gl.colorMask(...S.m); for (const k of S.on) gl.enable(gl[k]); soma.ms += performance.now() - t0; return !erro;
}
// alvo de desenho que já está pronto e não muda mais
export function comprimeAlvo(rt) { if (!ext || !comprime(rt.texture, rt.width, rt.height, rt.depth)) return; const q = R.properties.get(rt); for (const f of [q.__webglFramebuffer].flat(2)) if (f) gl.deleteFramebuffer(f); q.__webglFramebuffer = undefined; }
