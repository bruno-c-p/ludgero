return go1('rio')
---
const v=T.G.cars.find(v=>v.fix==='barco');enter(v);T.run(.3);const G=T.G,K=T.keys;let t=0;const f=m=>{while(t<m&&T.miss.cur){for(const k in K)K[k]=0;if(G.goal){const a=wr(Math.atan2(G.goal[0]-v.x,G.goal[1]-v.z)-v.yaw);if(a>.06)K.KeyA=1;if(a<-.06)K.KeyD=1;if(Math.abs(a)<1.2||v.speed<4)K.KeyW=1}T.run(.1);t+=.1}};f(8);T.shot();window.F=f;return v.speed
---
F(250);for(const k in T.keys)T.keys[k]=0;return [T.G.timer,T.miss.done.has('rio'),document.getElementById('bigs').textContent]
---
const P=T.P;if(P.car)P.exit(1);P.x=60;P.z=-70;P.y=T.WW.H(60,-70)+1;T.sky.hour=15;T.sky.rainT=1;T.run(8);P.wpn=1;T.I.aim=1;T.run(.5);T.I.lmb=1;T.run(.4);T.I.lmb=0;T.shot();T.I.aim=0;return [P.ammo,T.G.wanted,T.G.heat]
