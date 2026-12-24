// Pontos inválidos na cor (NaN, infinito): com ?nan eles saem em rosa em vez de sumirem.  EXTRA="&nan" SO="1 2 3"
T.junta=6;T.P.god=1;T.G.wt=1e9;document.getElementById('hud').style.display='none';window.hora=(h,c=0)=>{T.sky.hour=h;T.sky.rain=T.sky.rainT=c;T.U.uWet.value=c;T.sky.lastE=1e9;T.sky.update(.001,T.cam)};window.vai=(x,z)=>{const P=T.P;if(P.car)P.exit(1);P.x=x;P.z=z;P.y=T.WW.H(x,z)+.2;T.run(.5)};
hora(18.2);vai(60,-15);const v=T.G.cars.find(v=>v.fix==='fusca'),s=Math.sin(v.yaw),c=Math.cos(v.yaw);window.w=new T.Veh('p307',v.x+s*6.5,v.z+c*6.5,v.yaw,0xaeb2b6);w.keep=1;vai(v.x+c*6,v.z-s*6);T.run(1);return import('/js/frota/index.js').then(F=>F.pedePerto('p307',1)).then(()=>new Promise(r=>setTimeout(()=>r('carros'),800)))
---
const a=w.yaw+1.25;vw(w.x+Math.sin(a)*5,w.z+Math.cos(a)*5,1.6,w.x,w.z,.75,45);return 1/*shot()*/
---
const a=w.yaw-1.25;vw(w.x+Math.sin(a)*5,w.z+Math.cos(a)*5,1.6,w.x,w.z,.75,45);return 1/*shot()*/
