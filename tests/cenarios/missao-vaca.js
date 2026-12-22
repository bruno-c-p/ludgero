return go1('vaca')
---
const v=T.G.cars.find(v=>v.fix==='heli');const r=enter(v);T.keys.Space=1;T.run(7);T.keys.Space=0;T.shot();return [r,v.y,v.air,v.dmg,T.G.obj]
---
const v=T.P.car,G=T.G,K=T.keys;let t=0;window.fly=(tx,tz,ty,max,done)=>{let t=0;while(t<max&&T.miss.cur&&!done()){for(const k in K)K[k]=0;const dx=tx()-v.x,dz=tz()-v.z,d=Math.hypot(dx,dz);const vx=v.vx,vz=v.vz;const wx=dx*.35-vx,wz=dz*.35-vz;let a=wr(Math.atan2(dx,dz)-v.yaw);if(d>12){if(a>.1)K.KeyA=1;if(a<-.1)K.KeyD=1}const f=wx*Math.sin(v.yaw)+wz*Math.cos(v.yaw);if(f>1)K.KeyW=1;if(f<-1)K.KeyS=1;const h=ty(d)-v.y;if(h>1+Math.max(0,v.vy)*0.6)K.Space=1;if(h<-1)K.ShiftLeft=1;T.run(.1);t+=.1}for(const k in K)K[k]=0;return t};const c=T.miss.cow;const r=fly(()=>c.x,()=>c.z,d=>d>14?Math.max(c.y,T.WW.H(v.x,v.z))+45:c.y+7,120,()=>c.held);T.run(1);T.shot();return [r,c.held,v.dmg,Math.hypot(v.x-c.x,v.z-c.z),v.y-c.y]
---
const v=T.P.car,c=T.miss.cow,X=T.miss.C.find(c=>c.id==='vaca');const g=()=>T.G.goal||[X.x,X.z];const r=fly(()=>g()[0],()=>g()[1],d=>d>14?Math.max(T.WW.H(v.x,v.z),T.WW.H(X.x,X.z))+45:T.WW.H(g()[0],g()[1])+8,160,()=>0);T.shot();return [r,T.miss.done.has('vaca'),document.getElementById('bigt').textContent,document.getElementById('bigs').textContent,v.dmg]
