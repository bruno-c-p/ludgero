// Drone: na mão, no ar, na lente e de volta; depois voo ao acaso, que não pode atravessar malha (cruz tem que dar 0). tests/foto.sh tests/cenarios/drone.js saida.jpg
T.G.wt=1e9;T.P.god=1;T.sky.hour=16;T.sky.rainT=0;const P=T.P;T.drone.aperta();T.run(.4);T.I.yaw=P.yaw+2.5;T.I.pitch=-.1;T.shot();return [T.drone.est,T.drone.k,P.x,P.z]
---
T.run(.75);T.shot();return [T.drone.est,T.drone.y-T.P.y]
---
T.run(1.6);T.I.yaw=T.P.yaw+2.7;T.setCam(0);const D=T.drone;T.shot();vw(T.P.x+Math.sin(T.P.yaw+.5)*1.9,T.P.z+Math.cos(T.P.yaw+.5)*1.9,1.6,T.P.x,T.P.z,1.25,50);return [D.est,D.x-T.P.x,D.y-T.P.y,D.z-T.P.z,'shot()']
---
const D=T.drone;T.run(1.6);T.I.yaw=2.4;T.I.pitch=-.25;T.keys.KeyW=T.keys.Space=1;T.run(3.5);T.shot();T.keys.KeyW=T.keys.Space=0;return [D.est,D.y-T.WW.H(D.x,D.z),D.longe()]
---
T.drone.lente=1;T.I.pitch=-.5;T.run(1.5);T.shot();T.drone.lente=0;return 1
---
T.G.wt=1e9;T.P.god=1;const D=T.drone,P=T.P;let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;let cruz=0,n=0,bat=0,pare=0,ms=0,baixo=0;const on=[];
return import('./js/corpo.js').then(C=>{const t0=performance.now();for(let k=0;k<90;k++){T.I.yaw=R()*6.28;T.keys.KeyW=1;T.keys.ShiftLeft=R()<.5?1:0;const a=D.y-T.WW.H(D.x,D.z);T.keys.KeyQ=a>9?1:0;T.keys.Space=a<2?1:0;for(let i=0;i<24;i++){const x=D.x,y=D.y,z=D.z;T.run(1/30,1/30);n++;if(D.est!==2){D.est=2}const L=Math.hypot(D.x-x,D.y-y,D.z-z);if(L>.02&&C.vista(x,y,z,D.x,D.y,D.z)<1&&T.WW.H(D.x,D.z)+.2<D.y){cruz++;on.push([x,y,z].map(v=>+v.toFixed(1)))}if(D.y<T.WW.H(D.x,D.z)+.2)baixo++;if(D.tb===D.t)bat++}}ms=(performance.now()-t0)/n;T.keys.KeyW=T.keys.KeyQ=T.keys.Space=0;return JSON.stringify({n,cruz,bat,baixo,longe:D.longe()|0,ms:+ms.toFixed(1),on:on.slice(0,8)})})
---
const D=T.drone;D.volta();let n=0;while(D.est===3&&n++<60)T.run(.5);T.I.yaw=T.P.yaw+2.6;T.shot();const e=D.est;T.run(2);return ['na mão',e,'guardado',D.est,D.k]
