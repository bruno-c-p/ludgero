// Comprime uma foto na própria placa de vídeo, na hora em que ela chega: 1 byte por ponto em vez de 4, com todos os tamanhos menores.
// Computador usa BC7 (cor) e BC5 (relevo); celular usa ASTC 4x4 e EAC. Cada bloco de 4x4 pontos sai pronto de um shader, em 16 bytes.
// Cada formato passa por uma prova antes. No Samsung com placa Mali a prova falhava e as fotos subiam inteiras, 471 MB, até a página fechar. Por isso o celular tem troca:
// sem EAC o relevo vai em ASTC, e se o shader do ASTC falhar quem monta os blocos é o processador, que é mais lento mas não depende dele.
const COMUM = `#version 300 es
precision highp float;precision highp int;uniform highp sampler2D uF;uniform ivec4 uT;out uvec4 o;vec4 P[16];
uvec4 B;int K;void poe(uint v,int n){int w=K>>5,s=K&31;B[w]|=v<<s;if(s+n>32)B[w+1]|=v>>(32-s);K+=n;}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));}
void le(){ivec2 b=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<16;i++){vec4 c=texelFetch(uF,min(b+ivec2(i&3,i>>2),uT.xy-1),uT.z);if(uT.w>0)c.rgb=srgb(c.rgb);P[i]=clamp(c,0.,1.);}}
void pontas(out vec4 a,out vec4 b){vec4 m=vec4(0.),l=vec4(1.),h=vec4(0.);for(int i=0;i<16;i++){m+=P[i]/16.;l=min(l,P[i]);h=max(h,P[i]);}
 mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 d=P[i]-m;C+=outerProduct(d,d);}vec4 e=h-l;if(dot(e,e)<1e-6){a=b=m;return;}
 // o eixo começa na maior linha da covariância: partir da diagonal falha quando dois canais andam ao contrário
 int q=0;for(int i=1;i<4;i++)if(C[i][i]>C[q][q])q=i;e=C[q];for(int i=0;i<6;i++){e=C*e;e/=max(max(max(abs(e.x),abs(e.y)),max(abs(e.z),abs(e.w))),1e-9);}e=normalize(e);
 float x=1e9,y=-1e9;for(int i=0;i<16;i++){float t=dot(P[i]-m,e);x=min(x,t);y=max(y,t);}a=clamp(m+e*x,0.,1.);b=clamp(m+e*y,0.,1.);}
// acerta as pontas pelos pesos já escolhidos (mínimos quadrados)
void acerta(inout vec4 a,inout vec4 b,float n){vec4 d=b-a;float q=dot(d,d);if(q<1e-6)return;float s=0.,t=0.,u=0.;vec4 x=vec4(0.),y=vec4(0.);for(int i=0;i<16;i++){float w=round(clamp(dot(P[i]-a,d)/q,0.,1.)*n)/n,v=1.-w;s+=v*v;t+=v*w;u+=w*w;x+=v*P[i];y+=w*P[i];}
 float e=s*u-t*t;if(abs(e)<1e-4)return;a=clamp((x*u-y*t)/e,0.,1.);b=clamp((y*s-x*t)/e,0.,1.);}
`;
const BC7 = `const float W[16]=float[16](0.,4.,9.,13.,17.,21.,26.,30.,34.,38.,43.,47.,51.,55.,60.,64.);
uvec4 sete(vec4 c,out uint p){vec4 v=c*255.;uvec4 z=uvec4(clamp(round(v*.5),0.,127.)),u=uvec4(clamp(round((v-1.)*.5),0.,127.));vec4 d=vec4(z*2u)-v,e=vec4(u*2u+1u)-v;p=(c.a>=.999||dot(e,e)<dot(d,d))?1u:0u;return p==1u?u:z;}
void main(){le();vec4 a,b;pontas(a,b);acerta(a,b,15.);uint p,q;uvec4 x=sete(a,p),y=sete(b,q);vec4 A=vec4(x*2u+p)/255.,D=vec4(y*2u+q)/255.-A;float n=max(dot(D,D),1e-9);int I[16];
 for(int i=0;i<16;i++){float t=clamp(dot(P[i]-A,D)/n,0.,1.)*64.;int k=int(t*15./64.+.5),m=k;float e=abs(W[k]-t);if(k>0&&abs(W[k-1]-t)<e){m=k-1;e=abs(W[k-1]-t);}if(k<15&&abs(W[k+1]-t)<e)m=k+1;I[i]=m;}
 if(I[0]>7){uvec4 z=x;x=y;y=z;uint r=p;p=q;q=r;for(int i=0;i<16;i++)I[i]=15-I[i];}
 B=uvec4(0u);K=0;poe(64u,7);for(int c=0;c<4;c++){poe(x[c],7);poe(y[c],7);}poe(p,1);poe(q,1);poe(uint(I[0]),3);for(int i=1;i<16;i++)poe(uint(I[i]),4);o=B;}`;
const BC5 = `void um(int c){float l=1.,h=0.;for(int i=0;i<16;i++){l=min(l,P[i][c]);h=max(h,P[i][c]);}float x=round(h*255.),y=round(l*255.);poe(uint(x),8);poe(uint(y),8);
 for(int i=0;i<16;i++){uint k=0u;if(x>y){int t=int(clamp((x-P[i][c]*255.)/(x-y),0.,1.)*7.+.5);k=t==0?0u:t==7?1u:uint(t+1);}poe(k,3);}}
void main(){le();B=uvec4(0u);K=0;um(0);um(1);o=B;}`;
const ASTC = `void main(){le();float mi=1.;for(int i=0;i<16;i++)mi=min(mi,P[i].a);bool op=mi>.995;if(op)for(int i=0;i<16;i++)P[i].a=1.;float n=op?7.:3.;vec4 a,b;pontas(a,b);acerta(a,b,n);
 uvec4 x=uvec4(round(a*255.)),y=uvec4(round(b*255.));if(x.r+x.g+x.b>y.r+y.g+y.b){uvec4 z=x;x=y;y=z;}vec4 A=vec4(x)/255.,D=vec4(y)/255.-A;float q=max(dot(D,D),1e-9);
 B=uvec4(0u);K=0;poe(op?83u:66u,11);poe(0u,2);poe(op?8u:12u,4);for(int c=0;c<(op?3:4);c++){poe(x[c],8);poe(y[c],8);}
 int nb=op?3:2;for(int i=0;i<16;i++){uint w=uint(clamp(dot(P[i]-A,D)/q,0.,1.)*n+.5);for(int k=0;k<nb;k++){int e=127-(i*nb+k);B[e>>5]|=((w>>k)&1u)<<(e&31);}}o=B;}`;
const EAC = `const int M[40]=int[40](-3,-7,-10,-13,2,6,9,12, -2,-6,-8,-10,1,5,7,9, -1,-2,-3,-10,0,1,2,9, -3,-5,-7,-9,2,4,6,8, -3,-6,-9,-15,2,5,8,14);const int N[5]=int[5](1,8,13,15,0);
uvec2 um(int c){float l=1.,h=0.;for(int i=0;i<16;i++){l=min(l,P[i][c]);h=max(h,P[i][c]);}l*=2047.;h*=2047.;float me=1e18;int mt=0;float mb=0.,mm=1.;
 for(int t=0;t<5;t++){float n0=float(M[t*8+3]),n1=float(M[t*8+7]),m=clamp(ceil((h-l)/8./(n1-n0)),1.,15.),b=clamp(round(((l+h)*.5-(n0+n1)*.5*m*8.-4.)/8.),0.,255.),s=0.;
  for(int i=0;i<16;i++){float v=P[i][c]*2047.,e=1e9;for(int k=0;k<8;k++)e=min(e,abs(clamp(b*8.+4.+float(M[t*8+k])*m*8.,0.,2047.)-v));s+=e*e;}if(s<me){me=s;mt=t;mb=b;mm=m;}}
 uint H=uint(mb)<<24|uint(mm)<<20|uint(N[mt])<<16,L=0u;for(int i=0;i<16;i++){float v=P[(i&3)*4+(i>>2)][c]*2047.,e=1e9;uint q=0u;for(int k=0;k<8;k++){float d=abs(clamp(mb*8.+4.+float(M[mt*8+k])*mm*8.,0.,2047.)-v);if(d<e){e=d;q=uint(k);}}int s=45-3*i;if(s>=32)H|=q<<(s-32);else{L|=q<<s;if(s>29)H|=q>>(32-s);}}return uvec2(H,L);}
uint vira(uint v){return v>>24|(v>>8&0xFF00u)|(v<<8&0xFF0000u)|v<<24;}
void main(){le();uvec2 r=um(0),g=um(1);o=uvec4(vira(r.x),vira(r.y),vira(g.x),vira(g.y));}`;

/** O mesmo bloco ASTC do shader, montado pelo processador. `d`: pontos em RGBA, `w` x `h`. As pontas são os cantos da caixa das cores, no sentido em que os canais andam juntos. */
export function blocosASTC(d, w, h) {
  const bw = Math.ceil(w / 4), bh = Math.ceil(h / 4), o = new Uint32Array(bw * bh * 4), P = new Uint8Array(64), a = [0, 0, 0, 0], b = [0, 0, 0, 0];
  for (let y = 0, s = 0; y < bh; y++) for (let x = 0; x < bw; x++, s += 4) {
    let r0 = 255, g0 = 255, b0 = 255, a0 = 255, r1 = 0, g1 = 0, b1 = 0, a1 = 0;
    for (let i = 0, k = 0; i < 16; i++, k += 4) {
      const q = (Math.min(y * 4 + (i >> 2), h - 1) * w + Math.min(x * 4 + (i & 3), w - 1)) * 4, r = P[k] = d[q], g = P[k + 1] = d[q + 1], u = P[k + 2] = d[q + 2], v = P[k + 3] = d[q + 3];
      if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (u < b0) b0 = u; if (u > b1) b1 = u; if (v < a0) a0 = v; if (v > a1) a1 = v;
    }
    const op = a0 > 253; if (op) a0 = a1 = 255; a[0] = r0; a[1] = g0; a[2] = b0; a[3] = a0; b[0] = r1; b[1] = g1; b[2] = b1; b[3] = a1;
    // o canal que mais varia manda; o que anda ao contrário dele troca de ponta
    let m = 0; for (let c = 1; c < 4; c++) if (b[c] - a[c] > b[m] - a[m]) m = c; const meio = (a[m] + b[m]) / 2;
    for (let c = 0; c < 4; c++) if (c !== m && b[c] > a[c]) { const z = (a[c] + b[c]) / 2; let v = 0; for (let k = 0; k < 64; k += 4) v += (P[k + m] - meio) * (P[k + c] - z); if (v < 0) { const t = a[c]; a[c] = b[c]; b[c] = t; } }
    // com a primeira ponta mais clara que a segunda, o ASTC lê o bloco de outro jeito
    if (a[0] + a[1] + a[2] > b[0] + b[1] + b[2]) for (let c = 0; c < 4; c++) { const t = a[c]; a[c] = b[c]; b[c] = t; }
    const e0 = b[0] - a[0], e1 = b[1] - a[1], e2 = b[2] - a[2], e3 = b[3] - a[3], n = op ? 7 : 3, f = n / Math.max(1e-9, e0 * e0 + e1 * e1 + e2 * e2 + e3 * e3); let alto = 0, baixo = 0;
    for (let i = 0, k = 0; i < 16; i++, k += 4) {
      const t = Math.max(0, Math.min(n, ((P[k] - a[0]) * e0 + (P[k + 1] - a[1]) * e1 + (P[k + 2] - a[2]) * e2 + (op ? 0 : (P[k + 3] - a[3]) * e3)) * f)) + .5 | 0;
      if (!op) alto = alto << 2 | (t & 1) << 1 | t >> 1; else { const v = (t & 1) << 2 | t & 2 | t >> 2; if (i < 10) alto = alto << 3 | v; else baixo = baixo << 3 | v; }
    }
    o[s] = (op ? 83 | 8 << 13 : 66 | 12 << 13) | a[0] << 17 | b[0] << 25; o[s + 1] = b[0] >> 7 | a[1] << 1 | b[1] << 9 | a[2] << 17 | b[2] << 25;
    o[s + 2] = b[2] >> 7 | (op ? baixo << 16 : a[3] << 1 | b[3] << 9); o[s + 3] = op ? alto << 2 | baixo >> 16 : alto;
  }
  return new Uint8Array(o.buffer);
}

// Devolve comprime(textura, imagem, ehCor, soDoisCanais), ou nulo onde a placa não tem os formatos ou erra no teste; o motivo fica em semCompressao.
export let semCompressao = '';
export function compressorDe(gl) {
  const X = n => gl.getExtension(n), astc = X('WEBGL_compressed_texture_astc'), etc = X('WEBGL_compressed_texture_etc'), mesa = X('EXT_texture_compression_bptc') && X('EXT_texture_compression_rgtc'); if (!mesa && !astc) { semCompressao = 'a placa não tem ASTC'; return null; }
  const F = mesa ? { cor: 0x8E8D, reta: 0x8E8C, dois: 0x8DBD } : { cor: 0x93D0, reta: 0x93B0, dois: 0x9272 }, prog = {}; let relevoEmASTC = !mesa && !etc, naMao = false;
  const faz = corpo => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, COMUM + corpo]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader'); return { p, t: gl.getUniformLocation(p, 'uT') }; };
  const nada = gl.createVertexArray(), alvo = gl.createFramebuffer();
  // img: uma imagem, ou { width, height, feita } com uma textura que já está na placa, com os tamanhos menores; ela é apagada no fim.
  // Com camada, dest é uma pilha já reservada
  const comprime = (dest, img, cor, dois, camada = -1) => {
    if (relevoEmASTC) dois = false;
    const w = img.width, h = img.height; if (w % 4 || h % 4) return false; const n = Math.floor(Math.log2(Math.max(w, h))) + 1, fmt = dois ? F.dois : cor ? F.cor : F.reta, q = naMao ? null : prog[dois ? 'dois' : 'cor'] ||= faz(dois ? mesa ? BC5 : EAC : mesa ? BC7 : ASTC);
    const liga = [gl.DEPTH_TEST, gl.BLEND, gl.CULL_FACE, gl.SCISSOR_TEST].filter(x => gl.isEnabled(x)); liga.forEach(x => gl.disable(x)); gl.colorMask(true, true, true, true);
    gl.activeTexture(gl.TEXTURE0); const src = img.feita || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, src); if (!img.feita) { gl.texStorage2D(gl.TEXTURE_2D, n, cor ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    if (naMao) {
      if (camada < 0) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dest); gl.texStorage2D(gl.TEXTURE_2D, n, fmt, w, h); } else { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, dest); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, alvo); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
      for (let k = 0; k < n; k++) {
        const lw = Math.max(1, w >> k), lh = Math.max(1, h >> k), d = new Uint8Array(lw * lh * 4); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, src, k); gl.readPixels(0, 0, lw, lh, gl.RGBA, gl.UNSIGNED_BYTE, d);
        const c = blocosASTC(d, lw, lh); if (camada < 0) gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, 0, lw, lh, fmt, c); else gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, k, 0, 0, camada, lw, lh, 1, fmt, c);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(src); liga.forEach(x => gl.enable(x)); gl.activeTexture(gl.TEXTURE0); if (camada < 0) gl.bindTexture(gl.TEXTURE_2D, dest); return true;
    }
    const bw = w / 4, bh = h / 4, bl = gl.createTexture(), pb = gl.createBuffer(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bl); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, bw, bh); gl.bindFramebuffer(gl.FRAMEBUFFER, alvo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bl, 0);
    if (camada < 0) { gl.bindTexture(gl.TEXTURE_2D, dest); gl.texStorage2D(gl.TEXTURE_2D, n, fmt, w, h); } else gl.bindTexture(gl.TEXTURE_2D_ARRAY, dest); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, bw * bh * 16, gl.STREAM_COPY); gl.useProgram(q.p); gl.bindVertexArray(nada);
    for (let k = 0; k < n; k++) {
      const lw = Math.max(1, w >> k), lh = Math.max(1, h >> k), x = Math.ceil(lw / 4), y = Math.ceil(lh / 4); gl.viewport(0, 0, x, y); gl.uniform4i(q.t, lw, lh, k, +cor); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, x, y, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pb); if (camada < 0) gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, 0, lw, lh, fmt, x * y * 16, 0); else gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, k, 0, 0, camada, lw, lh, 1, fmt, x * y * 16, 0);
    }
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.deleteTexture(src); gl.deleteTexture(bl); gl.deleteBuffer(pb); liga.forEach(x => gl.enable(x)); gl.activeTexture(gl.TEXTURE0); if (camada < 0) gl.bindTexture(gl.TEXTURE_2D, dest); return true;
  };
  // reserva a pilha de fotos ligada agora, já no formato comprimido; as camadas entram uma a uma, por comprime
  comprime.reserva = (w, h, camadas, cor, dois) => { if (relevoEmASTC) dois = false; if (w % 4 || h % 4) return false; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, dois ? F.dois : cor ? F.cor : F.reta, w, h, camadas); return true; };
  // a placa passa por uma prova antes: uma rampa pequena vai e volta, e tem de sair quase igual
  const prova = (cor, dois) => {
    const N = 16, d = new Uint8ClampedArray(N * N * 4); for (let i = 0; i < N * N; i++) { const x = i % N, y = i / N | 0; d.set([40 + x * 11, 220 - y * 9, 60 + (x + y) * 4, dois || y < 8 ? 255 : 255 - x * 12], i * 4); }
    const t = gl.createTexture(); comprime(t, new ImageData(d, N, N), cor, dois); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const p = prova.p ||= (() => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'void main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision highp float;uniform sampler2D uF;uniform int uC;out vec4 o;void main(){o=texelFetch(uF,ivec2(gl_FragCoord.xy),0);if(uC>0)o.rgb=mix(o.rgb*12.92,1.055*pow(max(o.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,o.rgb));}']]) { const h = gl.createShader(k); gl.shaderSource(h, '#version 300 es\n' + s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); return p; })();
    const v = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, v); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, alvo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v, 0); gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, 'uC'), +cor); gl.bindVertexArray(nada); gl.viewport(0, 0, N, N); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const r = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, r); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.deleteTexture(t); gl.deleteTexture(v); let e = 0; for (let i = 0; i < r.length; i++) if (!dois || i % 4 < 2) e += Math.abs(r[i] - d[i]); return e / (N * N * (dois ? 2 : 4));
  };
  // O erro médio de uma prova, em 255 avos; o que a placa recusar vira texto
  const mede = (cor, dois) => { while (gl.getError()) if (gl.isContextLost()) return 'placa desligada'; try { const e = prova(cor, dois), x = gl.getError(); return x ? 'erro 0x' + x.toString(16) : e < 5 ? 0 : 'saiu errado, ' + e.toFixed(0); } catch (x) { while (gl.getError()) if (gl.isContextLost()) break; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); return String(x?.message || x).trim().slice(0, 120); } };
  const cores = () => mede(true, false) || mede(false, false), motivos = [];
  let r = cores(); if (r && !mesa) { motivos.push('ASTC: ' + r); naMao = relevoEmASTC = true; r = cores(); }
  if (r) { motivos.push(r); semCompressao = motivos.join(' · '); console.warn('sem compressão de textura', semCompressao); return null; }
  if (!relevoEmASTC && (r = mede(false, true))) { motivos.push('relevo: ' + r); if (mesa) { semCompressao = motivos.join(' · '); console.warn('sem compressão de textura', semCompressao); return null; } relevoEmASTC = true; }
  comprime.tipo = mesa ? 'BC' : 'ASTC' + (naMao ? ' pelo processador' : relevoEmASTC ? ' também no relevo' : ''); comprime.motivo = motivos.join(' · '); return comprime;
}
