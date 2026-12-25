// Frestas na malha de perto das ruas de terra, no mapa inteiro, sem olhar imagem: emenda entre quadrados com um lado mais alto que o outro, e contorno que fica no ar em vez de mergulhar no gramado.
// python3 tests/play.py /tmp/f tests/cenarios/frestas.js 320 200
return (async()=>{const Q=T.pista,W=T.WW,todos=[...Q.lista.values()],C=todos.filter(c=>c.l.some(l=>l.k==='ter')),viz=new Set(C),E=new Map(),K=(x,z)=>Math.round(x*50)+','+Math.round(z*50);
 for(const c of todos)if(C.some(d=>Math.abs(c.x-d.x)<65&&Math.abs(c.z-d.z)<65))viz.add(c);
 const lido=new Set();let nq=0;
 for(const c of viz){if(lido.has(c))continue;Q.vePista({x:1e8,y:0,z:1e8},true);Q.vePista({x:c.x,y:W.H(c.x,c.z)+2,z:c.z},true);
  for(const d of viz){if(!d.m||lido.has(d))continue;lido.add(d);nq++;d.l.forEach((l,n)=>{const g=d.m[n].geometry,p=g.attributes.position.array,I=g.index.array,B=new Map(),N=p.length/3;for(let t=0;t<I.length;t+=3)for(let j=0;j<3;j++){const a=I[t+j],b=I[t+(j+1)%3],k=Math.min(a,b)*N+Math.max(a,b);B.has(k)?B.set(k,null):B.set(k,[a,b,I[t+(j+2)%3]])}
   for(const e of B.values())if(e){const v=e.map(i=>[p[i*3],p[i*3+1],p[i*3+2]]),k=[K(v[0][0],v[0][2]),K(v[1][0],v[1][2])].sort().join('|');(E.get(k)||E.set(k,[]).get(k)).push([l.k,...v])}})}
  if(nq%40===0)await new Promise(r=>setTimeout(r,0))}
 let emenda=0,degrau=[],solto=0,ar=[];
 for(const L of E.values()){if(!L.some(e=>e[0]==='ter'))continue;if(L.length>1){emenda++;const y=(e,x,z)=>Math.hypot(e[1][0]-x,e[1][2]-z)<.03?e[1][1]:e[2][1],[a,b]=L,m=Math.max(...[1,2].map(i=>Math.abs(a[i][1]-y(b,a[i][0],a[i][2]))));if(m>.04)degrau.push([a[1][0]|0,a[1][2]|0,+m.toFixed(2),a[0]+b[0]]);continue}
  const [,a,b,c]=L[0],x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;let X=b[2]-a[2],Z=a[0]-b[0];const l=Math.hypot(X,Z)||1,s=X*(c[0]-x)+Z*(c[2]-z)>0?-1/l:1/l;X*=s;Z*=s;if([.5,1].some(d=>W.surf(x+X*d,z+Z*d)))continue;solto++;const alt=Math.max(a[1]-W.H(a[0],a[2]),b[1]-W.H(b[0],b[2]));if(alt>-.10)ar.push([a[0]|0,a[2]|0,+alt.toFixed(2)])}
 return `${nq} quadrados; ${emenda} emendas, ${degrau.length} com degrau ${JSON.stringify(degrau.slice(0,12))}; ${solto} beiras no gramado, ${ar.length} no ar ${JSON.stringify(ar.slice(0,12))}`})()
