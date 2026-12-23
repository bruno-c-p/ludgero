// Pista de provas: um campo plano de asfalto longe da cidade, com muro, rampa e carros parados. Só mede, não fotografa.
T.G.wt=1e9;T.sky.rainT=0;T.life.maxT=T.life.maxP=T.life.maxK=0;T.P.god=1;T.G.noCrime=1;T.G.busted=()=>{};
const W=T.W,N=W.N;window.CX=2600;window.CZ=2600;window.piso=(x0,x1,z0,z1,s)=>{for(let z=z0;z<z1;z++)W.surfA.fill(s,(z-W.Z0)*8192+x0-W.X0,(z-W.Z0)*8192+x1-W.X0)};
window.alt=(x0,x1,z0,z1,f)=>{for(let j=Math.ceil((z0-W.Z0)/4);j<=(z1-W.Z0)/4;j++)for(let i=Math.ceil((x0-W.X0)/4);i<=(x1-W.X0)/4;i++)W.H[j*N+i]=f(W.X0+i*4,W.Z0+j*4)};
for(const s of [...W.solids])if(Math.hypot(s.x-CX,s.z-CZ)<1100)s.off=1;W.roads.length&&0;
piso(CX-700,CX+700,CZ-700,CZ+700,1);alt(CX-700,CX+700,CZ-700,CZ+700,()=>60);window.r1=v=>Math.round(v*10)/10;window.r2=v=>Math.round(v*100)/100;window.DT=1/60;
window.poe=(k,x=0,z=0,yaw=0,vf=0)=>{T.P.hp=1e6;T.P.dead=0;for(const k in keys)T.keys[k]=0;if(T.P.car){const c=T.P.car;T.P.exit(1);c.remove()}T.P.caido=0;const v=new T.Veh(k,CX+x,CZ+z,yaw,0xaa3322);v.keep=1;T.P.x=v.x+1.5;T.P.z=v.z;T.P.y=v.y;T.P.enter=null;T.P.car=v;v.drv=T.P;T.P.vx=T.P.vz=0;v.vx=Math.sin(yaw)*vf;v.vz=Math.cos(yaw)*vf;return v};
window.keys=T.keys;window.tecla=(...k)=>{for(const q in T.keys)T.keys[q]=0;for(const q of k)T.keys[q]=1};
window.anda=(f,max)=>{let t=0;while(t<max){T.run(DT,DT);t+=DT;if(f(t))break}return t};
window.limpa=()=>{for(const c of [...T.G.cars])if(Math.hypot(c.x-CX,c.z-CZ)<900&&c!==T.P.car)c.remove()};
window.quina=(v,s)=>{let m=0;const a=Math.sin(v.yaw),b=Math.cos(v.yaw);for(const p of [-1,1])for(const q of [-1,0,1]){const l=p*v.hx,f=q*v.hz,x=v.x+a*f+b*l-s.x,z=v.z+b*f-a*l-s.z,U=Math.abs(x*s.c+z*s.s),V=Math.abs(-x*s.s+z*s.c);m=Math.max(m,Math.min(s.hx-U,s.hz-V))}return m};
return [T.WW.H(CX,CZ),T.WW.surf(CX,CZ)]
---
window.arranca=(k)=>{const v=poe(k,0,-600);tecla('KeyW');const o={k};let a=0;anda(t=>{const s=v.speed*3.6;if(!o.t60&&s>=60)o.t60=r1(t);if(!o.t100&&s>=100)o.t100=r1(t);a=Math.max(a,s);return v.z>CZ+640},45);o.vmax=r1(a);return o};
return JSON.stringify([arranca('fusca'),arranca('gol'),arranca('opala'),arranca('hilux'),arranca('p307'),arranca('sandero'),arranca('onix'),arranca('pm'),arranca('moto')])
---
window.freia=(k,tec,s=1,wet=0,v0=60/3.6)=>{piso(CX-700,CX+700,CZ-700,CZ+700,s);const v=poe(k,0,-300,0,v0);T.sky.rainT=wet;if(!wet)T.U.uWet.value=0;tecla();anda(()=>{if(wet)T.U.uWet.value=1;},.2);v.vx=0;v.vz=v0;const z0=v.z;tecla(tec);const t=anda(()=>{if(wet)T.U.uWet.value=1;return v.speed<.4},12);T.sky.rainT=0;T.U.uWet.value=0;piso(CX-700,CX+700,CZ-700,CZ+700,1);return r1(v.z-z0)+'m/'+r1(t)+'s'};
return JSON.stringify({asfalto:freia('fusca','KeyS'),mao:freia('fusca','Space'),lajota:freia('fusca','KeyS',2),terra:freia('fusca','KeyS',3),chuva:freia('fusca','KeyS',1,1),moto:freia('moto','KeyS')})
---
window.curva=(k,kmh)=>{const v=poe(k,0,-200,0,kmh/3.6);let yr=0,sp=0,n=0,der=0,incl=0;const t=anda(t=>{tecla('KeyA',...(v.speed<kmh/3.6?['KeyW']:[]));if(t>2.5){yr+=v.yr;sp+=v.speed;n++;der=Math.max(der,Math.abs(Math.atan2(v.vl,v.vf)));incl=Math.max(incl,Math.abs(v.m.body.rotation.z))}},6);yr/=n;sp/=n;return {k,kmh,real:r1(sp*3.6),raio:r1(sp/Math.abs(yr)),g:r2(sp*Math.abs(yr)/9.8),deriva:r1(der*57.3),incl:r1(incl*57.3)}};
return [20,40,60,80].map(k=>JSON.stringify(curva('fusca',k))).join('\n')+'\n'+[40,60].map(k=>JSON.stringify(curva('moto',k))).join('\n')
---
window.puxa=(kmh,gas)=>{const v=poe('fusca',0,-200,0,kmh/3.6);let der=0,y0=v.yaw;tecla('KeyA','Space');anda(t=>{der=Math.max(der,Math.abs(Math.atan2(v.vl,v.vf)))},.8);const y1=v.yaw;tecla(gas?'KeyW':'x','KeyA');anda(()=>{der=Math.max(der,Math.abs(Math.atan2(v.vl,v.vf)))},1.2);const y2=v.yaw;tecla('KeyW');const t=anda(()=>Math.abs(Math.atan2(v.vl,v.vf))<.05&&Math.abs(v.yr)<.15,5);return {kmh,giro08:r1((y1-y0)*57.3),giro2:r1((y2-y0)*57.3),deriva:r1(der*57.3),sobra:r1(v.speed*3.6),recupera:r1(t)}};
return [40,60,80].map(k=>JSON.stringify(puxa(k,1))).join('\n')
---
window.muro=T.WW.addSolid({x:CX,z:CZ+100,c:1,s:0,hx:30,hz:.15,base:50,top:63});window.bateMuro=(k,kmh,ang)=>{const a=ang/57.3,d=kmh/3.6*1.2+4,v=poe(k,-Math.sin(a)*d,100-Math.cos(a)*d,a,kmh/3.6);let pen=0,vmin=1e9,vr=0,cai=0;tecla();const S0=[v.vx,v.vz];anda(t=>{pen=Math.max(pen,quina(v,muro));if(v.vz<vr)vr=v.vz},3);return {k,kmh,ang,penetrou:r2(pen),volta:r1(-vr*3.6),sobra:r1(v.speed*3.6),passou:v.z>muro.z,dano:r2(v.dmg),yaw:r1((v.yaw-a)*57.3),caiu:T.P.caido>0||T.P.car!==v}};
return [['fusca',30,0],['fusca',60,0],['fusca',110,0],['fusca',50,60],['fusca',50,30],['moto',50,0]].map(a=>JSON.stringify(bateMuro(...a))).join('\n')
---
muro.off=1;window.bateCarro=(kmh,lado,off=0)=>{limpa();const v=poe('fusca',0,-20,0,kmh/3.6),o=new T.Veh('fusca',CX+off,CZ,lado?Math.PI/2:0,0x222222);o.keep=1;o.sleep=1;const x0=o.x,z0=o.z;tecla();let vo=0,pen=0,vb=null;const y0=o.yaw;anda(()=>{vo=Math.max(vo,o.speed);if(o.speed>.5&&vb===null)vb=v.speed},4);return {kmh,lado,off,velOutro:r1(vo*3.6),minha:r1((vb||0)*3.6),empurrou:r1(Math.hypot(o.x-x0,o.z-z0)),girou:r1((o.yaw-y0)*57.3),dano:[r2(v.dmg),r2(o.dmg)]}};
return [[40,0],[40,1],[40,1,1.4],[80,1]].map(a=>JSON.stringify(bateCarro(...a))).join('\n')
---
limpa();alt(CX+100,CX+300,CZ-400,CZ+400,(x,z)=>60+Math.max(0,Math.min(200,z-CZ+100))*.15);const o={};{const v=poe('fusca',200,-10,0,0);tecla('x');anda(()=>0,4);o.solto=r2(v.z-CZ+10);}{const v=poe('fusca',200,-10,0,0);tecla('KeyW');anda(()=>0,5);o.sobe5s=r1(v.speed*3.6)}{const v=poe('fusca',200,-10,Math.PI/2,0);tecla('x');anda(()=>0,4);o.deLado=r2(v.z-CZ+10)}{const v=poe('fusca',200,-150,0,70/3.6);tecla('KeyW');let ar=0,q=0;anda(()=>{ar=Math.max(ar,v.y-T.WW.ground(v.x,v.z))},8);o.voo=r2(ar)}
{const c=poe('fusca',-200,0,0,0);T.P.exit(1);const z=c.z;c.x=CX+200;c.z=CZ+20;c.settle();c.vx=c.vz=0;const z1=c.z;anda(()=>0,5);o.estacionado=r2(c.z-z1);c.remove()}return JSON.stringify(o)
---
piso(CX-60,CX+60,CZ-10,CZ+400,4);window.guia=(k,kmh)=>{const v=poe(k,0,-30,0,kmh/3.6);tecla('KeyW');let j=0,ar=0,p=0,y=v.y,vy=0,ac=0,bh=0;anda(()=>{const q=(v.y+(v.bh||0)-y)/DT;ac=Math.max(ac,Math.abs(q-vy)/DT);vy=q;y=v.y+(v.bh||0);ar=Math.max(ar,v.air);p=Math.max(p,Math.abs(v.pitch)+Math.abs(v.bp));bh=Math.max(bh,Math.abs(v.bh||0))},3);return {k,kmh,arfagem:r1(p*57.3),salto:r2(ar),acel:r1(ac),mola:r2(bh)}};const g=[guia('fusca',30),guia('fusca',60),guia('moto',40)];piso(CX-60,CX+60,CZ-10,CZ+400,1);return JSON.stringify(g)
---
limpa();const L=[];for(let i=0;i<30;i++){const v=new T.Veh('fusca',CX-150+i*10,CZ+300,0);v.keep=1;v.ai='fn';v.fn=v=>{v.th=.6;v.steer=.1};L.push(v)}const v=poe('fusca',0,280,0,0);T.run(.2);const t=performance.now();for(let i=0;i<300;i++){for(const v of L)v.step(1/60)}return 'ms por carro por passo: '+((performance.now()-t)/300/30).toFixed(4)
