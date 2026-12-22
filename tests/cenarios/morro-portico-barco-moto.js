const P=T.P,m=T.LM.cruz;P.x=m.x-7;P.z=m.z+12;P.y=T.WW.H(P.x,P.z)+1;T.I.yaw=Math.atan2(-m.x,-m.z)-.1;T.I.pitch=-.05;T.run(1.5);T.shot();return [T.post.stats]
---
const P=T.P,m=T.LM.portico;P.x=m.x-34;P.z=m.z+14;P.y=T.WW.H(P.x,P.z)+1;T.I.yaw=Math.atan2(m.x-P.x,m.z-P.z);T.run(1.5);T.shot();return 1
---
const v=T.G.cars.find(v=>v.fix==='barco');enter(v);T.keys.KeyW=1;T.run(5);T.shot();T.keys.KeyW=0;return 1
---
T.P.exit(1);T.P.x=-60;T.P.z=60;const v=new T.Veh('moto',30,-60,2.4);enter(v);T.keys.KeyW=1;T.run(1.6);T.keys.KeyA=1;T.run(.7);T.shot();T.keys.KeyW=T.keys.KeyA=0;return [v.speed,v.x,v.z]
