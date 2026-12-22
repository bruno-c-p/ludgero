T.G.wt=1e9;T.sky.hour=9;const P=T.P;P.god=1;document.getElementById('hud').style.display='none';T.run(1);const v=T.G.cars.find(v=>v.fix==='fusca');v.keep=1;const s=Math.sin(v.yaw),c=Math.cos(v.yaw);window.w=[new T.Veh('sedan',v.x+s*7,v.z+c*7,v.yaw,0xaeb2b6),new T.Veh('kombi',v.x-s*7,v.z-c*7,v.yaw,0x6fa3ab)];w.push(v);P.x=v.x+c*8;P.z=v.z-s*8;T.run(.5);return 1
---
const v=w[2],a=v.yaw+.55;vw(v.x+Math.sin(a)*4.2,v.z+Math.cos(a)*4.2,1.4,v.x-Math.sin(v.yaw),v.z-Math.cos(v.yaw),.8,52);return 1/*shot()*/
---
enter(w[0]);const v=w[0];T.sky.hour=20.4;T.sky.update(.1,T.cam);T.keys.KeyW=1;T.run(1.2);T.keys.KeyW=0;T.keys.KeyS=1;T.run(.2);const a=v.yaw+2.6;vw(v.x+Math.sin(a)*4.6,v.z+Math.cos(a)*4.6,1.4,v.x,v.z,.75,50);T.keys.KeyS=0;return 1/*shot()*/
---
T.P.exit(1);T.sky.hour=9;T.sky.update(.1,T.cam);const v=new T.Veh('moto',T.P.x+3,T.P.z,.5);enter(v);T.keys.KeyW=1;T.run(2);T.keys.KeyW=0;const a=v.yaw+.9;vw(v.x+Math.sin(a)*2.4,v.z+Math.cos(a)*2.4,1.3,v.x,v.z,.8,48);T.keys.KeyS=1;T.run(2);T.keys.KeyS=0;T.P.exit();T.run(.5);return [T.P.car]/*shot()*/
---
const k=T.G.cars.find(v=>v.ai=='tr');const v=w[0],a=v.yaw+1.57;vw(v.x+Math.sin(a)*1.7,v.z+Math.cos(a)*1.7,1.25,v.x,v.z,.95,60);return 1/*shot()*/
---
const P=T.P;const v=T.G.cars.find(v=>v.fix==='heli');P.x=v.x+3;P.z=v.z;P.y=v.y;enter(v);T.keys.Space=1;T.run(6);T.keys.Space=0;const y=v.y;P.exit(1);T.run(1);P.god=1;P.hp=100;const b=T.G.cars.find(v=>v.fix==='barco');enter(b);T.keys.KeyW=1;T.run(3);T.keys.KeyW=0;P.exit(1);const w=T.WW.nearestRoad(120,-190),q=T.WW.along(w.r,w.t);P.x=q[0];P.z=q[1];P.y=T.WW.H(P.x,P.z)+.1;T.run(2);T.G.heat=70;T.G.wanted=3;T.G.busted=()=>{};T.run(20);const bus=new T.Veh('onibus',P.x+4,P.z,0);enter(bus);T.setCam(2);T.run(2);T.shot();const cp=T.cam.position.toArray();T.setCam(0);P.exit(1);T.run(1);return [y,b.speed,T.life.cops.length,cp,T.G.cars.length]
