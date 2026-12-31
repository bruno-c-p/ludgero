const TRIALS = {
  perto: [['{vec2 t=vec2(textureSize(uOrm,0)),g=u*t-.5', 'if(z<11000.){vec2 t=vec2(textureSize(uOrm,0)),g=u*t-.5'], ['int n=int(uT.y+.5);', 'int n=z<100.?int(uT.y+.5):0;']],
  parada: [['vec4 hist(vec2 u){vec2 p=u*C_,b=floor(p-.5)+.5,f=p-b,', 'vec4 hist(vec2 u){vec2 p=u*C_,b=floor(p-.5)+.5,f=p-b,pa=abs(p-gl_FragCoord.xy);if(max(pa.x,pa.y)<.01)return texelFetch(uOrm,ivec2(gl_FragCoord.xy),0);vec2 ']],
  seis: [['for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 e=', 'ivec2 la=ivec2(q.x<b.x?-1:1,q.y<b.y?-1:1);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){if(i*j!=0&&(i!=la.x||j!=la.y))continue;vec2 e=']],
  contato: [['i<10;i++){float k=(float(i)+j)/10.,s=.012', 'i<6;i++){float k=(float(i)+j)/6.,s=.012']],
  rastro: [['if(L<.6){', 'if(L<1.5){']],
  'custo-compoe': [['void main(){vec2 u=vU;vec4 c4=', 'void main(){o=vec4(texelFetch(uCor,ivec2(gl_FragCoord.xy),0).rgb,1.);oV=vec4(0.,0.,10.,0.);return;vec2 u=vU;vec4 c4=']],
  'custo-soma': [['void main(){vec2 L=uL.xy,q=', 'void main(){o=vec4(texture(uCor,vU).rgb,.1);return;vec2 L=uL.xy,q=']],
  'custo-borra': [['void main(){vec3 c=texture(uCor,vU).rgb;vec2 C=', 'void main(){o=vec4(texture(uCor,vU).rgb,1.);return;vec3 c=texture(uCor,vU).rgb;vec2 C=']],
  'custo-fecho': [['void main(){vec3 c=texture(uCor,vU).rgb;float Y=', 'void main(){o=vec4(texture(uCor,vU).rgb,1.);return;vec3 c=texture(uCor,vU).rgb;float Y=']],
};
export function shaderTrials(names) {
  const T = names.flatMap(n => { if (!TRIALS[n]) throw Error('unknown shader trial: ' + n); return TRIALS[n].map(([a, b]) => ({ n, a, b, v: 0 })); });
  return { replace(f) { for (const t of T) if (f.includes(t.a)) { f = f.replace(t.a, () => t.b); t.v++; } return f; }, unmatched: () => T.filter(t => !t.v).map(t => t.n) };
}
