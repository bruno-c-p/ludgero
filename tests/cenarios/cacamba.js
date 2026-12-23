// Gente na caçamba: pular a borda, andar lá dentro sem atravessar nada, ir junto na curva, na freada, no morro e no pulo, e cair rolando quando pula fora correndo.
//PISTA
---
limpa();const P=T.P,L=()=>{const e=P.em;return e?[r2(e.x),r2(e.y),r2(e.z)]:null};window.HL=()=>{if(P.car){const c=P.car;P.exit(1);c.remove()}P.caido=P.lev=0;P.hp=100;P.god=0;P.dead=0;const v=new T.Veh('hilux',CX,CZ,0);v.keep=1;v.settle();return v};window.LL=L;
window.olha=yaw=>{T.I.yaw=yaw};
// em pé atrás, dos dois lados e de frente para a cabine: pula e segura para a frente
const o={};for(const [k,x,z,y] of [['lado',-1.6,-1.7,Math.PI/2],['outro',1.6,-1.9,-Math.PI/2],['tras',0,-3.4,0]]){const v=HL();T.I.yaw=y;P.x=CX+x;P.z=CZ+z;P.y=v.y;P.vx=P.vz=P.vy=0;tecla('KeyW');T.run(.35);const sem=L();tecla('KeyW','Space');T.run(.1);tecla('KeyW');T.run(.75);tecla();T.run(.5);o[k]={semPular:sem,dentro:L(),y:r2(P.y-v.y)};v.remove()}
return JSON.stringify(o)
---
// anda para os quatro cantos: nunca sai do vão
const v=HL(),P=T.P;P.x=v.x;P.z=v.z-1.6;P.y=v.y+.9;P.vx=P.vz=P.vy=0;tecla();T.run(.3);window.V=v;const m=[9,-9,9,-9];let fora=0;for(let i=0;i<40;i++){T.I.yaw=i*2.4;tecla('KeyW',...(i%3?[]:['ShiftLeft']));anda(()=>{const q=LL();if(!q||q[1]<.80){fora++;return}m[0]=Math.min(m[0],q[0]);m[1]=Math.max(m[1],q[0]);m[2]=Math.min(m[2],q[2]);m[3]=Math.max(m[3],q[2])},.4)}tecla();T.run(.4);return JSON.stringify({vao:m.map(r2),fora,fim:LL()})
---
// a picape anda sozinha: arranca, faz curva e freia. O lugar na caçamba não muda, e a câmera gira junto
const v=V,P=T.P;P.x=v.x+.1;P.z=v.z-1.5;P.y=v.y+.9;P.vx=P.vz=P.vy=0;tecla();T.run(.5);const a=LL();v.ai='fn';let f=1,st=0;v.fn=v=>{v.th=f>0?f:0;v.hb=f<0?1:0;v.steer=st};const y0=P.yaw-v.yaw,c0=T.I.yaw-v.yaw;let d=0,vm=0;const mede=()=>{const q=LL();if(!q){d=99;return}d=Math.max(d,Math.hypot(q[0]-a[0],q[2]-a[2]));vm=Math.max(vm,v.speed*3.6)};
anda(mede,6);st=.12;anda(mede,3);const giro=r2(v.yaw);f=-1;st=0;anda(mede,5);const o={escorrega:r2(d),vmax:r1(vm),giro,rosto:r2(P.yaw-v.yaw-y0),camera:r2(T.I.yaw-v.yaw-c0),hp:P.hp,inclina:[r2(P.h.peso.lx),r2(P.h.peso.lz)]};
// pulo no meio do caminho: cai no mesmo lugar
f=1;T.run(4);const b=LL();tecla('Space');T.run(.1);tecla();let alto=0;anda(()=>{alto=Math.max(alto,LL()?.[1]||0)},1.2);const c=LL();o.pulo={kmh:r1(v.speed*3.6),alto:r2(alto),desvio:c&&r2(Math.hypot(b[0]-c[0],b[2]-c[2]))};
// sai pela traseira a mais de 40 por hora
T.I.yaw=v.yaw+Math.PI;tecla('KeyW');T.run(1);tecla('KeyW','Space');T.run(.1);tecla('KeyW');const vv=v.speed;let caiu=0,vmaxP=0;anda(()=>{if(P.caido>0)caiu=1;if(!P.em)vmaxP=Math.max(vmaxP,Math.hypot(P.vx,P.vz))},1.6);tecla();o.fora={kmh:r1(vv*3.6),caiu,vel:r1(vmaxP*3.6),hp:r1(P.hp),em:LL()};v.ai=null;v.remove();return JSON.stringify(o)
---
// morro de 32%: o pé acompanha o assoalho inclinado e ninguém escorrega
alt(CX+100,CX+300,CZ-400,CZ+400,(x,z)=>60+Math.max(0,Math.min(200,z-CZ+100))*.32);const v=HL(),P=T.P;v.x=CX+200;v.z=CZ-20;v.y=T.WW.ground(v.x,v.z,300);v.settle();T.run(.1);P.x=v.x-.2;P.z=v.z-1.8;P.y=v.y+.4;P.vx=P.vz=P.vy=0;P.hp=100;tecla();T.run(.6);const a=LL();v.ai='fn';v.fn=v=>{v.th=1;v.steer=0;v.hb=0};let d=0,s=0;anda(()=>{const q=LL();d=Math.max(d,q?Math.hypot(q[0]-a[0],q[2]-a[2]):99);s=Math.max(s,v.pitch)},4);const o={lugar:a,arfagem:r1(s*57.3),escorrega:r2(d),kmh:r1(v.speed*3.6),hp:P.hp};v.ai=null;v.remove();alt(CX+100,CX+300,CZ-400,CZ+400,()=>60);return JSON.stringify(o)
---
// teto de carro comum também leva
const v=new T.Veh('gol',CX,CZ,.4),P=T.P;v.keep=1;P.hp=100;P.x=v.x;P.z=v.z;P.y=v.y+v.m.h+.1;P.vx=P.vz=P.vy=0;tecla();T.run(.4);const a=LL();v.ai='fn';v.fn=v=>{v.th=.6;v.steer=.1};T.run(3);const b=LL();const o={a,b,kmh:r1(v.speed*3.6)};v.ai=null;v.remove();T.run(1);o.solto=LL();o.chao=r2(P.y-T.WW.ground(P.x,P.z));return JSON.stringify(o)
