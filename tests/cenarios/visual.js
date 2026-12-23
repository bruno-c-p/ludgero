// Os mesmos doze lugares, para comparar o visual antes e depois. SO="3 5" escolhe quais; EXTRA="&junta" muda o endereço.  tests/foto.sh tests/cenarios/visual.js saida.jpg 1280 720
T.junta=8;T.P.god=1;T.G.wt=1e9;const hud=document.getElementById('hud');window.hud=v=>hud.style.display=v?'':'none';hud.style.display='none';window.hora=(h,c=0)=>{T.sky.hour=h;T.sky.rain=T.sky.rainT=c;T.U.uWet.value=c;T.sky.lastE=1e9;T.sky.update(.001,T.cam)};window.vai=(x,z,y=0)=>{const P=T.P;if(P.car)P.exit(1);P.x=x;P.z=z;P.y=T.WW.H(x,z)+.2;T.I.yaw=y;T.run(.5)};
// câmera em cima da rua mais perto de (x,z), a l metros do eixo, olhando ao longo dela (s = 1 ou -1)
window.rua=(x,z,s,l=1.2,h=1.65,f=60,alvo=1.9)=>{const w=T.WW.nearestRoad(x,z),q=T.WW.along(w.r,w.t),X=q[0]-q[3]*l,Z=q[1]+q[2]*l;vai(X-q[2]*s*4,Z-q[3]*s*4);T.run(1);vw(X,Z,h,X+q[2]*s*40,Z+q[3]*s*40,alvo,f);return [w.r.n||w.r.name,X|0,Z|0]};return 1
---
// 1 praça e Matriz no fim da tarde
hora(18.3);vai(60,-15);T.run(1);vw(52,-46,1.75,10,-2,6.5,62);return 1/*shot()*/
---
// 2 avenida com sol alto
hora(10.5);return rua(60,-85,1)/*shot()*/
---
// 3 rua do comércio de dia
hora(15);return rua(-42,-140,1,3)/*shot()*/
---
// 4 rua de bairro (Henrique Hobold) de dia
hora(16.5);vai(-60,188,-2.313);T.run(1);vw(-72.8,176.6,1.7,-66.9+Math.sin(-2.313)*48,182+Math.cos(-2.313)*48,1.8,62);return 1/*shot()*/
---
// 5 a mesma rua à noite
hora(21.5);vw(-72.8,176.6,1.7,-66.9+Math.sin(-2.313)*48,182+Math.cos(-2.313)*48,1.8,62);return 1/*shot()*/
---
// 6 praça à noite com chuva
hora(21.5,1);return rua(60,-85,-1,3)/*shot()*/
---
// 7 avenida com chuva de dia
hora(14,1);return rua(60,-85,1)/*shot()*/
---
// 8 carros de perto, fim de tarde
hora(17.8);vai(60,-15);const v=T.G.cars.find(v=>v.fix==='fusca');v.keep=1;window.fu=v;const s=Math.sin(v.yaw),c=Math.cos(v.yaw);window.w8=new T.Veh('onix',v.x+s*6.5,v.z+c*6.5,v.yaw,0xaeb2b6);w8.keep=1;vai(v.x+c*6,v.z-s*6);T.run(1);return Promise.all(['fusca','onix'].map(k=>import('/js/frota/index.js').then(F=>F.pedePerto(k,1)))).then(()=>new Promise(r=>setTimeout(()=>r('carros'),800)))
---
const v=fu,a=v.yaw+.62;vw(v.x+Math.sin(a)*4.3,v.z+Math.cos(a)*4.3,1.35,v.x-Math.sin(v.yaw)*.4,v.z-Math.cos(v.yaw)*.4,.75,50);return 1/*shot()*/
---
// 9 gente de perto
hora(16.8);vai(40,-30);T.run(6);const P=T.P,p=T.G.peds.filter(p=>p.h&&p.h.g&&p.h.g.visible&&!p.car).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];const m=p.h.g.rotation.y,x=p.x,z=p.z;vw(x+Math.sin(m+.5)*1.9,z+Math.cos(m+.5)*1.9,1.6,x,z,1.25,46);return [x,z]/*shot()*/
---
// 10 mato e rio
hora(17.6);vai(-60,188);T.run(1);{const H=T.WW.H,c=T.cam;let b=null;for(let r=5;r<90&&!b;r+=2)for(let k=0;k<32;k++){const a=k*.196,x=-60+Math.sin(a)*r,z=188+Math.cos(a)*r;if(T.WW.surf(x,z)===6){b=[x,z,a];break}}const [x,z,a]=b,X=x+Math.sin(a)*7,Z=z+Math.cos(a)*7,y=T.WW.riverY(X,Z);vw(X,Z,y-H(X,Z)+1.9,X+Math.sin(a+1.2)*60,Z+Math.cos(a+1.2)*60,y-H(X+Math.sin(a+1.2)*60,Z+Math.cos(a+1.2)*60)+3,64);return [b,y]}/*shot()*/
---
// 11 a cidade do alto
hora(18);vai(60,-60);vw(260,120,75,-60,-120,0,55);return 1/*shot()*/
---
// 12 jogando: a pé, com a tela do jogo
hora(17.5);{const w=T.WW.nearestRoad(41,30),q=T.WW.along(w.r,w.t);vai(q[0],q[1],Math.atan2(q[2],q[3]))};hud(1);T.keys.KeyW=1;T.run(1.2);T.keys.KeyW=0;T.run(.6);T.shot();return 1
---
// 13 dentro do carro
hora(16);hud(0);const v=fu;enter(v);T.setCam(3);T.run(1.5);T.keys.KeyW=1;T.run(1.2);T.keys.KeyW=0;T.shot();T.shot();return 1
---
// 14 dirigindo rápido na avenida: borrão de movimento
hora(17);T.setCam(0);{const P=T.P,v=P.car||fu;if(!P.car)enter(v);const w=T.WW.nearestRoad(60,-85),q=T.WW.along(w.r,w.t);v.x=q[0]+q[3]*2.2;v.z=q[1]-q[2]*2.2;v.yaw=Math.atan2(q[2],q[3]);T.run(.6);T.keys.KeyW=1;T.run(.3);T.junta=1;T.post.ob=.55;for(let i=0;i<9;i++){v.vx=Math.sin(v.yaw)*19;v.vz=Math.cos(v.yaw)*19;T.run(1/60,1/60);T.shot()}T.keys.KeyW=0;T.junta=8;T.post.ob=null}return 1/*shot()*/
