//PISTA
---
// Moto e bicicleta não podem tombar a cada toque na tecla. Aqui se mede a inclinação da moto e do tronco de quem pilota, em graus.
window.tronco=()=>{const h=T.P.h,V=T.THREE.Vector3,a=new V(),b=new V();h.g.updateMatrixWorld(true);h.bone('hips').getWorldPosition(a);h.bone('head').getWorldPosition(b);const y=T.P.car.yaw;return Math.atan2((b.x-a.x)*Math.cos(y)-(b.z-a.z)*Math.sin(y),b.y-a.y)*57.3};
window.traco=(k,kmh,prog,dur)=>{const v=poe(k,0,-300,0,kmh/3.6),L=[];tecla('KeyW');anda(()=>0,.5);v.vz=kmh/3.6;v.vx=0;anda(t=>{tecla(...prog(t),...(v.speed<kmh/3.6?['KeyW']:[]));L.push([-v.m.body.rotation.z*57.3,tronco()])},dur);return L};
window.maior=(L,i)=>Math.max(...L.map(r=>Math.abs(r[i])));
const o=[],ruim=[];for(const [k,V] of [['cg160',[15,40,80]],['hornet',[15,40,110]],['bici',[10,25]]])for(const kmh of V){const lim=k==='bici'?22:kmh<20?26:38,a=traco(k,kmh,t=>t<.1?['KeyA']:[],1.4),b=traco(k,kmh,t=>t%.4<.12?['KeyA']:t%.4>.2&&t%.4<.32?['KeyD']:[],2.4),c=traco(k,kmh,()=>['KeyA'],2);
 const r=[maior(a,0),maior(b,0),maior(c,0),maior(c,1)];o.push(`${k} ${kmh} km/h: toque ${r1(r[0])}, toques alternados ${r1(r[1])}, segurando ${r1(r[2])}, tronco ${r1(r[3])}`);if(r[0]>6||r[1]>11||r[2]>lim||r[3]>lim+2)ruim.push(k+' '+kmh)}
return o.join('\n')+'\n'+(ruim.length?'RUIM: '+ruim.join(', '):'ok')
---
// direcional do celular e do controle: a curva cresce junto com o curso
const o=[];for(const m of [.25,.5,.75,1]){const v=poe('cg160',0,-300,0,40/3.6),f=v.vira;let s=0,n=0;v.vira=function(x,dt){return f.call(this,-m,dt)};anda(t=>{tecla(...(v.speed<40/3.6?['KeyW']:[]));if(t>1.5){s-=v.m.body.rotation.z*57.3;n++}return 0},2.5);delete v.vira;o.push(m+' → '+r1(s/n))}return 'inclinação pelo curso do direcional: '+o.join(', ')
---
// raio de curva com a direção toda
window.raio=(k,kmh)=>{const v=poe(k,0,-200,0,kmh/3.6);let w=0,s=0,n=0;anda(t=>{tecla('KeyA',...(v.speed<kmh/3.6?['KeyW']:[]));if(t>2.5){w+=Math.abs(v.yr);s+=v.speed;n++}},6);return `${k} ${kmh}: ${r1(s/w)} m, ${r2(s*w/n/n/9.8)} g`};
return [['cg160',10],['cg160',20],['cg160',40],['cg160',90],['hornet',120],['biz',40],['xre',40],['eletrica',25],['motorizada',30],['bici',25]].map(a=>raio(...a)).join('\n')
